// Learn tab: a real imaging and histology atlas, every clinical image in one gallery, and reference sections
// (development and homologues, differences of sex development, puberty, menopause, contraception shown on the model,
// lactation, sexual response, and inclusive and gender-affirming care).
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const CR = (a, l, t) => ({credit:`${a}, Wikimedia Commons, ${l}`, page:'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(t.replace(/ /g, '_'))});

// normal imaging and histology (Wikimedia Commons, open licences)
export const ATLAS = [
  {g:'Imaging', k:'hsg', n:'Hysterosalpingogram (normal)', cap:'Contrast fills a triangular uterine cavity and both tubes, spilling freely into the peritoneum: the tubes are open.', credit:'Jmarchn, Wikimedia Commons, CC BY-SA 3.0', page:'https://commons.wikimedia.org/wiki/File:Hysterosalpingography_Normal.png', part:'tube_L'},
  {g:'Imaging', k:'sonohyst', n:'Saline sonohysterogram', cap:'Saline distends the cavity so the endometrium can be checked for polyps or fibroids.', credit:'Mikael Häggström, Wikimedia Commons, CC0', page:'https://commons.wikimedia.org/wiki/File:Normal_hysterosonography.png', part:'endometrium'},
  {g:'Imaging', k:'pco', n:'Transvaginal ultrasound: polycystic ovary', cap:'Many small peripheral follicles (20 or more per ovary, 2–9 mm) around a bright central stroma.', credit:'Schomynv, Wikimedia Commons, CC0', page:'https://commons.wikimedia.org/wiki/File:Polycystic_ovary.jpg', part:'ovary_L'},
  {g:'Imaging', k:'early', n:'Ultrasound: embryo at 5 weeks', cap:'Intrauterine gestational sac with a yolk sac and a 3 mm embryo: confirms an intrauterine pregnancy.', credit:'Mikael Häggström (derivative), Wikimedia Commons, CC BY 2.5', page:'https://commons.wikimedia.org/wiki/File:Ultrasound_of_embryo_at_5_weeks,_colored.png', part:'uterus'},
  {g:'Imaging', k:'fetal20', n:'Ultrasound: fetal profile at 20 weeks', cap:'Mid-trimester anomaly scan: profile view showing the forehead, nose, lips and chin.', credit:'Goleisureintl, Wikimedia Commons, CC BY 4.0', page:'https://commons.wikimedia.org/wiki/File:Obstetric_ultrasound_scan_monitor_showing_20-week_human_fetus_profile_in_Navi_Mumbai_2015.jpg', part:'fetus'},
  {g:'Imaging', k:'testisUS', n:'Scrotal ultrasound (normal testis)', cap:'Homogeneous, medium-grey testis; the bright line is the mediastinum testis where the rete testis lies.', credit:'Cerevisae, Wikimedia Commons, CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:Normal_right_testis_as_seen_on_ultrasound_axial_view.jpg', part:'FMA7211'},
  {g:'Imaging', k:'mammoF', n:'Mammogram: fatty breast', cap:'Mostly dark fat with thin strands of glandular tissue: small cancers are easy to see.', credit:'National Cancer Institute, Wikimedia Commons, Public domain', page:'https://commons.wikimedia.org/wiki/File:Mammogram_showing_normal_fatty_breast.jpg', part:'breast_L'},
  {g:'Imaging', k:'mammoD', n:'Mammogram: dense breasts', cap:'Mostly white glandular tissue, common in younger women: density can hide a cancer and is itself a small risk factor.', credit:'National Cancer Institute, Wikimedia Commons, Public domain', page:'https://commons.wikimedia.org/wiki/File:Mammogram_showing_normal_dense_breasts.jpg', part:'breast_L'},
  {g:'Histology', k:'endoP', n:'Endometrium, proliferative phase', cap:'Straight to gently curving tubular glands in dense stroma, with mitoses: oestrogen-driven growth (days 5–14).', credit:'Gibson DA et al., Wikimedia Commons, CC BY 4.0', page:'https://commons.wikimedia.org/wiki/File:Histology_of_proliferative_endometrium.jpg', part:'endometrium'},
  {g:'Histology', k:'endoS', n:'Endometrium, secretory phase', cap:'Coiled, saw-toothed glands with secretions and oedematous stroma: progesterone from the corpus luteum (days 15–28).', credit:'Gibson DA et al., Wikimedia Commons, CC BY 4.0', page:'https://commons.wikimedia.org/wiki/File:Histology_of_secretory_endometrium.jpg', part:'endometrium'},
  {g:'Histology', k:'follicle', n:'Ovarian follicle', cap:'An oocyte surrounded by granulosa cells, with theca cells outside: theca makes androgens, granulosa converts them to oestradiol (two-cell model).', credit:'TiagoLubiana, Wikimedia Commons, CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:Ovarian_follicle.png', part:'ovary_L'},
  {g:'Histology', k:'tube', n:'Fallopian tube epithelium', cap:'Ciliated and secretory (peg) columnar cells: cilia sweep the egg towards the uterus; damage after infection raises ectopic risk.', credit:'Mikael Häggström, Wikimedia Commons, CC0', page:'https://commons.wikimedia.org/wiki/File:Histology_of_ciliated_columnar_epithelium_of_the_fallopian_tube.jpg', part:'tube_L'},
  {g:'Histology', k:'pap', n:'Cervical (Pap) smear, normal', cap:'Large flat superficial squamous cells with small nuclei; abnormal (dyskaryotic) cells have big, dark, irregular nuclei.', credit:'Department of Pathology, Calicut Medical College, Wikimedia Commons, CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:Normal_PAP_(Cervical)_Smear.jpg', part:'cervix'},
  {g:'Histology', k:'vagina', n:'Vaginal wall', cap:'Non-keratinised stratified squamous epithelium rich in glycogen (feeds lactobacilli, keeping the pH acid); no glands.', credit:'Jpogi, Wikimedia Commons, Public domain', page:'https://commons.wikimedia.org/wiki/File:Vagina_(mucosa).JPG', part:'vagina'},
  {g:'Histology', k:'villus', n:'Chorionic villus at term', cap:'Villus covered by syncytiotrophoblast with fetal capillaries pressed against it: thin barrier for gas and nutrient exchange.', credit:'Mikael Häggström, Wikimedia Commons, CC0', page:'https://commons.wikimedia.org/wiki/File:Histology_of_chorionic_villus_at_term,_annotated.jpg', part:'placenta'},
  {g:'Histology', k:'breast', n:'Breast lobule', cap:'Terminal duct lobular units: ducts and acini lined by luminal and myoepithelial cells in specialised stroma, where most cancers start.', credit:'Mikael Häggström, Wikimedia Commons, CC BY 4.0', page:'https://commons.wikimedia.org/wiki/File:Normal_breast_histology.png', part:'lobes_L'},
  {g:'Histology', k:'testis', n:'Seminiferous tubule', cap:'Spermatogonia at the base, spermatocytes and spermatids towards the lumen, Sertoli cells supporting them; Leydig cells between tubules make testosterone.', credit:'Nephron, Wikimedia Commons, CC BY-SA 3.0', page:'https://commons.wikimedia.org/wiki/File:Seminiferous_tubule_and_sperm.jpg', part:'FMA7211'},
  {g:'Histology', k:'prostate', n:'Prostate (normal)', cap:'Glands with two cell layers (luminal and basal) and papillary infoldings in fibromuscular stroma; cancer loses the basal layer.', credit:'Mikael Häggström, Wikimedia Commons, CC0', page:'https://commons.wikimedia.org/wiki/File:Histology_of_normal_prostate.jpg', part:'FMA9600'},
  {g:'Histology', k:'sperm', n:'Human sperm (electron microscope)', cap:'Head (acrosome and nucleus), midpiece packed with mitochondria, and tail: normal forms are at least 4% by strict criteria.', credit:'Unknown author, Wikimedia Commons, Public domain', page:'https://commons.wikimedia.org/wiki/File:Spermatozoa-human-1000x.jpg', part:'FMA18256'},
];

const HOMO = [
  ['Gonadal ridge', 'Ovary', 'ovary_L', 'Testis', 'FMA7211'],
  ['Paramesonephric (Müllerian) duct', 'Tubes, uterus, cervix, upper vagina', 'uterus', 'Appendix testis, prostatic utricle (remnants)', 'apptes_L'],
  ['Mesonephric (Wolffian) duct', 'Gartner duct, epoophoron (remnants)', 'broad_L', 'Epididymis, vas deferens, seminal vesicle', 'FMA18256'],
  ['Urogenital sinus', 'Lower vagina, Skene and Bartholin glands', 'barth_L', 'Prostate, bulbourethral (Cowper) glands', 'FMA9600'],
  ['Genital tubercle', 'Clitoris (glans and body)', 'clitoris', 'Penis (glans and corpora)', 'FMA18247'],
  ['Urogenital (urethral) folds', 'Labia minora', 'lmin_L', 'Ventral shaft of the penis, spongy urethra', 'FMA19617nsn'],
  ['Labioscrotal swellings', 'Labia majora', 'lmaj_L', 'Scrotum', 'scrotum'],
  ['Gubernaculum', 'Ovarian and round ligaments', 'broad_L', 'Gubernaculum testis (scrotal ligament)', 'scrotum'],
  ['Vestibular bulbs', 'Bulbs of the vestibule', 'bulb_L', 'Bulb of the penis / corpus spongiosum', 'FMA19617nsn'],
];
const DSD = [
  ['Turner syndrome', '45,X (or mosaic)', 'Streak ovaries', 'Uterus present', 'Female, no puberty', 'Short, coarctation, high FSH', 'turner'],
  ['Klinefelter syndrome', '47,XXY', 'Small firm testes', 'Male ducts', 'Male', 'Tall, gynaecomastia, azoospermia', 'klinefelter'],
  ['MRKH', '46,XX', 'Normal ovaries', 'No uterus or upper vagina', 'Female', 'Normal breasts and hair, primary amenorrhoea', 'mrkh'],
  ['Complete androgen insensitivity', '46,XY', 'Testes (groin or abdomen)', 'No uterus (AMH works)', 'Female', 'Breasts, sparse pubic hair, hernias', 'cais'],
  ['Congenital adrenal hyperplasia', '46,XX', 'Ovaries', 'Uterus present', 'Virilised (varies)', 'Salt-wasting crisis in week 1–3', 'cah'],
  ['5-alpha-reductase deficiency', '46,XY', 'Testes', 'Male ducts, no uterus', 'Atypical at birth, virilises at puberty', 'No DHT: small phallus, hypospadias', ''],
  ['Swyer syndrome (complete gonadal dysgenesis)', '46,XY', 'Streak gonads (remove: tumour risk)', 'Uterus present (no AMH)', 'Female, no puberty', 'High FSH, tall, uterus can carry a donor-egg pregnancy', ''],
  ['Ovotesticular difference', 'Often 46,XX', 'Ovarian and testicular tissue', 'Varies', 'Atypical', 'Rare; individualised care', ''],
];
const TANNER = [
  ['1', 'Pre-pubertal', 'Pre-pubertal, testes under 4 mL', 'None'],
  ['2', 'Breast bud (thelarche, ~10–11 y)', 'Testes 4 mL or more, scrotum thins and reddens (~11–12 y)', 'Sparse, long, fine at the labia or base of the penis'],
  ['3', 'Breast and areola enlarge, one contour', 'Penis lengthens, testes grow', 'Darker, coarser, curlier, spreading over the pubis'],
  ['4', 'Areola and nipple form a secondary mound', 'Penis widens, glans develops, scrotum darkens', 'Adult type but not on the thighs'],
  ['5', 'Adult contour, areola back to breast contour', 'Adult size (testes 15–25 mL)', 'Adult, spreading to the inner thighs'],
];
const CONTRA = [
  ['Implant (etonogestrel)', 'Stops ovulation, thickens cervical mucus', '0.1%', '3 years; irregular bleeding is the main side effect', 'implant'],
  ['Hormonal IUD (levonorgestrel)', 'Thickens mucus, thins endometrium', '0.1–0.4%', '3–8 years by type; lighter periods, treats heavy bleeding', 'lng'],
  ['Copper IUD', 'Copper is toxic to sperm and egg; blocks implantation', '0.8%', 'Up to 10 years; best emergency contraception; heavier periods', 'iud'],
  ['Sterilisation (tubes)', 'Tubes removed (salpingectomy) or blocked', '0.5%', 'Permanent; salpingectomy also lowers ovarian cancer risk', 'tubal'],
  ['Vasectomy', 'Vas deferens divided', '0.15%', 'Permanent; safer and simpler than tubal surgery; semen test at 12 weeks', 'vas'],
  ['Injection (DMPA)', 'Stops ovulation', '4%', 'Every 13 weeks; delayed return of fertility; bone density falls (recovers)', ''],
  ['Combined pill, patch or ring', 'Oestrogen + progestogen stop ovulation', '7%', 'Avoid with migraine with aura, smokers over 35, VTE, under 6 weeks postpartum', 'ring'],
  ['Progestogen-only pill', 'Thickens mucus (desogestrel and drospirenone also stop ovulation)', '7%', 'Safe when oestrogen is contraindicated, including breastfeeding', ''],
  ['Male (external) condom', 'Barrier', '13%', 'Only common method that also prevents STIs', ''],
  ['Lactational amenorrhoea', 'Suckling suppresses GnRH pulses', '2%', 'Only if under 6 months postpartum, no periods, and fully breastfeeding day and night', ''],
  ['Withdrawal / fertility awareness', 'Avoids sperm in the fertile window', '20% / 2–23%', 'Needs regular cycles and commitment', ''],
];
const GAH = [
  ['Testosterone', 'Periods stop', '1–6 months', '–'], ['Testosterone', 'Oily skin, acne', '1–6 months', '1–2 years'], ['Testosterone', 'Clitoral growth', '1–6 months', '1–2 years'],
  ['Testosterone', 'Vaginal atrophy', '1–6 months', '1–2 years'], ['Testosterone', 'Voice deepens (permanent)', '6–12 months', '1–2 years'], ['Testosterone', 'Facial and body hair', '6–12 months', '4–5 years'],
  ['Testosterone', 'Muscle mass, fat redistribution', '1–12 months', '2–5 years'],
  ['Oestradiol (+ antiandrogen)', 'Fewer spontaneous erections, lower libido', '1–3 months', '3–6 months'], ['Oestradiol (+ antiandrogen)', 'Breast growth (permanent)', '3–6 months', '2–3 years'],
  ['Oestradiol (+ antiandrogen)', 'Smaller testes, less sperm', '3–6 months', '2–3 years'], ['Oestradiol (+ antiandrogen)', 'Softer skin, fat redistribution', '3–6 months', '2–5 years'],
  ['Oestradiol (+ antiandrogen)', 'Body hair thinner (facial hair persists)', '6–12 months', '3 years or more'], ['Oestradiol (+ antiandrogen)', 'Voice', 'No change', '(voice therapy)'],
];

// atlas pictures present in img/atlas (update when adding files)
const HAVE = new Set(["breast", "early", "endoP", "endoS", "fetal20", "follicle", "hsg", "mammoD", "mammoF", "pap", "pco", "prostate", "sonohyst", "sperm", "testis", "testisUS", "tube", "vagina", "villus"]);
const table = (head, rows) => `<div style="overflow-x:auto"><table class="hd"><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${rows.join('')}</table></div>`;

export function initLearn({host, UI, C, IMG, CASES, loadCase, setSex, fig}) {
  const S = C.S;
  const show = (id, sex) => { if (innerWidth < 900) document.body.classList.remove('drawer'); if (sex && S.sex !== sex) setSex(sex); setTimeout(() => UI.showPart(id), sex && S.sex !== sex ? 200 : 0); };
  const gal = (items, attr) => `<div class="agrid">${items.map(a => `<button class="athumb" ${attr}="${esc(a.key)}" title="${esc(a.n)}"><img src="${esc(a.src)}" alt="${esc(a.n)}" loading="lazy" onerror="this.parentNode.remove()"><span>${esc(a.n)}</span></button>`).join('')}</div>`;
  const atlas = ATLAS.filter(a => HAVE.has(a.k)).map(a => ({...a, key:a.k, src:`img/atlas/${a.k}.jpg`}));
  const caseImgs = CASES.filter(c => IMG[c.id]).map(c => ({key:c.id, n:c.n, src:IMG[c.id].src, g:c.g}));
  const groups = [...new Set(caseImgs.map(c => c.g))];
  host.innerHTML = `<p class="small">Real images and reference tables. Tap any picture to open it in a movable window, and "Show" to see the structure on the model.</p>
  <details class="grp" open><summary>Imaging atlas</summary>${gal(atlas.filter(a => a.g === 'Imaging'), 'data-a')}</details>
  ${atlas.some(a => a.g === 'Histology') ? `<details class="grp"><summary>Histology atlas (normal)</summary>${gal(atlas.filter(a => a.g === 'Histology'), 'data-a')}</details>` : ''}
  <details class="grp"><summary>Clinical images from the cases (${caseImgs.length})</summary>${groups.map(g => `<p class="small" style="margin:8px 0 2px"><b>${esc(g)}</b></p>${gal(caseImgs.filter(c => c.g === g), 'data-ci')}`).join('')}</details>
  <details class="grp"><summary>How sex develops, and male–female homologues</summary>
    <p>Until about 6 weeks every embryo has the same <b>bipotential gonads</b>, <b>both duct systems</b> (Wolffian and Müllerian) and the same external <b>genital tubercle, folds and swellings</b>.</p>
    <ol class="steps"><li><b>SRY</b> on the Y chromosome turns the gonad into a <b>testis</b> (week 6–7). Without SRY (and with genes such as WNT4 and FOXL2) it becomes an <b>ovary</b>.</li>
    <li>Sertoli cells make <b>anti-Müllerian hormone</b>, which removes the Müllerian ducts. Without AMH they form the tubes, uterus, cervix and upper vagina.</li>
    <li>Leydig cells make <b>testosterone</b>, which keeps the Wolffian ducts (epididymis, vas, seminal vesicles). Without it they regress.</li>
    <li><b>Dihydrotestosterone</b> (from 5-alpha-reductase) shapes the penis, scrotum and prostate (weeks 8–14). Without DHT action the same tissues form the clitoris, labia and lower vagina.</li>
    <li>The testes descend through the inguinal canal in the third trimester, guided by the gubernaculum, INSL3 and testosterone.</li></ol>
    ${table(['Embryonic origin', 'Female', 'Male'], HOMO.map(([o, f, fid, m, mid]) => `<tr><td>${esc(o)}</td><td>${esc(f)} <button class="btn sm" data-f="${fid}">Show</button></td><td>${esc(m)} <button class="btn sm" data-m="${mid}">Show</button></td></tr>`))}
  </details>
  <details class="grp"><summary>Differences of sex development (intersex variations)</summary>
    <p class="small">About 1 in 5,000 births have atypical genitalia, and many more have variations found later. Care is multidisciplinary, honest, and avoids non-urgent irreversible surgery until the person can take part in the decision.</p>
    ${table(['Condition', 'Chromosomes', 'Gonads', 'Internal', 'External', 'Key point', ''], DSD.map(r => `<tr>${r.slice(0, 6).map(x => `<td>${esc(x)}</td>`).join('')}<td>${r[6] ? `<button class="btn sm" data-case="${r[6]}">Case</button>` : ''}</td></tr>`))}
  </details>
  <details class="grp"><summary>Puberty and Tanner stages</summary>
    <p><b>Order in girls:</b> breast buds (thelarche, about 10–11) → pubic hair (pubarche) → growth spurt → first period (menarche, about 12–13, roughly 2–3 years after breast buds). <b>Boys:</b> testicular enlargement to 4 mL (about 11–12) → pubic hair → penile growth → growth spurt (later and bigger than in girls, about 13–14) → voice change.</p>
    <p><b>Too early:</b> before 8 in girls, 9 in boys. <b>Delayed:</b> no breast development by 13 or no testicular growth by 14 (constitutional delay is commonest; also Turner, Klinefelter, Kallmann syndrome with no sense of smell, low weight, chronic illness).</p>
    ${table(['Stage', 'Breast', 'Genital', 'Pubic hair'], TANNER.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`))}
    <button class="btn" data-case="precocious">Case: early puberty</button>
  </details>
  <details class="grp"><summary>Menopause and hormone therapy</summary>
    <p>The last period, confirmed after 12 months without one, at an average age of 51. Follicles run out, oestradiol and inhibin fall, so <b>FSH rises</b>. Before 40 it is premature ovarian insufficiency and needs hormones until the natural age of menopause.</p>
    <ul><li><b>Symptoms:</b> hot flushes and night sweats, poor sleep, mood and memory change, joint aches, vaginal dryness and urinary symptoms (genitourinary syndrome).</li>
    <li><b>Long-term:</b> bone loss (osteoporosis) and higher cardiovascular risk.</li>
    <li><b>Hormone therapy:</b> oestrogen relieves symptoms and protects bone. Anyone with a uterus also needs a progestogen to protect the endometrium. Transdermal oestrogen does not raise VTE risk. Breast cancer risk rises slightly with combined therapy used for years; starting under 60 or within 10 years of menopause has the best balance.</li>
    <li><b>Without hormones:</b> SSRIs or SNRIs, gabapentin, fezolinetant (a neurokinin-3 receptor blocker) for flushes; vaginal moisturisers or low-dose vaginal oestrogen.</li></ul>
    <button class="btn" data-case="menopause">Case: menopause</button> <button class="btn" data-case="gsm">Case: genitourinary syndrome</button>
  </details>
  <details class="grp"><summary>Contraception (shown on the model)</summary>
    <p class="small">Typical-use failure: the percentage of people who become pregnant in the first year of typical use.</p>
    ${table(['Method', 'How it works', 'Failure', 'Notes', ''], CONTRA.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${r[4] ? `<button class="btn sm" data-ct="${r[4]}">Show</button>` : ''}</td></tr>`))}
    <button class="btn" data-case="ec">Case: emergency contraception</button> <button class="btn" data-case="iudperf">Case: lost IUD threads</button> <button class="btn" data-case="vasectomy">Case: vasectomy</button>
  </details>
  <details class="grp"><summary>Lactation</summary>
    <ul><li><b>Development:</b> in pregnancy oestrogen grows the ducts, progesterone the lobules, and placental lactogen and prolactin prepare secretion; high progesterone stops milk coming in until the placenta is delivered.</li>
    <li><b>Milk production:</b> suckling triggers <b>prolactin</b> from the anterior pituitary (makes milk) and <b>oxytocin</b> from the posterior pituitary (contracts myoepithelial cells, the let-down reflex, and also the uterus, which reduces bleeding).</li>
    <li><b>Colostrum</b> (days 1–3) is rich in IgA and protein; milk "comes in" on day 2–5. Supply is demand-led: frequent effective removal makes more milk.</li>
    <li><b>Problems:</b> poor latch and nipple trauma, engorgement, blocked duct, mastitis and abscess, low supply; Sheehan syndrome causes failure to lactate after severe haemorrhage.</li>
    <li>Most medicines are compatible with breastfeeding; avoid oestrogen-containing contraception in the first 6 weeks because it can reduce supply.</li></ul>
    <button class="btn" data-f="lobes_L">Show the glandular lobes</button> <button class="btn" data-case="mastitis">Case: mastitis</button>
  </details>
  <details class="grp"><summary>Sexual response and its nerves</summary>
    <ul><li><b>Phases:</b> desire, arousal, plateau, orgasm, resolution (for many, desire follows arousal rather than coming first).</li>
    <li><b>Arousal</b> is parasympathetic (pelvic splanchnic nerves, S2–S4): nitric oxide relaxes smooth muscle so the corpora of the penis or clitoris and the vestibular bulbs fill, and the vagina lubricates. PDE5 inhibitors boost this nitric oxide signal.</li>
    <li><b>Emission</b> is sympathetic (T10–L2, hypogastric nerves): the vas, seminal vesicles and prostate empty into the urethra and the bladder neck closes. Alpha-blockers and pelvic surgery can cause retrograde ejaculation.</li>
    <li><b>Ejaculation and orgasm</b> are somatic (pudendal nerve, S2–S4): rhythmic bulbospongiosus and pelvic floor contractions in all sexes.</li>
    <li><b>Problems:</b> low desire, arousal or erectile difficulty (vascular disease, diabetes, medicines, low testosterone, anxiety), pain with sex (vulvodynia, menopause, endometriosis), premature ejaculation, anorgasmia; ask every patient, as people rarely raise it themselves.</li></ul>
    <button class="btn" data-m="FMA19618">Show the corpora cavernosa</button> <button class="btn" data-f="clitoris">Show the clitoris</button> <button class="btn" data-case="ed">Case: erectile dysfunction</button>
  </details>
  <details class="grp"><summary>Inclusive care and gender-affirming treatment</summary>
    <ul><li><b>Ask, don't assume:</b> the name and pronouns a person uses, and an <b>organ inventory</b> (which organs they have now). Use the person's words for their body where possible.</li>
    <li><b>Screen the organs present:</b> cervical screening for anyone with a cervix (offer self-sampling), breast screening by local guidance (including trans women after years on oestrogen and trans men with chest tissue left), and prostate assessment for anyone with a prostate (PSA is lower on oestrogen).</li>
    <li><b>Contraception:</b> testosterone is not contraception. Pregnancy remains possible with a uterus and ovaries; sperm may remain on oestrogen.</li>
    <li><b>Fertility:</b> discuss egg, sperm or embryo storage before hormones or surgery.</li>
    <li><b>Surgery options:</b> chest reconstruction (mastectomy) or breast augmentation; hysterectomy and oophorectomy; orchiectomy; vaginoplasty (penile skin inversion, needs lifelong dilation, the prostate stays in front of the neovagina); metoidioplasty or phalloplasty; facial and voice surgery.</li>
    <li><b>Trauma-informed exams:</b> explain, ask consent at each step, offer a chaperone, let the person pause or stop, use a small speculum and lubricant.</li></ul>
    ${table(['Hormone', 'Effect', 'Starts', 'Maximum'], GAH.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`))}
    <p class="small">Timelines from the Endocrine Society guideline (2017) and WPATH Standards of Care 8 (2022).</p>
    <button class="btn" data-case="transmasc">Case: bleeding on testosterone</button> <button class="btn" data-case="transfem">Case: leg swelling on oestradiol</button>
  </details>`;

  const openImg = (im, n, extra = '') => { if (innerWidth < 900) document.body.classList.remove('drawer'); const b = UI.popup('popI', n); b.innerHTML = `<h3>${esc(n)}</h3>${fig(im)}${extra}`; return b; };
  for (const b of host.querySelectorAll('[data-a]')) b.onclick = () => {
    const a = atlas.find(x => x.key === b.dataset.a); const box = openImg({src:a.src, cap:a.cap, credit:a.credit, page:a.page}, a.n, a.part ? '<button class="btn" id="aShow">Show on the model</button>' : '');
    const s = box.querySelector('#aShow'); if (s) s.onclick = () => { const sex = /^FMA(7211|9600|18256)/.test(a.part) ? 'M' : a.part === 'fetus' || a.part === 'placenta' ? 'F' : ['ovary_L', 'tube_L', 'endometrium', 'uterus', 'cervix', 'vagina', 'breast_L', 'lobes_L'].includes(a.part) ? 'F' : null;
      if (a.part === 'fetus' || a.part === 'placenta') { if (sex && S.sex !== sex) setSex(sex); UI.setPreg?.({week:22, plac:'fundal'}); setTimeout(() => UI.showPart(a.part), 300); } else show(a.part, sex); };
  };
  for (const b of host.querySelectorAll('[data-ci]')) b.onclick = () => {
    const c = CASES.find(x => x.id === b.dataset.ci); const box = openImg(IMG[c.id], c.n, `<p class="small">${esc(c.sum)}</p><button class="btn" id="ciOpen">Open this case</button>`);
    box.querySelector('#ciOpen').onclick = () => { loadCase(c.id); UI.tab('cases'); };
  };
  for (const b of host.querySelectorAll('[data-f]')) b.onclick = () => show(b.dataset.f, 'F');
  for (const b of host.querySelectorAll('[data-m]')) b.onclick = () => show(b.dataset.m, 'M');
  for (const b of host.querySelectorAll('[data-case]')) b.onclick = () => { loadCase(b.dataset.case); UI.tab('cases'); };
  for (const b of host.querySelectorAll('[data-ct]')) b.onclick = () => showContra(b.dataset.ct);

  function showContra(k) {
    if (innerWidth < 900) document.body.classList.remove('drawer');
    UI.clearCase?.();
    const sex = k === 'vas' ? 'M' : 'F'; if (S.sex !== sex) setSex(sex);
    const T = (pts, r, col, n) => C.addOverlay({t:'tube', pts, r, cls:'cord', col, n});
    let focus = [], note = '';
    if (k === 'iud' || k === 'lng') {
      const n = k === 'iud' ? 'Copper IUD in the uterine cavity' : 'Hormonal (levonorgestrel) IUD in the uterine cavity';
      T([[0, 82.6, 10.2], [0, 85.3, 10.2]], k === 'iud' ? 0.09 : 0.13, k === 'iud' ? 0xd09040 : 0xe8e0d0, n);
      T([[-1.5, 85.1, 10.2], [0, 85.35, 10.2], [1.5, 85.1, 10.2]], 0.08, 0xe8e0d0, n);
      T([[0, 82.6, 10.2], [0, 80.5, 8.6], [0, 78.6, 8.0]], 0.03, 0x303030, 'IUD threads through the cervix');
      C.addOverlay({t:'cyst', on:'uterus', r:[2.4, 2.7, 2.2], col:0xe8a0a8, op:0.22, n:'Uterus (see-through)'});
      focus = ['uterus', 'endometrium', 'cervix']; note = n + '. The threads come through the cervix so they can be checked and used for removal.';
    } else if (k === 'implant') {
      C.addOverlay({t:'cyst', at:[20.4, 119, 6], r:[4.2, 15, 4], col:0xe8b8a0, op:0.16, n:'Upper arm soft tissue (see-through)'}); T([[16.9, 110.6, 5.0], [16.6, 114.6, 5.2]], 0.13, 0xf0f0e8, 'Contraceptive implant under the skin of the inner upper arm');
      focus = ['FMA23131']; note = 'The 4 cm rod sits just under the skin of the inner upper arm, over the triceps, away from the ulnar nerve.';
    } else if (k === 'ring') {
      const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283; pts.push([1.6 * Math.cos(a), 80.2 + 1.05 * Math.sin(a), 8.0 - 1.2 * Math.sin(a)]); }
      T(pts, 0.14, 0xf0f0f0, 'Vaginal ring around the cervix'); C.addOverlay({t:'cyst', on:'vagina', r:[1.9, 4.2, 2.6], col:0xe8a0a8, op:0.18, n:'Vagina (see-through)'}); focus = ['vagina', 'cervix']; note = 'The flexible ring sits high in the vagina around the cervix and releases oestrogen and progestogen through the vaginal wall.';
    } else if (k === 'tubal') {
      C.addOverlay({t:'tint', ids:['tube_L', 'tube_R'], col:0x707070, a:0.75}); focus = ['tube_L', 'tube_R', 'uterus']; note = 'Both tubes removed (salpingectomy) or blocked: eggs and sperm cannot meet. Periods and hormones are unchanged.';
    } else if (k === 'vas') {
      C.addOverlay({t:'tint', ids:['FMA19235', 'FMA19236'], col:0xe0c040, a:0.85, pulse:1}); focus = ['FMA19235', 'FMA19236']; note = 'Each vas deferens is divided in the scrotum; testosterone and semen volume are unchanged.';
    }
    // isolate: the device (or the treated organ) is outlined, nearby organs stay as faint context, bones solid
    const tinted = (k === 'tubal' || k === 'vas') ? focus.map(id => S.byId[id]?.mesh).filter(Boolean) : [];
    const ov = (S.ov || []).filter(o => o.userData.ov?.t !== 'cyst'), objs = ov.concat(tinted);
    const ctx = (k === 'implant' ? ['FMA23131'] : k === 'vas' || k === 'tubal' ? ['FMA16586', 'FMA16587', 'FMA16202'] : []).map(id => S.byId[id]?.mesh).filter(Boolean);
    C.frameObjs(objs.concat(focus.map(id => S.byId[id]?.mesh).filter(Boolean)), k === 'vas' ? 'scrotum' : 'pelvis', k === 'implant' ? 14 : 8);
    UI.focusObjs = objs; UI.focusCtx = ctx; C.setFocus(objs, null, ctx);
    UI.look?.(note);
  }
}
