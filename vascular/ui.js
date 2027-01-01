// Page wiring for the vascular simulator: views, layers, labels, picking, the bedside monitor, and the Explore,
// Cases, Pulses, Lines and About tabs. The Treat game lives in treat.js and the quiz in quiz.js.
import {names} from '../names.js?v=2';
import * as C from './core.js?v=1032';
window.__simC = C;   // shared bodyctl.js (travel bar, skin double-tap, vitals size) reads the camera through this
import {INFO, infoFor} from './info.js?v=995';
import {CASES, GROUPS, caseById} from './cases.js?v=1185';
import {setWounds} from './wound.js?v=1032';
// words the shared case search (casefind.js) also matches: summary, story, findings, diagnosis
const _cfT = v => typeof v === 'string' ? v : Array.isArray(v) ? v.map(_cfT).join(' ') : v && typeof v === 'object' ? Object.values(v).map(_cfT).join(' ') : '';
window.CASEFIND_TEXT = id => { const c = caseById(id); return c ? _cfT([c.sum, c.story, c.find, c.dx]) : ''; };
import {DEV, DEV_GROUPS} from './devices.js?v=1185';
import {initDevBest, devBest, devExit} from './devbest.js?v=1185';
import {drawXsec, stopXsec} from './xsec.js?v=1032';
import {playDoppler, dopplerKind} from './audio.js?v=995';
import {initTreat} from './treat.js?v=1185';
import {initQuiz} from './quiz.js?v=1185';
import {partInfo} from './parts.js?v=995';
import {IMG, IMGV} from './images.js?v=995';
const {S, THREE} = C;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else if (v != null) e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
export const UI = {caseId:null, vit:{hr:76, sbp:122, dbp:74, spo2:98, rr:15, t:36.9, cvp:7, lac:1.1, uop:60}, labelsOn:true};
window.__sim = {C, UI};

// ---------------- boot ----------------
const stage = $('#stage');
window.addEventListener('error', e => showErr(e.message));
window.addEventListener('unhandledrejection', e => showErr(e.reason?.message || String(e.reason)));
function showErr(m) { const el = $('#err'); el.style.display = 'block'; el.textContent = 'Something went wrong while loading: ' + m; }
C.init(stage);
C.load(p => { $('#lbar').style.width = Math.round(p * 100) + '%'; }).then(() => { $('#load').remove(); boot(); }).catch(e => showErr(e.message));

// ---------------- views ----------------
const VIEWS = {
  body:{n:'Whole body', b:[[-30, -2, -5], [30, 165, 24]], d:[0, 0, 1]},
  brain:{n:'Brain', b:[[-8, 148, 1], [8, 164, 18]], d:[0.35, -0.55, 1]},
  head:{n:'Head', b:[[-9, 140, 0], [9, 166, 22]], d:[1, 0.1, 0.55]},
  neck:{n:'Neck', b:[[-8, 132, 3], [8, 152, 17]], d:[0.35, 0, 1]},
  chest:{n:'Chest', b:[[-13, 112, 0], [13, 140, 20]], d:[0, 0, 1]},
  aorta:{n:'Aorta', b:[[-8, 93, 2], [8, 138, 16]], d:[0.85, 0.05, 0.55]},
  abdomen:{n:'Abdomen', b:[[-12, 92, 2], [12, 116, 20]], d:[0, 0.1, 1]},
  pelvis:{n:'Pelvis', b:[[-15, 70, 0], [15, 100, 20]], d:[0, 0.05, 1]},
  armR:{n:'Right arm', b:[[-32, 70, 0], [-10, 140, 20]], d:[-0.25, 0, 1]},
  armL:{n:'Left arm', b:[[10, 70, 0], [32, 140, 20]], d:[0.25, 0, 1]},
  handR:{n:'Right hand', b:[[-33, 64, 8], [-20, 84, 20]], d:[0, 0, 1]},
  legR:{n:'Right leg', b:[[-17, -1, 0], [0, 92, 20]], d:[-0.2, 0, 1]},
  legL:{n:'Left leg', b:[[0, -1, 0], [17, 92, 20]], d:[0.2, 0, 1]},
  back:{n:'Back and spine', b:[[-16, 75, -4], [16, 140, 12]], d:[0, 0.1, -1]},
  legs:{n:'Legs', b:[[-17, -1, 0], [17, 92, 20]], d:[0, 0, 1]},
  footR:{n:'Right foot', b:[[-14, -1, 0], [-2, 9, 22]], d:[-0.35, 0.65, 1]},
};
const VIEW_BTNS = ['body', 'brain', 'neck', 'chest', 'aorta', 'abdomen', 'pelvis', 'back', 'armR', 'handR', 'legs', 'footR'];
export function goView(k, keepFocus) {
  if (!keepFocus && S.iso && !k.startsWith('r_')) unfocus(true);
  const v = VIEWS[k] || VIEWS.body;
  if (v.auto) { const R = REGIONS[k.slice(2)], bb = boxOf(R.fk ? regKeys({...R, k:R.fk}) : regKeys(R)); C.frameBox(bb[0], bb[1], v.d, v.pad || 1.08, innerWidth > 640 ? 0.2 : 0); }
  else C.frameBox(v.b[0], v.b[1], v.d, k === 'body' ? 1.02 : 1.15, k.startsWith('r_') && innerWidth > 640 ? 0.2 : 0);
  $$('#views .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === k)); UI.view = k;
  if (!k.startsWith('r_')) { UI.region = null; const rs = $('#regSel'); if (rs) rs.value = ''; if (UI.brainHidden) { UI.brainHidden = false; setLayerUI('brain', true); } }
}

// ---------------- regional close-ups ----------------
// Zoomed views of small areas with every named small vessel and the anastomoses that link them. The card lists
// the vessels as buttons; each opens its own info card, with a way back to the close-up.
const REGIONS = {
  face:{n:'Face', v:{b:[[-7.5, 142, 9], [1.5, 162, 21]], d:[-0.45, 0.08, 1]},
    p:['The face is fed by the external carotid (facial, maxillary, superficial temporal) and, around the eyes and forehead, by the internal carotid through the ophthalmic artery. The two systems meet at the medial corner of the eye, where the angular artery joins the dorsal nasal artery.',
      'That link lets blood flow backwards into the orbit and brain when the internal carotid is blocked, and it is why filler injected near the nose or glabella can travel into the retinal artery and cause blindness.',
      'Danger triangle: the facial veins have few working valves and connect through the superior ophthalmic vein and the pterygoid plexus to the cavernous sinus. Infection from the upper lip and nose can spread there (cavernous sinus thrombosis: proptosis, eye palsies, fever).'],
    k:['fac', 'angart', 'slab', 'ilab', 'lnas', 'dnas', 'supor', 'suptr', 'ophth', 'sta', 'tfac', 'maxa', 'infor', 'ialv', 'ment', 'bucc', 'masst', 'dtemp', 'facv', 'dfacv', 'ptpl', 'supv', 'sov', 'cav', 'rmv']},
  nose:{n:'Nose and Little\'s area', v:{b:[[-3.5, 146, 13], [0.5, 155, 21]], d:[-1, 0.12, 0.35]},
    p:['Kiesselbach plexus (Little\'s area) on the front of the septum is where five arteries meet: the anterior ethmoidal (ophthalmic, internal carotid), the sphenopalatine and greater palatine (maxillary, external carotid), the septal branch of the superior labial (facial), and often the posterior ethmoidal.',
      'About 90% of nosebleeds start here and stop with 10 to 15 minutes of firm pressure on the soft nose, leaning forward. Posterior bleeds come from the sphenopalatine artery, run down the throat and may need a posterior pack, ligation or embolization.',
      'Ethmoidal bleeds are internal carotid territory, so they are not embolized; they are tied through the orbit instead.'],
    k:['sept', 'sphp', 'gpal', 'aeth', 'peth', 'slab', 'lnas', 'angart', 'dnas', 'maxa', 'ophth']},
  ear:{n:'Ear', v:{b:[[-9, 147, 3], [-3, 159, 15]], d:[-1, 0.08, 0.2]},
    p:['The outer ear is supplied by the posterior auricular artery (main supply) and the anterior auricular branches of the superficial temporal artery, which join around the rim. The ear canal and the outer drum get the deep auricular artery.',
      'The middle ear has a ring of small arteries: anterior tympanic (maxillary), stylomastoid (posterior auricular, with the facial nerve) and branches of the middle meningeal artery.',
      'The inner ear is different: the labyrinthine artery comes from the brain\'s own circulation (usually AICA) and is an end artery. Blocking it causes sudden deafness and vertigo, which can be the first sign of a posterior circulation stroke.',
      'The mastoid emissary vein links the scalp to the sigmoid sinus, so mastoiditis can cause sinus thrombosis, and bruising behind the ear (Battle sign) points to a skull base fracture.'],
    k:['pauri', 'aurb', 'aaur', 'sta', 'daur', 'atym', 'stym', 'laby', 'aica', 'mma', 'paurv', 'mastem', 'sig', 'ej', 'rmv']},
  hip:{n:'Right hip', v:{b:[[-16, 72, -1], [-3, 92, 14]], d:[-0.6, 0.12, 1]},
    p:['The femoral head in adults is fed mainly by the retinacular arteries, which run up the back and top of the femoral neck under the synovium from the deep branch of the medial circumflex femoral artery. The lateral circumflex supplies the front, and the artery of the ligamentum teres (from the obturator) adds only a little.',
      'A displaced intracapsular neck fracture tears the retinacular vessels, so the head can die (avascular necrosis). That is why these fractures are often replaced (hemiarthroplasty) rather than fixed in older patients.',
      'Two anastomoses surround the hip: the trochanteric (superior and inferior gluteal plus both circumflex arteries) and the cruciate behind the upper femur (inferior gluteal, both circumflex, first perforating). They join the internal iliac to the femoral system and can bypass a blocked iliac or femoral artery.'],
    k:['cfa', 'pfa', 'mcfa', 'lcfa', 'lcfaa', 'lcfat', 'retin', 'ligt', 'obt', 'sglut', 'iglut', 'troch', 'cruc', 'perf1', 'sfa', 'cfv', 'gsv']},
  knee:{n:'Right knee', v:{b:[[-13, 30, -2], [-1, 53, 12]], d:[-0.45, 0.06, 1]},
    p:['Five genicular arteries leave the popliteal artery behind the knee: superior lateral, superior medial, middle, inferior lateral and inferior medial. With the descending genicular from the femoral artery and the anterior tibial recurrent from below, they form the patellar (circumpatellar) anastomosis.',
      'This network is too small to keep the leg alive if the popliteal artery is torn. Knee dislocations injure the popliteal artery in up to a third of cases, so check the ankle-brachial index (below 0.9 needs imaging) even if foot pulses are present.',
      'The middle genicular artery supplies the cruciate ligaments, which is why an ACL tear gives a quick, tense hemarthrosis. The gastrocnemius veins are a common site of calf DVT.'],
    k:['pop', 'slg', 'smg', 'mgen', 'ilg', 'img', 'dgen', 'saphb', 'patring', 'atrec', 'ptrec', 'cfib', 'sural', 'popv', 'gastv', 'gsv', 'ssv']},
  ankle:{n:'Right ankle and foot', v:{b:[[-13, -0.5, 0], [-3, 12, 19]], d:[-0.7, 0.45, 1]},
    p:['Three arteries reach the foot: the anterior tibial (becoming the dorsalis pedis), the posterior tibial (becoming the plantar arteries) and the fibular (peroneal), which ends in a perforating branch and the lateral calcaneal artery.',
      'Malleolar networks join them around each ankle bone, and the deep plantar branch of the dorsalis pedis joins the lateral plantar artery to close the plantar arch. This is why one good tibial artery can keep a foot alive, and why a dorsalis pedis pulse can be felt even when the anterior tibial is blocked (the fibular perforating branch takes over).',
      'Bypass surgery for critical limb ischemia aims for the angiosome: the artery that feeds the area of the ulcer (heel: posterior tibial and fibular calcaneal branches; dorsum: dorsalis pedis).'],
    k:['ata', 'dpa', 'pta', 'pera', 'almal', 'ammal', 'perfp', 'mcalc', 'lcalc', 'ltars', 'arcua', 'fdma', 'mpl', 'lpl', 'dvarch', 'gsv', 'ssv']},
  wrist:{n:'Right wrist and hand', v:{b:[[-32, 72, 7], [-21, 86, 18]], d:[-0.2, 0.05, 1]},
    p:['The radial and ulnar arteries join twice in the palm: the superficial palmar arch (mainly ulnar, closed by the superficial palmar branch of the radial) and the deep palmar arch (mainly radial, entering the palm from the back between the first two metacarpals). On the carpal bones they also form small palmar and dorsal carpal arches.',
      'The superficial arch is incomplete in a fair number of people, so check ulnar filling (modified Allen test or ultrasound) before a radial arterial line, and never cannulate both forearm arteries on one side.',
      'In the anatomical snuffbox the radial artery crosses the scaphoid. The scaphoid is fed from its far end, so a fracture through its waist can leave the near (proximal) pole without blood and it can die.'],
    k:['rad', 'uln', 'radsn', 'spbr', 'spa_arch', 'dpa_arch', 'dcarp', 'pcarp', 'aint', 'pint', 'dig1', 'dig2', 'ceph', 'bas', 'dvnh']},
};
// More close-ups. These have no hand-set box: the view frames the listed vessels (both sides when both:1), and they open in
// focus mode (only these vessels and a faint skeleton) so the area is not buried under everything else.
Object.assign(REGIONS, {
  willis:{n:'Circle of Willis (from below)', both:1, iso:1, d:[0.05, -0.95, 0.4], pad:1.0, fk:['aca', 'acom', 'pcom', 'pca', 'basilar', 'sca', 'mca'],
    p:['The two internal carotids and the basilar artery (from the two vertebrals) join in a ring under the brain. The anterior communicating artery links the two anterior cerebral arteries; each posterior communicating artery links a carotid to its posterior cerebral artery.',
      'A complete textbook circle is present in well under half of people: a small or missing communicating artery or a fetal posterior cerebral artery (fed by the carotid) is common, which is why the same carotid blockage causes a stroke in one person and nothing in another.',
      'Berry aneurysms sit at the branch points of this ring: about 30 to 35% at the anterior communicating artery, 30 to 35% at the carotid and posterior communicating junction (a third nerve palsy with a blown pupil), about 20% at the middle cerebral bifurcation and about 5% at the basilar tip.',
      'The lenticulostriate perforators leave the first part of the middle cerebral artery at right angles. They are end arteries damaged by hypertension: lacunar strokes and hypertensive bleeds in the internal capsule and basal ganglia.'],
    k:['ica', 'aca', 'acom', 'mca', 'pcom', 'pca', 'basilar', 'vert', 'sca', 'aica', 'pica', 'achor', 'ophth', 'lstr0', 'lstr1', 'lstr2', 'mcas', 'mcai']},
  carotid:{n:'Neck: carotid bifurcation', iso:1, d:[-0.9, 0.12, 0.75],
    p:['The common carotid splits at the upper border of the thyroid cartilage (about C4). The internal carotid has no branches in the neck and runs behind and outside the external carotid; the external gives off the superior thyroid, lingual, facial, ascending pharyngeal, occipital and posterior auricular arteries.',
      'The bulb at the start of the internal carotid holds the baroreceptors (carotid sinus, glossopharyngeal nerve). Pressing there or a stent balloon causes bradycardia and hypotension; flow separation at the bulb is why plaque forms there.',
      'Symptomatic stenosis of 70 to 99% benefits most from endarterectomy or stenting within 2 weeks of the TIA or minor stroke. A carotid bruit is a poor guide to the degree of narrowing.',
      'The internal jugular vein lies lateral to the common carotid in the carotid sheath, with the vagus nerve behind and between them. Ultrasound for central lines shows the round, pulsatile artery medial to the compressible vein.'],
    k:['cca', 'ica', 'eca', 'stha', 'ling', 'fac', 'occa', 'apha', 'pauri', 'ij', 'iju', 'ej', 'vert', 'sthv', 'facv', 'tct']},
  arch:{n:'Aortic arch and great vessels', iso:1, keep:['bone', 'heart', 'pulm'], d:[0.75, 0.12, 1],
    p:['From right to left the arch gives off the brachiocephalic trunk (which splits into the right subclavian and right common carotid), the left common carotid and the left subclavian artery. A bovine arch (common origin of the brachiocephalic and left carotid) is seen in about 1 in 5 people.',
      'The ligamentum arteriosum ties the arch to the pulmonary artery just past the left subclavian. In sudden deceleration the mobile arch swings on this fixed point: that is where traumatic aortic tears happen (the isthmus).',
      'Stanford type A dissections involve the ascending aorta and need emergency surgery; type B start beyond the left subclavian and are usually treated with blood pressure control, or a stent graft (TEVAR) if complicated.',
      'The left recurrent laryngeal nerve hooks under the arch, so an arch aneurysm or a big left atrium can cause hoarseness (Ortner syndrome).'],
    k:['asc', 'arch', 'bct', 'cca_R', 'cca_L', 'sub_R', 'sub_L', 'vert_R', 'vert_L', 'ita_R', 'ita_L', 'tct_R', 'tct_L', 'desc', 'svc', 'bcv_R', 'bcv_L', 'azygos']},
  gut:{n:'Gut arteries: celiac, SMA, IMA', iso:1, d:[0.25, 0.15, 1],
    p:['Three unpaired branches of the abdominal aorta feed the gut: the celiac trunk (T12, foregut: stomach, liver, spleen, pancreas, duodenum to the papilla), the superior mesenteric artery (L1, midgut: to two thirds of the way along the transverse colon) and the inferior mesenteric artery (L3, hindgut: the rest of the colon and upper rectum).',
      'Collaterals join them: the pancreaticoduodenal arcades (celiac to SMA), the marginal artery of Drummond and the arc of Riolan (SMA to IMA), and the rectal arteries (IMA to internal iliac). Slow narrowing lets these grow, which is why chronic mesenteric ischemia needs two of the three vessels to be badly narrowed.',
      'Watershed areas at the splenic flexure (Griffiths point) and the rectosigmoid junction (Sudeck point) are where ischemic colitis appears in low-flow states.',
      'An embolus usually lodges in the SMA a few centimeters past its origin, beyond the middle colic artery, so the proximal jejunum and transverse colon are spared. A thrombosis on plaque blocks the origin and kills more bowel.'],
    k:['desc', 'celiac', 'cha', 'spa', 'lga', 'gda', 'pha', 'rha', 'lha', 'rgea', 'lgea', 'rgast', 'sma', 'sma2', 'ipda', 'mcol', 'rcol', 'icol', 'jeja0', 'jeja1', 'jeja2', 'ilea0', 'ilea1', 'ima', 'lcol', 'sigma', 'sra']},
  portal:{n:'Portal system and varices', iso:1, d:[0.2, 0.2, 1],
    p:['The portal vein forms behind the neck of the pancreas from the superior mesenteric and splenic veins (the inferior mesenteric usually joins the splenic). It carries about 75% of the liver\'s blood, at a normal pressure gradient under 5 mmHg.',
      'Portal hypertension (a gradient of 10 mmHg or more is clinically significant, 12 or more and varices can bleed) opens portosystemic collaterals: the left gastric (coronary) vein to the esophageal veins (varices), the paraumbilical veins to the abdominal wall (caput medusae), the superior to middle and inferior rectal veins (rectal varices), and splenorenal shunts.',
      'TIPS lowers the gradient by joining a hepatic vein to a portal vein branch through the liver; it controls bleeding but can bring on hepatic encephalopathy.',
      'The hepatic veins drain into the IVC just below the right atrium. Blocking them (Budd-Chiari) or a stiff right heart backs up into the liver and causes ascites.'],
    k:['portal', 'splv', 'smv', 'smv2', 'imv', 'lgv', 'rgv', 'sgv', 'cyst', 'puv', 'oesv', 'rpv', 'lpv', 'rhv', 'mhv', 'lhv', 'ivc', 'rgev', 'lgev', 'srv']},
  renal:{n:'Kidneys and renal vessels', both:1, iso:1, keep:['bone', 'organ'], d:[0, 0.1, 1],
    p:['The renal arteries leave the aorta at L1 to L2 just below the SMA. The right is longer and passes behind the IVC; the left renal vein is longer and crosses in front of the aorta under the SMA, where it can be pinched (nutcracker syndrome).',
      'The left gonadal and left adrenal veins drain into the left renal vein; on the right both drain straight into the IVC. A new left varicocele in an older man can be the first sign of a renal tumor growing into the left renal vein.',
      'Each kidney gets about 10% of the cardiac output. Renal artery stenosis (atherosclerosis at the origin in older people, fibromuscular dysplasia in the middle or far part in younger women) lowers flow to the kidney, which then over-produces renin: resistant hypertension, flash pulmonary edema and a creatinine rise after starting an ACE inhibitor.',
      'Accessory renal arteries are present in about a quarter of people and matter in stent grafts, surgery and transplant.'],
    k:['desc', 'ivc', 'ra', 'rv', 'gona', 'gonv', 'adrv', 'iphr', 'luma1', 'luma2', 'sma', 'celiac']},
  iliac:{n:'Aortic bifurcation and pelvis', both:1, iso:1, d:[0.2, 0.15, 1],
    p:['The aorta divides at L4 (about the level of the umbilicus) into the common iliac arteries; the IVC forms one level lower, to the right. The right common iliac artery crosses the left common iliac vein and can press it against the spine (May-Thurner syndrome: left leg DVT).',
      'Each common iliac splits at the sacroiliac joint into the external iliac (becoming the common femoral under the inguinal ligament) and the internal iliac, which feeds the pelvic organs, buttock and perineum (gluteal, obturator, internal pudendal, uterine or vesical and rectal branches).',
      'Pelvic fractures bleed mostly from the presacral venous plexus and broken bone (about 85%); arterial bleeding, often from the superior gluteal or internal pudendal artery, is treated with angioembolization.',
      'Aortoiliac occlusion (Leriche syndrome) causes buttock and thigh claudication, absent femoral pulses and erectile dysfunction.'],
    k:['desc', 'msa', 'cia', 'eia', 'iia', 'ivc', 'civ', 'eiv', 'iiv', 'sglut', 'iglut', 'obt', 'ipud', 'ut', 'iepi', 'dcia', 'mreca', 'srv', 'svesa']},
  groin:{n:'Right groin (femoral triangle)', iso:1, d:[-0.35, 0.1, 1],
    p:['Under the inguinal ligament the femoral sheath holds, from lateral to medial, the femoral nerve (outside the sheath), artery, vein, then the empty femoral canal and lymphatics (NAVEL).',
      'The common femoral artery is the access point for most angiograms and procedures. Puncture over the femoral head, below the inguinal ligament and above the bifurcation: too high risks a retroperitoneal bleed (no bone to press against), too low risks a pseudoaneurysm or an arteriovenous fistula.',
      'About 4 cm below the ligament the common femoral divides into the superficial femoral (to the knee) and the deep femoral (profunda), which supplies the thigh and is the key collateral when the superficial femoral is blocked.',
      'The great saphenous vein joins the femoral vein at the saphenofemoral junction about 3 cm below and lateral to the pubic tubercle. Valve failure here is the commonest cause of varicose veins.'],
    k:['eia', 'cfa', 'sfa', 'pfa', 'cfv', 'fv', 'dfv', 'gsv', 'scia', 'sepi', 'epud', 'lcfa', 'mcfa', 'iepi', 'eiv', 'aasv']},
  shoulder:{n:'Right shoulder and axilla', iso:1, d:[-0.6, 0.15, 1],
    p:['The subclavian artery becomes the axillary artery at the outer edge of the first rib and the brachial artery at the lower edge of teres major. Pectoralis minor divides the axillary artery into three parts with one, two and three branches (superior thoracic; thoracoacromial and lateral thoracic; subscapular and the two circumflex humeral arteries).',
      'The scapular anastomosis (suprascapular, dorsal scapular and circumflex scapular arteries) joins the subclavian to the third part of the axillary artery, so the arm survives a slowly blocked axillary artery.',
      'Thoracic outlet: the subclavian vein passes in front of scalenus anterior, the artery and brachial plexus behind it. Repetitive overhead work can damage the vein (Paget-Schroetter effort thrombosis); a cervical rib can compress the artery and cause emboli to the hand.',
      'The posterior circumflex humeral artery wraps the surgical neck of the humerus with the axillary nerve: fractures there can injure both.'],
    k:['sub', 'ax', 'axv', 'scv', 'supth', 'thac', 'thacp', 'latth', 'subsc', 'thdor', 'cxsc', 'ach', 'pch', 'ssca', 'tct', 'tcva', 'ceph', 'brach', 'pbra']},
  elbow:{n:'Right elbow (antecubital fossa)', iso:1, d:[-0.3, 0.05, 1],
    p:['In the cubital fossa, from lateral to medial: biceps tendon, brachial artery, median nerve. The brachial artery divides about 1 cm below the elbow crease into the radial and ulnar arteries; the ulnar gives off the common interosseous artery.',
      'Recurrent and collateral arteries (radial and ulnar recurrents, profunda brachii, superior and inferior ulnar collaterals) form a network around the elbow. It is the reason a slowly blocked brachial artery rarely loses the hand, but it does not protect against a sudden injury.',
      'Supracondylar fractures in children can kink or tear the brachial artery: a pale, pulseless hand needs urgent reduction. Forearm compartment syndrome (Volkmann contracture) can follow.',
      'The median cubital vein joins the cephalic and basilic veins over the bicipital aponeurosis, which shields the artery during blood draws. Arteriovenous fistulas for dialysis are often made here (brachiocephalic) or at the wrist.'],
    k:['brach', 'rad', 'uln', 'radrec', 'ulnrec', 'cint', 'aint', 'pint', 'pbra', 'suca', 'ceph', 'bas', 'mcv', 'brv', 'radv', 'ulnv']},
  sinus:{n:'Brain veins and dural sinuses', iso:1, d:[0.85, 0.3, 0.45],
    p:['The superior sagittal sinus runs along the top of the falx and drains to the confluence at the back of the head, then through the transverse and sigmoid sinuses to the internal jugular veins. The deep veins (internal cerebral veins, basal veins, vein of Galen) drain via the straight sinus.',
      'Bridging veins cross the subdural space from the brain surface to the sinuses; they tear with acceleration and deceleration (older people with brain atrophy, infants in shaking injury): subdural hematoma.',
      'Cerebral venous sinus thrombosis causes headache, seizures, papilledema and bleeds that do not fit an arterial territory. Deep venous thrombosis affects both thalami. Treatment is anticoagulation, even when there is hemorrhage.',
      'The cavernous sinus holds the internal carotid and cranial nerve 6, with nerves 3, 4, V1 and V2 in its wall. It drains the face through the ophthalmic veins: the danger triangle of the face.'],
    k:['sss', 'iss', 'strs', 'galen', 'icerv', 'bvr', 'sig', 'sps', 'ips', 'cav', 'smcv', 'labbe', 'trol', 'bridg0', 'bridg1', 'bridg2', 'bridg3', 'bridg4', 'bridg5', 'bridg6', 'ij', 'iju', 'mastem', 'sov']},
  spine:{n:'Spinal cord blood supply', iso:1, d:[0.4, 0.1, -1],
    p:['One anterior spinal artery (from both vertebral arteries) feeds the front two thirds of the cord; two posterior spinal arteries feed the back third. Below the neck they depend on segmental feeders from the intercostal and lumbar arteries.',
      'The largest feeder, the artery of Adamkiewicz, enters from the left between T9 and T12 in most people. Covering it during aortic aneurysm repair or TEVAR, or a long period of low pressure, causes anterior spinal cord syndrome: paraplegia and loss of pain and temperature with touch and position sense spared.',
      'Lumbar drains (keeping cerebrospinal fluid pressure low) and a higher mean arterial pressure lower the risk of spinal cord ischemia after thoracoabdominal repair.',
      'The azygos and hemiazygos veins collect the intercostal veins and empty into the SVC: an alternative path back to the heart when the IVC or SVC is blocked.'],
    k:['vert', 'asa', 'adamk', 'desc', 'icart5', 'icart6', 'icart7', 'icart8', 'icart9', 'icart10', 'icart11', 'luma1', 'luma2', 'luma3', 'luma4', 'azygos', 'hemiaz', 'ahemiaz']},
  calf:{n:'Right calf veins (DVT)', iso:1, d:[-0.35, 0.08, 1],
    p:['Each deep calf artery has paired veins beside it (anterior tibial, posterior tibial and fibular veins); they join behind the knee to form the popliteal vein. The soleal sinuses and gastrocnemius veins are big, thin-walled muscle veins where most DVTs start.',
      'The calf muscle pump drives about two thirds of the venous return from the leg. Immobility, a cast or paralysis stops it, and blood pools behind the valve cusps where clots begin.',
      'A clot confined to the calf has a low risk of PE; about 15 to 25% extend up into the popliteal vein if untreated, so either treat or repeat the ultrasound in a week. A proximal DVT (popliteal or above) is always treated.',
      'Perforating veins join the superficial great and small saphenous veins to the deep veins. When their valves fail, high calf pressure is pushed into the skin: venous eczema, lipodermatosclerosis and ulcers above the medial malleolus.'],
    k:['pop', 'popv', 'ata', 'pta', 'pera', 'atv', 'ptv', 'perv', 'gastv', 'sural', 'gsv', 'ssv', 'perfv1', 'perfv2', 'saphb']},
});
const regKeys = r => r.k.flatMap(k => r.both ? [k + '_R', k + '_L', k] : [regionKey(k) || k]).filter(k => S.vk[k]).filter((k, i, a) => a.indexOf(k) === i);
for (const [k, r] of Object.entries(REGIONS)) VIEWS['r_' + k] = r.v ? {n:r.n, b:r.v.b, d:r.v.d} : {n:r.n, auto:1, d:r.d, pad:r.pad};
function boxOf(keys, wins, least = 9) {   // bounding box of whole vessels, or of windows {v, u0, u1} along them
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  const add = (ob, a, b) => { const i0 = Math.max(0, Math.floor(a * (ob.n - 1))), i1 = Math.min(ob.n - 1, Math.ceil(b * (ob.n - 1))); for (let i = i0; i <= i1; i++) for (let j = 0; j < 3; j++) { mn[j] = Math.min(mn[j], ob.P[i * 3 + j]); mx[j] = Math.max(mx[j], ob.P[i * 3 + j]); } };
  for (const k of keys || []) if (S.vk[k]) add(S.vk[k], 0, 1);
  for (const w of wins || []) if (S.vk[w.v]) add(S.vk[w.v], w.u0, w.u1);
  if (mn[0] > 1e8) return [[-30, -2, -5], [30, 165, 24]];
  const c = mn.map((v, j) => (v + mx[j]) / 2), sz = Math.max(...mx.map((v, j) => v - mn[j]));
  const grow = Math.max(0, (least - sz) / 2); for (let j = 0; j < 3; j++) { mn[j] = Math.min(mn[j], c[j] - grow); mx[j] = Math.max(mx[j], c[j] + grow); }
  return [mn, mx];
}
const regionKey = (k, s = 'R') => S.vk[k + '_' + s] ? k + '_' + s : S.vk[k] ? k : null;
function setLayerUI(id, v) { C.setLayer(id, v); const cb = $('#layer-' + id); if (cb) cb.checked = v; }
function regionCard(id) {
  const r = REGIONS[id]; if (!r) return;
  UI.region = id; goView('r_' + id, true);
  if (r.iso) focusOn(regKeys(r), {keep:r.keep, why:r.n, noFrame:true}); else if (S.iso) unfocus(true);
  // the brain hides the small face and ear vessels: tuck it away in head close-ups, put it back when leaving
  const head = ['face', 'nose', 'ear'].includes(id);
  if (head && S.layer.brain) { UI.brainHidden = true; setLayerUI('brain', false); }
  if (!head && UI.brainHidden) { UI.brainHidden = false; setLayerUI('brain', true); }
  if (S.see === 0) { C.setSee(2); syncSkin(); }
  const eb = popup('popI', 'Close-up: ' + r.n);
  const keys = regKeys(r);
  eb.innerHTML = r.p.map(t => `<p>${esc(t)}</p>`).join('') + '<p class="small">Tap a vessel to read about it:</p>';
  const list = h('div', {class:'bar chips'});
  for (const k of keys) { const ob = S.vk[k]; const b = h('button', {class:'btn sm ' + ob.kind}, esc(shortName(ob.name))); b.onclick = () => { C.setHighlight([k]); infoCard(ob, null, false); }; list.appendChild(b); }
  eb.appendChild(list);
  const row = h('div', {class:'bar'});
  row.appendChild(toolBtn('Highlight all of these', null, () => C.setHighlight(keys)));
  row.appendChild(toolBtn(S.iso ? '👁 Show everything' : '🎯 Show only these', null, b => { if (S.iso) { unfocus(true); b.textContent = '🎯 Show only these'; } else { focusOn(keys, {keep:r.keep, why:r.n, noFrame:true}); b.textContent = '👁 Show everything'; } }));
  row.appendChild(toolBtn('Clear highlight', null, () => C.setHighlight(UI.caseHl || [])));
  row.appendChild(toolBtn('Reset view', null, () => goView('r_' + id)));
  eb.appendChild(row);
  const sel = $('#regSel'); if (sel) sel.value = id;
  if (innerWidth <= 640) $('#popI').classList.add('min');   // phones: show the close-up first; the card opens from its header
}

// ---------------- focus mode: isolate the problem ----------------
// Hides every vessel except the ones that matter (the lesion, its parent and its branches), tucks away organs and brain,
// fades the skeleton to a faint outline and frames the lesion itself. A bar on the 3D view says what is shown and
// switches back to the whole body.
function caseFocus(c) {
  const core = [...new Set([...(c.les || []).map(l => l.v), ...(c.hl || [])])].filter(k => S.vk[k]);
  if (!core.length) return null;
  const set = new Set(core);
  for (const k of core) { const ob = S.vk[k];
    if (ob.p) { set.add(ob.p.k); if (ob.kind === 'a' && ob.p.p && ob.p.len < 12) set.add(ob.p.p.k); }   // where it comes from
    // what it gives off: all of a few branches, or only the six biggest (the aorta has dozens of small intercostal and lumbar branches)
    [...ob.children].sort((x, y) => y.R[0] - x.R[0]).slice(0, ob.children.length > 8 ? 6 : 8).forEach(ch => set.add(ch.k));
    if (ob.p && ob.p.children.length <= 6) for (const sib of ob.p.children) if (sib.len < 25 && sib.kind === ob.kind) set.add(sib.k);   // neighbours at the same branch point
  }
  const keep = ['bone']; if (c.cor || ['cardio', 'tamp', 'tension'].includes(c.id) || c.focusHeart || c.air) keep.push('heart'); if (c.emb) keep.push('pulm'); else if (c.lobe || /pe$|^pe|pulm/.test(c.id)) keep.push('pulm', 'heart'); if (c.focusOrg) keep.push(...(Array.isArray(c.focusOrg) ? c.focusOrg : ['organ']));      // a list of organs; with ~ in front: as glass
  if ((c.les || []).some(l => /lens|crescent/.test(l.as))) keep.push('brain');
  // a vessel of the brain: everything it feeds belongs to the picture, and the brain as glass around it shows the part that goes without blood
  const inner = (c.les || []).map(l => S.vk[l.v]).filter(o => o && o.cereb && !/^(cav|sov)/.test(o.k)); if (inner.length) { if (!keep.includes('brain')) keep.push('brain'); const down = o => { for (const ch of o.children) if (ch.cereb) { set.add(ch.k); down(ch); } }; inner.forEach(down); }
  // a small branch that would run right in front of the opened stretch stays away (it says nothing about the case and covers what matters)
  const L0 = (c.les || []).find(l => S.vk[l.v] && !l.far && !l.as && l.t !== 'bleed' && !S.vk[l.v].cereb), eye = c.look || VIEWS[c.view]?.d || [0.35, 0.15, 1], el = Math.hypot(...eye);
  if (L0) { const ob = S.vk[L0.v], R = ob.R[Math.round(L0.u * (ob.n - 1))], half = Math.min(6, (L0.len || 2) / 2), i0 = Math.max(0, Math.round((L0.u * ob.len - half) / ob.len * (ob.n - 1))), i1 = Math.min(ob.n - 1, Math.round((L0.u * ob.len + half) / ob.len * (ob.n - 1)));
    for (const k of [...set]) { const o = S.vk[k]; if (core.includes(k) || o === ob.p || o.p !== ob || o.J.some(j => j && j.e >= 0) || Math.max(o.R[0], o.R[o.n - 1]) > 0.6 * R) continue; let hit = 0;
      for (let q = 0; q < o.n; q++) for (let i = i0; i <= i1; i++) { const d = [0, 1, 2].map(j => o.P[q * 3 + j] - ob.P[i * 3 + j]), a = (d[0] * eye[0] + d[1] * eye[1] + d[2] * eye[2]) / el; if (a < 0.8 * R || a > 25) continue; if (Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - a * a)) < 0.95 * R + o.R[q]) { hit++; break; } }
      if (hit > 1) set.delete(k); } }
  // the picture shows the first lesion from near and takes in the others as long as they lie close by; a lesion marked "far" never moves the camera
  const side = b => Math.max(...[0, 1, 2].map(j => b[1][j] - b[0][j])), join = (a, b) => [a[0].map((v, j) => Math.min(v, b[0][j])), a[1].map((v, j) => Math.max(v, b[1][j]))]; let box = c.emb ? [0, 1].map(s => [0, 1, 2].map(j => Math[s ? 'max' : 'min'](...c.emb.flatMap(e => e.p.map(p => p[j]))) + (s ? 1 : -1))) : c.air ? [[-4.6, 118.6, 9], [5.4, 131.5, 17]] : keep.includes('heart') ? [[-5.5, 117.5, 8], [7.5, 133, 17]] : null;
  for (const l of c.les || []) { const ob = S.vk[l.v]; if (!ob || l.far || l.t === 'rev') continue; const R = ob.R[Math.round(l.u * (ob.n - 1))], hw = Math.min(11, Math.max(1.8 + 6 * R, (l.len || 3) * 0.9)) / Math.max(1, ob.len); let bb = boxOf([], [{v:l.v, u0:Math.max(0, l.u - hw), u1:Math.min(1, l.u + hw)}], 0);
    const add = (m, r) => { bb = join(bb, [m.map((v, j) => v - r[j]), m.map((v, j) => v + r[j])]); }, P = C.vPoint(l.v, l.u).toArray(); if (l.as === 'cast') add(P, [3.4, 2.6, 2.6]); else if (/lens|crescent/.test(l.as)) add([0, 154, 1.5], [4.6, 5, 5]); else if (l.as === 'level') add(l.of ? P : [4.2, 113, 11], l.of ? [6, 6, 3] : [6.6, 6.8, 4]); else if (l.t === 'bleed') add(P.map((v, j) => v + (l.off || [0, 0, 0])[j]), (l.size || [2, 2, 2]).map(v => v * 0.95)); if (l.at && !l.as) add(l.at, l.size || [1, 1, 1]); if (l.dome) add(P, [1.7 * l.dome, 1.7 * l.dome, 1.7 * l.dome]);
    const u = box ? join(box, bb) : bb; if (!box || side(u) <= Math.max(24, 1.4 * side(box))) box = u; }
  return {keys:[...set], core, keep, box, room:inner.length ? 9 : 0};
}
function focusOn(keys, o = {}) {
  C.setIso(keys, o.keep); UI.focus = {keys, core:o.core || keys, why:o.why || '', back:o.back};
  if (S.see !== 2) { C.setSee(2); syncSkin(); }
  if (!o.noFrame) { let bb = o.box ? o.box.map(v => v.slice()) : boxOf(o.core || keys); if (o.box) { const z = Math.max(...bb[0].map((v, j) => bb[1][j] - v)); for (let j = 0; j < 3; j++) { const g = Math.max(0, (o.room || 4.6) - z) / 2; bb[0][j] -= g; bb[1][j] += g; } } C.frameBox(bb[0], bb[1], o.dir || [0.35, 0.15, 1], o.pad || 1.3, innerWidth > 640 ? 0.12 : 0); }
  focusBar();
}
function unfocus(quiet) { C.setIso(null); UI.focus = null; focusBar();
  const c = UI.case; if (c && c.wounds && UI.wounds?.length && !quiet) { C.setSee(0); syncSkin(); } else if (c && (c.skin || Object.values(c.shock || {}).some(x => x)) && S.see === 2) { C.setSee(1); syncSkin(); } if (!quiet && UI.case) goView(UI.case.view || 'body', true); }
UI.unfocus = q => unfocus(q); UI.goView = (k, keep) => goView(k, keep);
UI.focusProblem = () => { const c = UI.case; if (!c) return false; const f = caseFocus(c); if (!f) return false;
  const v = VIEWS[c.view]; focusOn(f.keys, {core:f.core, keep:f.keep, box:f.box, room:f.room, dir:c.look || v?.d, why:c.n}); return true; };
function focusBar() {
  let b = $('#focusbar');
  if (!b) { b = h('div', {id:'focusbar'}); stage.appendChild(b); }
  const c = UI.case, f = UI.focus;
  if (!f && !(c && caseFocus(c))) { b.className = ''; b.innerHTML = ''; return; }
  b.className = 'on';
  b.innerHTML = f ? `<span class="fl" title="Showing only ${esc(f.why)} (${f.keys.length} vessels)">🎯 <span class="lg">Only: <b>${esc(f.why || 'the selected vessels')}</b></span><span class="ph">Isolated view</span></span><button class="btn sm" id="fbAll">👁 Whole body</button>${c ? '<button class="btn sm" id="fbRe" title="Re-center on the problem">↺<span class="lg"> Re-center</span></button>' : ''}`
    : `<span class="fl">Everything is shown.</span><button class="btn sm" id="fbOn">🎯 Isolate the problem</button>`;
  const a = $('#fbAll'); if (a) a.onclick = () => unfocus(false);
  const r = $('#fbRe'); if (r) r.onclick = () => UI.focusProblem();
  const o = $('#fbOn'); if (o) o.onclick = () => UI.focusProblem();
}

// ---------------- moving around: zoom buttons, move mode, body map (bodymap.js), panel width ----------------
function buildNav() {
  const nv = h('div', {id:'navc'}, `<button class="nb" id="nIn" aria-label="Zoom in" title="Zoom in (or scroll / pinch)">＋</button>
    <button class="nb" id="nOut" aria-label="Zoom out" title="Zoom out">－</button>
    <button class="nb" id="nMove" aria-pressed="false" aria-label="Move mode" title="Move mode: drag slides the view instead of turning it (right-drag or two fingers work any time). Double-click or double-tap a spot to zoom there.">✥</button>`);
  stage.appendChild(nv);
  $('#nIn').onclick = () => C.zoomBy(0.7); $('#nOut').onclick = () => C.zoomBy(1.4);
  $('#nMove').onclick = () => { const on = !S.moveMode; C.setMoveMode(on); $('#nMove').setAttribute('aria-pressed', on); tip(on ? 'Move mode: drag to slide around the body. Tap ✥ again to turn it.' : 'Drag to turn. Right-drag or two fingers to slide. Double-tap a spot to zoom there.'); };
}
let tipT = 0;
function tip(t) { const c = $('#chip'); if (!c || document.body.classList.contains('case')) return; c.textContent = t; clearTimeout(tipT); tipT = setTimeout(() => { if (c.textContent === t) c.textContent = ''; }, 4000); }
// side panel: drag its left edge to make it wider or narrower (desktop), or the drawer's edge in full view
function buildGrip() {
  const aside = $('aside'), wrap = $('.wrap'), g = h('div', {class:'agrip', title:'Drag to resize the panel', 'aria-hidden':'true'}); aside.appendChild(g);
  const saved = JSON.parse(localStorage.getItem('vasc-panel') || '{}');
  if (saved.w) wrap.style.setProperty('--aw', saved.w + 'px'); if (saved.dw) document.body.style.setProperty('--dw', saved.dw + 'px'); if (saved.dh) document.body.style.setProperty('--dh', saved.dh + 'px');
  let d = null;
  g.addEventListener('pointerdown', e => { const r = aside.getBoundingClientRect(); d = {x:e.clientX, y:e.clientY, w:r.width, h:r.height}; g.setPointerCapture(e.pointerId); e.preventDefault(); });
  g.addEventListener('pointermove', e => {
    if (!d) return; const drawer = document.body.classList.contains('drawer'), sheet = drawer && innerWidth <= 700;
    if (sheet) { const hh = clamp(d.h - (e.clientY - d.y), 160, innerHeight - 60); document.body.style.setProperty('--dh', hh + 'px'); saved.dh = hh; }
    else { const w = clamp(d.w - (e.clientX - d.x), 260, Math.max(300, innerWidth - (drawer ? 60 : 420))); if (drawer) { document.body.style.setProperty('--dw', w + 'px'); saved.dw = w; } else { wrap.style.setProperty('--aw', w + 'px'); saved.w = w; } }
    window.dispatchEvent(new Event('resize'));
  });
  g.addEventListener('pointerup', () => { if (d) localStorage.setItem('vasc-panel', JSON.stringify(saved)); d = null; });
}

// ---------------- labels ----------------
const LBL = {
  body:['arch', 'desc', 'cca_R', 'sub_L', 'brach_R', 'rad_L', 'cfa_R', 'sfa_L', 'pop_R', 'ivc', 'svc', 'gsv_L', 'ij_L', 'ceph_R', 'bas_L', 'ata_L', 'pta_R'],
  brain:['mca_L', 'aca_R', 'pca_L', 'basilar', 'ica_R', 'acom', 'pcom_L', 'vert_L', 'sca_R', 'pica_R', 'sss', 'sig_R', 'mcas_R', 'mcai_L', 'lstr0_R', 'achor_L', 'bridg1_R', 'strs', 'galen', 'cav_L', 'iss'],
  head:['sta_R', 'fac_R', 'eca_R', 'ica_R', 'mca_R', 'sss', 'iju_R', 'sig_R', 'vert_R', 'ej_R', 'mma_R', 'maxa_R', 'occa_R', 'facv_R', 'rmv_R', 'ophth_R', 'cav_R'],
  neck:['cca_R', 'cca_L', 'ica_L', 'eca_L', 'vert_R', 'ij_R', 'iju_L', 'ej_L', 'sub_L', 'bct', 'scv_R', 'bcv_L', 'arch', 'tct_R', 'itha_L', 'stha_R', 'ling_L', 'facv_R', 'ssca_L', 'ajv_R'],
  chest:['asc', 'arch', 'desc', 'svc', 'bcv_L', 'ita_R', 'ita_L', 'bct', 'sub_L', 'cca_L', 'scv_R', 'ivc', 'azygos', 'thac_R', 'latth_L', 'icart6_R', 'brona_L', 'itv_R'],
  aorta:['asc', 'arch', 'desc', 'bct', 'cca_L', 'sub_L', 'celiac', 'sma', 'ra_L', 'ima', 'cia_L', 'eia_L', 'iia_L'],
  abdomen:['desc', 'ivc', 'celiac', 'sma', 'ima', 'ra_R', 'ra_L', 'rv_L', 'spa', 'cha', 'portal', 'splv', 'smv', 'cia_R', 'rhv', 'gda', 'sma2', 'mcol', 'icol', 'lgv', 'imv', 'gonv_L', 'pha', 'lcol', 'sra'],
  pelvis:['cia_R', 'cia_L', 'eia_R', 'iia_L', 'cfa_R', 'cfa_L', 'pfa_R', 'civ_L', 'eiv_R', 'cfv_L', 'gsv_R', 'ivc', 'desc', 'iepi_R', 'obt_L', 'ipud_R', 'ut_L', 'msa', 'lcfa_R', 'mcfa_L'],
  back:['azygos', 'hemiaz', 'icart7_R', 'icart9_L', 'icvein6_R', 'adamk', 'asa', 'sglut_R', 'iglut_L', 'luma2_R', 'ssca_R', 'cxsc_L', 'desc', 'ivc'],
  armR:['ax_R', 'brach_R', 'rad_R', 'uln_R', 'ceph_R', 'bas_R', 'mcv_R', 'axv_R', 'brv_R', 'sub_R', 'pbra_R', 'cint_R', 'aint_R', 'thdor_R', 'pch_R', 'radv_R', 'suca_R'],
  armL:['ax_L', 'brach_L', 'rad_L', 'uln_L', 'ceph_L', 'bas_L', 'mcv_L', 'axv_L', 'brv_L', 'sub_L'],
  handR:['rad_R', 'uln_R', 'spa_arch_R', 'dpa_arch_R', 'dig2_R', 'dig3_R', 'dig1_R', 'ceph_R'],
  legR:['cfa_R', 'sfa_R', 'pfa_R', 'pop_R', 'ata_R', 'pta_R', 'pera_R', 'dpa_R', 'fv_R', 'popv_R', 'gsv_R', 'ssv_R', 'ptv_R', 'lcfa_R', 'mcfa_R', 'dgen_R', 'slg_R', 'sural_R', 'perfv1_R', 'aasv_R'],
  legL:['cfa_L', 'sfa_L', 'pfa_L', 'pop_L', 'ata_L', 'pta_L', 'pera_L', 'dpa_L', 'fv_L', 'popv_L', 'gsv_L', 'ssv_L', 'ptv_L'],
  legs:['cfa_R', 'sfa_L', 'pop_R', 'ata_L', 'pta_R', 'dpa_L', 'fv_L', 'popv_R', 'gsv_L', 'ssv_R'],
  footR:['dpa_R', 'pta_R', 'lpl_R', 'mpl_R', 'ata_R', 'pera_R', 'gsv_R', 'ssv_R', 'arcua_R', 'dvarch_R', 'latmv_R'],
};
for (const [id, r] of Object.entries(REGIONS)) LBL['r_' + id] = r.k.flatMap(k => [k + '_R', k]);
const labelEls = {}, NM = names($('#labels')), BODY = [-28, 0, -4, 28, 172, 22];
const shortName = n => n.replace(/^(Right|Left) /, '').replace(/ \(.*\)/, '').replace(/^./, c => c.toUpperCase());
// Names: 'auto' (in a case only the problem vessels, placed off the lesion with a stem; otherwise the view's list),
// 'all' (every name for the view or focus set), 'off'. Other names never sit on top of a lesion (keep-clear circle).
UI.labelMode = 'auto';
function updLabels() {
  const host = $('#labels'); const want = new Set(); const c = UI.case, mode = UI.labelMode;
  const lesK = new Set((c?.les || []).map(l => l.v).filter(k => S.vk[k]));
  if (mode !== 'off' && !S.cutThru && !(mode === 'auto' && UI.wounds?.length && S.see === 0)) {   // a wound seen on solid skin: no vessel names over it; nor over the body cut through (vsteps.js), which carries its own names
    if (c && mode === 'auto') { for (const k of lesK) want.add(k); for (const k of S.hl) if (want.size < 4) want.add(k); }
    else { if (UI.focus) { for (const k of UI.focus.core) want.add(k); for (const k of UI.focus.keys) if (want.size < 16) want.add(k); } else for (const k of LBL[UI.view] || LBL.body) want.add(k); for (const k of S.hl) want.add(k); }
  }
  for (const k of Object.keys(labelEls)) if (!want.has(k)) { labelEls[k].remove(); delete labelEls[k]; }
  // the names stand left and right of the body with a line to their vessel (../names.js); a lesion stays clear of them
  const clear = []; if (c) for (const l of c.les || []) { if (!S.vk[l.v] || !S.vk[l.v].mesh.visible) continue; const q = C.project(C.vPoint(l.v, l.u)); if (q) clear.push([q[0], q[1], innerWidth < 640 ? 26 : 40, l.v]); }
  NM.begin(); let i = 0;
  for (const k of want) {
    const ob = S.vk[k]; if (!ob || !ob.mesh.visible) { if (labelEls[k]) { labelEls[k].remove(); delete labelEls[k]; } continue; }
    const isLes = lesK.has(k); let el = labelEls[k];
    if (!el) { el = labelEls[k] = h('div', {class:'lbl ' + ob.kind + (S.hl.has(k) || isLes ? ' les' : '')}); host.appendChild(el); }
    // the descending aorta is one vessel in the model: above or below its way through the diaphragm (T12) a lesion gets the name of that part
    const l0 = isLes && k === 'desc' && c.les.find(l => l.v === k && l.u != null), nm = l0 ? (C.vPoint(k, l0.u).y < 111 ? 'Abdominal aorta' : 'Descending thoracic aorta') : shortName(ob.name); if (el.__nm !== nm) el.textContent = el.__nm = nm;
    let p = isLes && clear.find(q => q[3] === k); if (!p) { const j = Math.floor(ob.n * 0.5); p = C.project(new THREE.Vector3(ob.P[j * 3], ob.P[j * 3 + 1], ob.P[j * 3 + 2])); }
    if (p) NM.add(el, p[0], p[1], {pri:isLes ? 0 : S.hl.has(k) ? 0.5 : 1 + 0.01 * i++});
  }
  NM.end({box:BODY, proj:(x, y, z) => C.project([x, y, z]), clear});
}

// ---------------- tools ----------------
function toolBtn(label, pressed, fn, title) { const b = h('button', {class:'btn', 'aria-pressed':pressed == null ? null : String(!!pressed), title}, label); b.onclick = () => fn(b); return b; }
function buildTools() {
  const vb = $('#views');
  for (const k of VIEW_BTNS) { const b = h('button', {class:'btn', 'data-v':k}, VIEWS[k].n); b.onclick = () => goView(k); vb.appendChild(b); }
  const rs = h('select', {id:'regSel', 'aria-label':'Regional close-up'}, '<option value="">🔍 Close-ups…</option>' + Object.entries(REGIONS).map(([k, r]) => `<option value="${k}">${esc(r.n)}</option>`).join(''));
  rs.onchange = () => { if (rs.value) regionCard(rs.value); }; vb.appendChild(rs);
  const t = $('#tools');
  
  const sb = toolBtn(skinNames[S.see], null, () => { C.setSee((S.see + 2) % 3); syncSkin(); }); sb.id = 'skinBtn'; t.appendChild(sb);
  t.appendChild(toolBtn('Blood flow', S.flowOn, b => { S.flowOn = !S.flowOn; b.setAttribute('aria-pressed', S.flowOn); }));
  const NM = {auto:['🏷 Names: key', 'In a case only the problem vessels are named, off the lesion. Tap for all names.'], all:['🏷 Names: all', 'Every name for this view. Tap to hide names.'], off:['🏷 Names: off', 'No names. Tap for key names only.']};
  const nb = toolBtn(NM.auto[0], true, b => { UI.labelMode = {auto:'all', all:'off', off:'auto'}[UI.labelMode]; UI.labelsOn = UI.labelMode !== 'off'; b.textContent = NM[UI.labelMode][0]; b.title = NM[UI.labelMode][1]; b.setAttribute('aria-pressed', UI.labelsOn); }, NM.auto[1]);
  nb.id = 'namesBtn'; t.appendChild(nb);
  t.appendChild(toolBtn('Pulse points', false, b => { C.showPulses(!S.showPulses); b.setAttribute('aria-pressed', S.showPulses); gradePulses(); }));
  t.appendChild(toolBtn('Textbook colors', false, b => { C.setColours(S.colours === 'text' ? 'real' : 'text'); b.setAttribute('aria-pressed', S.colours === 'text'); keyBox(); }));
  t.appendChild(toolBtn('Brain territories', false, b => { C.setTerritories(!S.terr); b.setAttribute('aria-pressed', S.terr); keyBox(); }));
  t.appendChild(toolBtn('Organs', S.layer.organ, b => { C.setLayer('organ', !S.layer.organ); b.setAttribute('aria-pressed', S.layer.organ); }));
  t.appendChild(toolBtn('Skeleton', S.layer.bone, b => { C.setLayer('bone', !S.layer.bone); b.setAttribute('aria-pressed', S.layer.bone); }));
  t.appendChild(toolBtn('Slow motion', false, b => { S.speed = S.speed === 1 ? 0.3 : 1; b.setAttribute('aria-pressed', S.speed !== 1); }));
  t.appendChild(toolBtn('↺ Normal body', null, () => loadCase(null)));
}
const skinNames = ['Skin: solid', 'Skin: see-through', 'Skin: off'];
function syncSkin() { const b = $('#skinBtn'); if (b) b.textContent = skinNames[S.see]; const cb = $('#layer-skin'); if (cb) cb.checked = S.see !== 2; }
function keyBox() {
  const k = $('#key'); const rows = [];
  if (S.terr) rows.push('<b>Brain territories</b>', '<span><i style="background:#5aa6ff"></i>ACA</span>', '<span><i style="background:#ffbf40"></i>MCA</span>', '<span><i style="background:#73e680"></i>PCA</span>', '<span><i style="background:#c080ff"></i>Vertebrobasilar</span>');
  if (UI.caseId) {
    const ts = new Set(S.les.map(l => l.t)), K = [['occl', '#544040', 'No flow / ischemic'], ['sten', '#e8cf7a', 'Plaque / narrowing'], ['comp', '#e8cf7a', 'Squeezed from outside'], ['clot', '#400607', 'Clot'], ['dissect', '#4d0a29', 'Dissection (false lumen)'], ['aneur', '#9e3330', 'Aneurysm'], ['spasm', '#c0603a', 'Vasospasm'], ['bleed', '#d01010', 'Bleeding'], ['rev', '#2bc4e0', 'Reversed flow']];
    rows.push('<span><i style="background:#ffd166"></i>Affected vessel</span>', ...K.filter(([t]) => ts.has(t) || (t === 'occl' && ts.has('clot'))).map(([, c, n]) => `<span><i style="background:${c}"></i>${n}</span>`));
  }
  k.innerHTML = rows.join('');
}

// ---------------- picking and the info card ----------------
// Anything tapped (vessel, organ, bone, pulse point) opens a movable, resizable card with what it is, a tidbit,
// and a real image where there is one; the camera flies to the best view of it.
const baseKey = k => k.replace(/_[RL]$/, '').replace(/\d+$/, '');
function figure(im) { return im ? `<figure><img src="${esc(im.src)}" alt="${esc(im.cap)}" loading="lazy"><figcaption>${esc(im.cap)} · <a href="${esc(im.page)}" target="_blank" rel="noopener">${esc(im.credit)}</a></figcaption></figure>` : ''; }
function focusVessel(ob) {
  const P = ob.P, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < ob.n; i++) for (let j = 0; j < 3; j++) { mn[j] = Math.min(mn[j], P[i * 3 + j]); mx[j] = Math.max(mx[j], P[i * 3 + j]); }
  const c = mn.map((v, j) => (v + mx[j]) / 2), sz = Math.max(...mx.map((v, j) => v - mn[j]));
  const grow = Math.max(0, (7 - sz) / 2); for (let j = 0; j < 3; j++) { mn[j] -= grow; mx[j] += grow; }
  const side = Math.abs(c[0]) > 1.2 ? Math.sign(c[0]) : 0;
  const back = c[2] < 4.5 && c[1] > 60 && c[1] < 140;   // gluteal, intercostal, scapular, occipital vessels: view from behind
  const dir = [side * 0.55, 0.22, back ? -0.95 : 0.95];
  if (ob.cereb) {                                        // on the outside of the brain: straight at it; at its base: from below; between its halves or deep in it: from the side
    const v = [c[0], c[1] - 156, c[2] - 8.5], base = /^(basilar|pont|pcom|acom|aica|pica|vert|aca|mca|achor|heub|pcb[01]|sca)(\d*)(_[RL])?$/.test(ob.k); dir[0] = base ? side * 0.25 : side ? v[0] * 1.2 : 0.9; dir[1] = base ? -1 : Math.max(-0.4, v[1] * 0.7); dir[2] = base ? 0.55 : v[2] * 0.8 + 0.2; if (!base && Math.abs(c[0]) < 1.2) { dir[0] = (Math.sign(c[0]) || 1) * -5; dir[1] = 0.6; dir[2] = 1.2; }
  } else if (/meningeal/.test(ob.name)) dir[1] = 0.45;
  if (S.see === 0) { C.setSee(1); syncSkin(); }
  C.frameBox(mn, mx, dir, 1.35);
}
function focusPart(p) {
  const g = p.geo || p.mesh?.geometry; if (!g) return; g.computeBoundingBox?.(); const b = g.boundingBox; if (!b) return;
  const c = b.getCenter(new THREE.Vector3());
  C.frameBox(b.min.toArray(), b.max.toArray(), [Math.abs(c.x) > 2 ? Math.sign(c.x) * 0.5 : 0.25, 0.25, c.z < 4 ? -0.95 : 0.95], 1.25);
}
function infoCard(ob, point, fly = true) {
  if (ob.mesh) C.glow(ob.mesh, {px:4.5});
  const inf = infoFor(ob.k) || {};
  const f = ob.kind === 'a' ? Math.round(C.minFlow(ob.k) * 100) : null;
  const eb = popup('popI', ob.name);
  const kids = ob.children.filter(c => c.dir === 'out').map(c => shortName(c.name));
  const trib = ob.children.filter(c => c.dir === 'in').map(c => shortName(c.name));
  const dia = (ob.r[ob.r.length >> 1] * 20).toFixed(1);
  const kind = ob.kind === 'a' ? 'Artery' : ob.kind === 'p' ? 'Portal venous system' : 'Vein';
  eb.innerHTML = `<p class="small">${kind}${ob.p ? ' · ' + (ob.kind === 'a' ? 'branch of the ' : 'drains into the ') + esc(shortName(ob.p.name).toLowerCase()) : ''} · about ${dia} mm wide, ${Math.round(ob.len)} cm long in this model</p>
    ${inf.d ? `<p>${esc(inf.d)}</p>` : ''}${inf.c ? `<p><b>Clinical:</b> ${esc(inf.c)}</p>` : ''}
    ${inf.t ? `<div class="tb"><b>Tidbit:</b> ${esc(inf.t)}</div>` : ''}
    ${figure(IMGV[baseKey(ob.k)] || IMGV[ob.k])}
    ${kids.length ? `<p class="small">Branches: ${esc(kids.join(', '))}</p>` : ''}${trib.length ? `<p class="small">Receives: ${esc(trib.join(', '))}</p>` : ''}
    ${f != null ? `<p class="small">Flow now: <b>${f}%</b> of normal</p>` : ob.cong ? `<p class="small">Outflow blocked: congested</p>` : ''}`;
  const row = h('div', {class:'bar'});
  row.appendChild(toolBtn('Cross-section', null, () => openXsec(ob.k, nearestU(ob, point))));
  row.appendChild(toolBtn(ob.kind === 'a' ? 'Show what it feeds' : 'Show what drains into it', null, () => { const set = treeOf(ob); C.setHighlight([...set]); }));
  row.appendChild(toolBtn('Best view', null, () => focusVessel(ob)));
  row.appendChild(toolBtn('🎯 Show only this', null, () => { const set = treeOf(ob); if (ob.p) set.add(ob.p.k); focusOn([...set], {core:[ob.k], why:shortName(ob.name), dir:null, noFrame:true}); focusVessel(ob); }));
  row.appendChild(toolBtn('Clear highlight', null, () => C.setHighlight(UI.caseHl || [])));
  if (UI.region && REGIONS[UI.region].k.some(k => regionKey(k) === ob.k)) row.appendChild(toolBtn('← ' + REGIONS[UI.region].n + ' close-up', null, () => regionCard(UI.region)));
  eb.appendChild(row);
  if (fly) focusVessel(ob);
  if (!S.hl.has(ob.k) || S.hl.size > 1 + (UI.caseHl || []).length) C.setHighlight([...(UI.caseHl || []), ob.k]);
}
function nearestU(ob, p) { if (!p) return 0.5; let best = 1e9, bi = 0; for (let i = 0; i < ob.n; i++) { const d = (ob.P[i * 3] - p.x) ** 2 + (ob.P[i * 3 + 1] - p.y) ** 2 + (ob.P[i * 3 + 2] - p.z) ** 2; if (d < best) { best = d; bi = i; } } return bi / (ob.n - 1); }
function treeOf(ob) { const s = new Set([ob.k]); const walk = o => { for (const c of o.children) if ((ob.dir === 'out') === (c.dir === 'out')) { s.add(c.k); walk(c); } }; walk(ob); return s; }
// the arteries that feed a part of the brain, with their share of it and what flows through them now
function fedBy(p) {
  const n = {}; let all = 0; if (!p.attr) return ''; for (const a of p.attr) { const o = (S.fed || [])[a]; if (o) { n[o.k] = (n[o.k] || 0) + 1; all++; } }
  const L = Object.entries(n).map(([k, c]) => [S.vk[k], c / all]).sort((a, b) => b[1] - a[1]).filter(([, f], i) => i < 4 && f > 0.06); if (!L.length) return '';
  return `<p><b>Fed by:</b> ${L.map(([o, f]) => { const q = C.minFlow(o.k); return `${esc(shortName(o.name))} (about ${Math.max(10, Math.round(f * 10) * 10)}%${q < 0.95 ? `, <b>flow now ${Math.round(q * 100)}%</b>` : ''})`; }).join(', ')}.</p><p class="small">"Brain territories" paints every area in the color of its artery.</p>`;
}
function partCard(p) {
  if (p.mesh && p.c !== 'skin') C.glow(p.mesh);
  const inf = partInfo(p);
  const live = p.c === 'organ' && p.art ? `<p class="small">Arterial supply: ${esc(shortName(S.vk[p.art]?.name || p.art))}. Flow now <b>${Math.round(C.minFlow(p.art) * 100)}%</b>.</p>` : p.c === 'heart' ? '<p class="small">The heart muscle is colored by its coronary supply: dusky = ischemic.</p>' : p.c === 'brain' ? fedBy(p) : '';
  const eb = popup('popI', p.n.replace(/^./, c => c.toUpperCase()));
  eb.innerHTML = `<p class="small">${esc(inf.kind)}</p>${inf.d ? `<p>${esc(inf.d)}</p>` : ''}${inf.c ? `<p><b>Clinical:</b> ${esc(inf.c)}</p>` : ''}${inf.t ? `<div class="tb"><b>Tidbit:</b> ${esc(inf.t)}</div>` : ''}${live}${figure(inf.img)}`;
  const row = h('div', {class:'bar'}); row.appendChild(toolBtn('Best view', null, () => focusPart(p))); eb.appendChild(row);
  focusPart(p);
}
function pulseCard(pl) {
  const g = C.pulseGrade(pl.k, pl.side), f = C.minFlow(pl.vk);
  const G = ['0 (absent)', '1+ (weak, thready)', '2+ (normal)', '3+ (bounding)'][g];
  const eb = popup('popI', `${pl.side === 'R' ? 'Right' : 'Left'} ${pl.n.toLowerCase()} pulse`);
  eb.innerHTML = `<p>Palpation: <b>${G}</b></p><p class="small">${esc(PULSE_HOW[pl.k] || '')}</p>${PULSE_TIP[pl.k] ? `<div class="tb"><b>Tidbit:</b> ${esc(PULSE_TIP[pl.k])}</div>` : ''}`;
  const row = h('div', {class:'bar'}); row.appendChild(toolBtn('🔊 Doppler', null, () => playDoppler(dopplerKind(g, f), S.hr)));
  const ob = S.vk[pl.vk]; if (ob) row.appendChild(toolBtn('About the ' + shortName(ob.name).toLowerCase(), null, () => infoCard(ob, null)));
  eb.appendChild(row);
  document.dispatchEvent(new CustomEvent('pulsecard', {detail:{pl, eb, grade:g}}));   // pulsesite.js adds the local anatomy
}
const PULSE_TIP = {
  carotid:'A palpable carotid pulse means a systolic pressure of roughly 60 mmHg or more; the old "radial 80, femoral 70, carotid 60" rule is unreliable, so use an arterial line when it matters.',
  radial:'Do an Allen test (or ultrasound) before radial arterial lines or radial access, and never cannulate both radials and the ulnar on one side.',
  femoral:'NAVEL from lateral to medial: Nerve, Artery, Vein, Empty space, Lymphatics. The vein is medial to the pulse: aim there for a femoral central line.',
  dp:'Absent in about 8–10% of healthy people, so always check the posterior tibial too before calling a foot pulseless.',
  pt:'The most reliable foot pulse; an absent posterior tibial pulse is a stronger sign of peripheral arterial disease than an absent dorsalis pedis.',
  popliteal:'An easily felt, wide popliteal pulse suggests a popliteal aneurysm: check the other side, as half are bilateral.',
  brachial:'Pulse of choice in infants. In adults it is where the BP cuff listens for the Korotkoff sounds.',
  axillary:'Axillary artery injury follows shoulder dislocation and proximal humerus fractures in older patients: check the radial pulse after reduction.',
  temporal:'A tender, thickened, pulseless temporal artery in someone over 50 with headache and jaw claudication is giant cell arteritis until proven otherwise.',
  facial:'Often palpable even when peripheral pulses are faint, because it is close to the aortic arch.', ulnar:'The dominant supply of the superficial palmar arch: that is why the Allen test checks it before radial lines.',
};
const PULSE_HOW = {
  carotid:'Medial to sternocleidomastoid at the level of the thyroid cartilage. One side at a time; it is the pulse to check in cardiac arrest (no more than 10 seconds).',
  temporal:'Just in front of the tragus of the ear.', facial:'Where the artery crosses the lower border of the mandible in front of masseter.',
  axillary:'High in the axilla against the humerus with the arm abducted.',
  brachial:'Medial to the biceps tendon in the cubital fossa: the pulse for infant CPR and BP measurement.',
  radial:'Lateral side of the wrist, just lateral to the flexor carpi radialis tendon.', ulnar:'Medial side of the wrist, lateral to flexor carpi ulnaris; often hard to feel.',
  femoral:'Mid-inguinal point, halfway between the anterior superior iliac spine and the pubic symphysis.',
  popliteal:'Deep in the popliteal fossa with the knee slightly bent; press with the fingertips of both hands.',
  pt:'Behind the medial malleolus, halfway to the Achilles tendon.', dp:'On the top of the foot lateral to the extensor hallucis longus tendon; congenitally absent in some people.',
};
C.on('pick', hit => {
  if (!hit) return;
  if (hit.pulse) pulseCard(hit.pulse); else if (hit.ves) infoCard(hit.ves, hit.point); else if (hit.part) partCard(hit.part);
});

// ---------------- popups (drag, resize, minimise) ----------------
function popup(id, title) {
  const p = $('#' + id); if (title) p.querySelector('.et').textContent = title;
  if (!p.dataset.moved && !p.classList.contains('on') && innerWidth > 640) {   // first open: over the 3D view's right edge, not the side panel
    const r = stage.getBoundingClientRect(), w = Math.max(260, Math.min(340, r.width * 0.45));
    p.style.width = w + 'px'; p.style.left = (id === 'popX' ? r.left + 10 : Math.max(8, r.right - w - 10)) + 'px'; p.style.right = 'auto'; p.style.top = Math.max(8, r.top + 10) + 'px';
    p.style.maxHeight = Math.max(260, Math.min(r.height - 20, innerHeight - r.top - 20)) + 'px';
  }
  p.classList.add('on'); p.classList.remove('min'); return p.querySelector('.eb');
}
for (const p of $$('.pop')) {
  p.querySelector('.ex').onclick = () => { p.classList.remove('on'); if (p.id === 'popX') stopXsec(); if (p.id === 'popI') C.setHighlight(UI.caseHl || []); document.dispatchEvent(new CustomEvent('popclose', {detail:p.id})); };
  p.querySelector('.emin').onclick = () => p.classList.toggle('min');
  const eh = p.querySelector('.eh'); let d = null;
  eh.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = p.getBoundingClientRect(); d = [e.clientX - r.left, e.clientY - r.top]; eh.setPointerCapture(e.pointerId); });
  eh.addEventListener('pointermove', e => { if (!d) return; p.dataset.moved = 1; p.style.left = clamp(e.clientX - d[0], 0, innerWidth - 60) + 'px'; p.style.top = clamp(e.clientY - d[1], 0, innerHeight - 40) + 'px'; p.style.right = 'auto'; p.style.bottom = 'auto'; });
  eh.addEventListener('pointerup', () => { d = null; });
  const rz = p.querySelector('.rsz'); let r0 = null;
  rz.addEventListener('pointerdown', e => { const r = p.getBoundingClientRect(); r0 = [e.clientX, e.clientY, r.width, r.height]; rz.setPointerCapture(e.pointerId); e.stopPropagation(); });
  rz.addEventListener('pointermove', e => { if (!r0) return; p.dataset.moved = 1; p.style.width = Math.max(240, r0[2] + e.clientX - r0[0]) + 'px'; p.style.maxHeight = 'none'; p.style.height = Math.max(160, r0[3] + e.clientY - r0[1]) + 'px'; });
  rz.addEventListener('pointerup', () => { r0 = null; });
}
function openXsec(k, u, lesion) {
  const eb = popup('popX', 'Cross-section: ' + shortName(S.vk[k].name));
  eb.innerHTML = `<div class="xs"><canvas role="img" aria-label="Slice through ${esc(S.vk[k].name)}, with its layers numbered as in the list below"></canvas></div><p class="small xh"></p><ol class="xl"></ol><p class="small">A slice as under the microscope, seen from below like a CT slice, with the wall enlarged in the circle. Arteries hold pressure with a thick muscle coat; veins have thin walls and valves and hold about 65% of the blood.</p>`;
  requestAnimationFrame(() => drawXsec(eb.querySelector('canvas'), k, u, {lesion, head: eb.querySelector('.xh'), list: eb.querySelector('.xl')}));
}

// ---------------- bedside monitor ----------------
const mon = $('#mon'); let mlast = 0; const trace = {ecg:[], art:[], pleth:[]};
function vitNow() { return UI.vitNow || UI.vit; }
function drawMonitor(dt) {
  const W = mon.clientWidth, H = mon.clientHeight, dpr = Math.min(2, devicePixelRatio);
  if (!W) return;
  if (mon.width !== Math.round(W * dpr) || mon.height !== Math.round(H * dpr)) { mon.width = Math.round(W * dpr); mon.height = Math.round(H * dpr); trace.ecg = []; trace.art = []; trace.pleth = []; }
  const g = mon.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const v = vitNow(); S.hr = v.hr; S.sbp = v.sbp; S.dbp = v.dbp;
  const bx = S.t * S.hr / 60, wide = W > 560, nw = wide ? Math.min(250, W * 0.36) : Math.min(150, W * 0.4), tw = W - nw - 6;
  // waveform samples
  // waveform samples: one per pixel, each at its own phase, so the trace stays smooth even when frames are slow
  const EKG = p => S.arrest ? (Math.random() - 0.5) * 0.15 : p < 0.02 ? -0.1 * p / 0.02 : p < 0.04 ? -0.1 + 1.1 * (p - 0.02) / 0.02 : p < 0.06 ? 1 - 1.25 * (p - 0.04) / 0.02 : p < 0.08 ? -0.25 + 0.25 * (p - 0.06) / 0.02 : p > 0.25 && p < 0.35 ? 0.22 * Math.sin((p - 0.25) / 0.1 * Math.PI) : !S.af && p > 0.85 && p < 0.92 ? 0.08 * Math.sin((p - 0.85) / 0.07 * Math.PI) : 0;
  const FIB = x => S.af && !S.arrest ? 0.03 * Math.sin(x * 29) + 0.025 * Math.sin(x * 41 + 1) : 0;   // atrial fibrillation: no P waves, an uneven baseline
  const ART = p => { if (S.arrest) return 10; const up = Math.exp(-(((p - 0.13) / 0.07) ** 2)), notch = 0.3 * Math.exp(-(((p - 0.36) / 0.06) ** 2)), decay = p > 0.13 ? 0.35 * Math.exp(-(p - 0.13) * 3) : 0; return v.dbp + (v.sbp - v.dbp) * Math.min(1, Math.max(up, decay + notch * 0.9)); };
  const PL = p => S.arrest ? 0 : Math.exp(-(((p - 0.2) / 0.1) ** 2)) + 0.25 * Math.exp(-(((p - 0.45) / 0.08) ** 2));
  const step = Math.max(1, Math.min(400, Math.round(90 * dt))), per = (S.hr || 72) / 60 / 90;
  for (let i = step - 1; i >= 0; i--) { const p = C.beatPh(bx - i * per); trace.ecg.push(EKG(p) + FIB(bx - i * per)); trace.art.push(ART(p)); trace.pleth.push(PL(p)); }
  const maxN = Math.floor(tw); for (const k in trace) if (trace[k].length > maxN) trace[k].splice(0, trace[k].length - maxN);
  g.fillStyle = '#05080a'; g.fillRect(0, 0, W, H);
  const rows = 3, rh = H / rows;
  const line = (arr, row, col, f) => { g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); arr.forEach((x, i) => { const y = row * rh + rh * (1 - f(x)); i ? g.lineTo(i, y) : g.moveTo(i, y); }); g.stroke(); };
  line(trace.ecg, 0, '#3ef07a', x => 0.35 + x * 0.5);
  line(trace.art, 1, '#ff5a4a', x => clamp((x - 20) / 200, 0, 1) * 0.92 + 0.04);
  line(trace.pleth, 2, '#4fd8ff', x => 0.12 + x * 0.65);
  g.font = '11px system-ui'; [['II', '#3ef07a'], ['ART', '#ff5a4a'], ['SpO₂', '#4fd8ff']].forEach(([n, c], i) => { g.fillStyle = 'rgba(5,8,10,.82)'; g.fillRect(0, i * rh + 1, g.measureText(n).width + 8, 15); g.fillStyle = c; g.fillText(n, 4, i * rh + 12); });   // the name stays readable over its wave
  // numbers
  const x0 = tw + 6; g.fillStyle = '#0b1116'; g.fillRect(x0, 0, nw, H);
  const map = Math.round(v.dbp + (v.sbp - v.dbp) / 3);
  const big = Math.max(16, Math.min(30, H / 5.2)), sm = Math.max(10, big * 0.42);
  const cell = (x, y, lab, val, col, bad) => { g.fillStyle = '#8aa'; g.font = `${sm}px system-ui`; g.fillText(lab, x, y + sm); g.fillStyle = bad ? '#ff6a5a' : col; g.font = `700 ${big}px system-ui`; g.fillText(val, x, y + sm + big); };
  if (wide) {
    const cw = nw / 2;
    cell(x0 + 6, 2, 'HR', S.arrest ? '---' : Math.round(v.hr), '#3ef07a', v.hr > 120 || v.hr < 50);
    cell(x0 + cw, 2, 'SpO₂', Math.round(v.spo2), '#4fd8ff', v.spo2 < 90);
    cell(x0 + 6, rh, 'ABP', S.arrest ? '--/--' : `${Math.round(v.sbp)}/${Math.round(v.dbp)}`, '#ff5a4a', v.sbp < 90 || v.sbp > 180);
    cell(x0 + cw, rh, 'MAP', S.arrest ? '--' : map, '#ff8a7a', map < 65);
    g.font = `${sm * 1.1}px system-ui`; g.fillStyle = '#cfd8e1';
    g.fillText(`RR ${Math.round(v.rr)}  T ${(v.t * 1.8 + 32).toFixed(1)}°F  CVP ${Math.round(v.cvp)}`, x0 + 6, 2 * rh + sm * 1.6);
    g.fillStyle = v.lac > 2 ? '#ffb45a' : '#cfd8e1'; g.fillText(`Lactate ${v.lac.toFixed(1)}`, x0 + 6, 2 * rh + sm * 3.2);
    g.fillStyle = v.uop < 30 ? '#ffb45a' : '#cfd8e1'; g.fillText(`Urine ${Math.round(v.uop)} mL/h`, x0 + nw / 2, 2 * rh + sm * 3.2);
  } else {
    cell(x0 + 4, 0, 'HR', S.arrest ? '---' : Math.round(v.hr), '#3ef07a', v.hr > 120 || v.hr < 50);
    cell(x0 + 4, rh, 'ABP', S.arrest ? '--' : `${Math.round(v.sbp)}/${Math.round(v.dbp)}`, '#ff5a4a', v.sbp < 90 || v.sbp > 180);
    cell(x0 + 4, 2 * rh, 'SpO₂', Math.round(v.spo2), '#4fd8ff', v.spo2 < 90);
  }
  // alarm
  const al = $('#alarm'); let msg = '', lvl = '';
  if (S.arrest) { msg = 'NO PULSE'; lvl = 'hi'; } else if (map < 60 || v.spo2 < 85) { msg = map < 60 ? 'MAP LOW ' + map : 'SpO₂ LOW'; lvl = 'hi'; } else if (v.hr > 125 || v.sbp > 200 || v.lac > 4) { msg = v.sbp > 200 ? 'BP HIGH' : v.hr > 125 ? 'TACHYCARDIA' : 'LACTATE HIGH'; lvl = 'med'; }
  const ac = msg ? 'on ' + lvl : ''; if (al.className !== ac) al.className = ac; if (al.textContent !== msg) al.textContent = msg;
}

// ---------------- cases ----------------
function setVitals(v) { UI.vit = {...UI.vit, ...v}; UI.vitNow = null; }
let varicesOn = false;

window.__simCases = () => CASES.map(c => [c.id, (c.n || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
export function loadCase(id, opts = {}) {
  setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0);
  const c = id ? caseById(id) : null; UI.caseId = c ? c.id : null; UI.case = c;
  C.clearDevices(); varicesOn = false;
  S.global = c?.glob ? {...c.glob} : {}; S.af = c?.rh === 'af';
  S.shock = {mottle:0, pale:0, flush:0, cyan:0, ...(c?.shock || {})};
  // surgical wounds (built cases): drawn on the skin, which is then shown solid; the skin round them can be red or bruised
  const wi = setWounds(c?.wounds); UI.wounds = wi; S.woundOn = wi.length > 0;
  let sk = c?.skin;
  if (wi.length) { const w0 = wi.find(x => x.w.red || x.w.bruise) || wi[0]; sk = {...(sk || {})}; if (w0.w.red) sk.red = [...w0.mid, w0.w.red]; if (w0.w.bruise) sk.bruise = [...w0.mid, w0.w.bruise]; if (w0.w.swell) sk.lump = [...w0.mid, w0.w.swell[0], w0.w.swell[1]];
    // frame every wound; when they are far apart (groin and knee) frame the one the case is about
    const far = wi.length > 1 && Math.abs(wi[0].mid[1] - wi[1].mid[1]) > 18, fr = far ? [w0] : wi;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const x of fr) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], x.lo[i]); hi[i] = Math.max(hi[i], x.hi[i]); }
    const pad = Math.max(2.2, (hi[1] - lo[1]) * 0.12), n = fr[0].n; VIEWS._w = {n:'The wound', b:[[lo[0] - pad, lo[1] - pad, lo[2] - pad], [hi[0] + pad, hi[1] + pad, hi[2] + pad]], d:c.wdir || [n[0] * 0.9, 0.12, n[2] * 0.9 + 0.35]}; }
  S.skinFx = buildSkinFx(sk);
  if (wi.length) { if (S.iso) unfocus(true); C.setSee(0); syncSkin(); }
  else if (c && (c.skin || Object.values(c.shock || {}).some(x => x)) && S.see === 2) { C.setSee(1); syncSkin(); }   // show mottling, swelling and bruising
  const cf = c?.cor || [1, 1, 1]; for (let i = 0; i < 3; i++) C.CORF[i] = cf[i];
  const lf = c?.lobe || [1, 1, 1, 1, 1, 1]; for (let i = 0; i < 6; i++) C.LOBEF[i] = lf[i];
  C.setLesions(c?.les || []); C.setSkinFindings(c?.sk);
  for (const d of c?.dev || []) C.addDevice(d, DEV[d]);
  for (const [k, sp] of Object.entries(c?.devx || {})) C.addDevice(k, sp);   // a built case's own repair (patch, bypass, graft)
  if (c?.emb) C.addEmboli(c.emb);
  if (c?.air) C.addDevice('air', {items:[{bubbles:airBubbles()}]});
  if (c?.varices) addVarices();
  if (wi.length) C.applyLayers();
  S.arrest = false;
  setVitals(c ? c.v : {hr:76, sbp:122, dbp:74, spo2:98, rr:15, t:36.9, cvp:7, lac:1.1, uop:60});
  UI.caseHl = c?.hl || []; C.setHighlight(wi.length ? [] : UI.caseHl);   // a wound is looked at on solid skin: nothing lit through it
  $('#chip').textContent = c ? c.n : ''; document.body.classList.toggle('case', !!c);
  if (S.iso) unfocus(true);
  const os = c && c.onSkin && !wi.length && (c.skv || Object.values(c.skin || {}).find(Array.isArray));      // the finding is on the skin: look at the skin there
  S.onSkin = !!os;
  if (os) { C.setSee(0); syncSkin(); const [hx, hy, hz] = os.length === 6 ? os.slice(3) : [6, 8, 6]; VIEWS._w = {n:'The skin', b:[[os[0] - hx, os[1] - hy, os[2] - hz], [os[0] + hx, os[1] + hy, os[2] + hz]], d:c.look || [-0.15, 0.1, 1]}; }
  if (!opts.keepView) goView(wi.length || os ? '_w' : c?.view || 'body');
  if (c && !opts.keepView && !opts.noFocus && !wi.length && !os) UI.focusProblem(); else focusBar();
  keyBox(); gradePulses(); renderCase(); renderPulses();
  if (c && !opts.quiet) look(c);
  else $('#look').classList.remove('on');
  document.dispatchEvent(new CustomEvent('case', {detail:c}));
}
UI.loadCase = loadCase;
// built cases (../casebuild.js + buildkit.js): one home-made case at a time lives in CASES and opens like any other
window.__simBuild = {wounds: () => (UI.wounds || []).map(w => ({len: w.len, staples: w.staples, gap: w.w.gap || null, tag: w.w.tag || ''})), put(c) { for (let i = CASES.length - 1; i >= 0; i--) if (CASES[i].built) CASES.splice(i, 1); CASES.push(c); }, load(id) { selTab('cases'); loadCase(id); const el = $('#caseBody'); if (el) el.scrollIntoView({block:'start'}); },
  cur:() => UI.caseId, list() { selTab('cases'); }, ready:() => !!S.skin && S.ves.length > 0};
function buildSkinFx(sk) {
  if (!sk) return {};
  const fx = {...sk};
  let reg = null;
  if (sk.swell) {
    const pos = S.skin.geo.attributes.position.array;
    const R = {legR:[[-16, 0], [0, 45]], legL:[[0, 0], [16, 45]], armR:[[-33, 82], [-18, 112]], armL:[[18, 82], [33, 112]], wholeLegL:[[0.6, 1], [19, 84]], wholeArmL:[[15.5, 64], [34, 130]]}[sk.swell], whole = /^whole/.test(sk.swell), e01 = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    if (R && whole) reg = i => { const x = pos[i * 3], y = pos[i * 3 + 1]; if (x < R[0][0] || x > R[1][0] || y < R[0][1] || y > R[1][1]) return 0; return (sk.amt || 0.9) * (0.25 + 0.75 * e01((y - R[0][1] - (sk.swell === 'wholeArmL' ? 12 : 3)) / 9)) * e01((y - R[0][1]) / 4) * e01((R[1][1] - y) / 12) * e01((x - R[0][0]) / 2.5); };      // a whole limb: tight from the ankle or wrist up to its root
    else if (R) reg = i => { const x = pos[i * 3], y = pos[i * 3 + 1]; if (x < R[0][0] || x > R[1][0] || y < R[0][1] || y > R[1][1]) return 0; const cy = (R[0][1] + R[1][1]) / 2, hy = (R[1][1] - R[0][1]) / 2; return 0.45 * Math.max(0, 1 - ((y - cy) / hy) ** 2); };
  }
  // a lump under a wound (a collection of blood or fluid): [x, y, z, radius, height]
  const L = sk.lump, pos2 = S.skin.geo.attributes.position.array;
  const lump = L ? i => { const d = Math.hypot(pos2[i * 3] - L[0], pos2[i * 3 + 1] - L[1], pos2[i * 3 + 2] - L[2]); return d < L[3] ? L[4] * (0.5 + 0.5 * Math.cos(Math.PI * d / L[3])) : 0; } : null;
  if (reg || lump) fx.swell = i => (reg ? reg(i) : 0) + (lump ? lump(i) : 0); else delete fx.swell;
  return fx;
}
// air that was sucked in through the line: single bubbles in the big vein, more and more of them in the right atrium, froth in the outflow tract of the right ventricle
function airBubbles() {
  const way = [[...C.vPoint('ij_R', 0.7).toArray(), 0.25, 5], [...C.vPoint('svc', 0.3).toArray(), 0.5, 9], [-1.7, 124.2, 12.0, 0.9, 26], [-0.4, 122.6, 14.2, 0.9, 26], [1.2, 122.4, 15.6, 0.9, 40], [1.7, 125.0, 15.2, 0.8, 70], [1.9, 127.6, 13.8, 0.6, 34]], o = []; let q = 71; const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  way.forEach((w, i) => { const nx = way[Math.min(way.length - 1, i + 1)]; for (let k = 0; k < w[4]; k++) { const t = rnd(), a = rnd() * 6.2832, y = rnd() * 2 - 1, z = Math.sqrt(1 - y * y), d = w[3] * Math.cbrt(rnd()), r = (0.05 + 0.24 * rnd() ** 2.6) * (w[3] > 0.55 ? 1 : 0.8); o.push([w[0] + (nx[0] - w[0]) * t * 0.7 + Math.cos(a) * z * d, w[1] + (nx[1] - w[1]) * t * 0.7 + y * d, w[2] + (nx[2] - w[2]) * t * 0.7 + Math.sin(a) * z * d, r]); } });
  return o;
}
function addVarices() {
  // four winding, knotty columns of swollen veins under the lining of the lower esophagus. The left gastric (coronary) vein feeds them: it runs up along the lesser curve of the stomach beside its artery
  const E = S.organs.find(p => p.n === 'Esophagus')?.geo.attributes.position, items = []; if (!E) return;
  const mid = y => { let x = 0, z = 0, w = 0, r = 0; for (let i = 0; i < E.count; i++) { const k = Math.exp(-(((E.getY(i) - y) / 0.35) ** 2)); if (k < 0.02) continue; x += E.getX(i) * k; z += E.getZ(i) * k; w += k; } x /= w; z /= w; for (let i = 0; i < E.count; i++) { const k = Math.exp(-(((E.getY(i) - y) / 0.35) ** 2)); if (k > 0.02) r += Math.hypot(E.getX(i) - x, E.getZ(i) - z) * k; } return [x, y, z, r / w]; };
  const M = []; for (let i = 0; i <= 40; i++) M.push(mid(117.0 + i * 0.17)); const low = M[0], vein = [0.25, 0.45, 0.65, 0.85, 1].map((u, i) => { const p = C.vPoint('lga', u); return [p.x + 0.22, p.y + 0.05, p.z + 0.2, 0.15 + 0.03 * Math.sin(i * 2.1)]; });
  vein.unshift([...C.vPoint('portal', 0.3).toArray(), 0.16]); items.push({varix:[...vein, [low[0] - 0.3, low[1] - 1.0, low[2] + 0.4, 0.19], [low[0] - 0.1, low[1] - 0.4, low[2] + low[3] * 0.8, 0.2]]});
  for (let j = 0; j < 4; j++) {
    const pts = [], n = 34 - j * 3; for (let i = 0; i <= n; i++) { const m = M[i], a = j / 4 * 6.2832 + 0.9 + 0.34 * Math.sin(i * 0.62 + j * 2.3) + 0.16 * Math.sin(i * 1.31 + j), e = i / n, r = (0.20 + 0.055 * Math.sin(i * 0.93 + j * 1.7) + 0.03 * Math.sin(i * 1.9 + j)) * (1 - 0.72 * e ** 3); pts.push([m[0] + Math.cos(a) * m[3] * 0.84, m[1], m[2] + Math.sin(a) * m[3] * 0.84, r]); }
    pts.unshift([low[0] + Math.cos(j * 1.6 + 1) * low[3] * 0.7, low[1] - 0.45, low[2] + Math.sin(j * 1.6 + 1) * low[3] * 0.7, 0.18]); items.push({varix:pts});
  }
  C.addDevice('varices', {items}); varicesOn = true;
}
function look(c) { $('#look .lt').innerHTML = `<b>${esc(c.n)}:</b> ${esc(c.sum)} <span class="small">Tap a vessel for details; open the Pulses tab to examine.</span> <button class="btn sm" id="lookstep">🎬 Step by step</button>`; $('#look').classList.add('on'); $('#lookstep').onclick = () => { $('#look').classList.remove('on'); window.VSteps?.open(c); }; }
$('#look .x').onclick = () => $('#look').classList.remove('on');

function renderCases() {
  const p = $('#p-cases'); p.innerHTML = '<h2>Cases</h2><p class="small">Each case changes the vessels, the flow, the skin, the pulses and the monitor. Pick one, then examine it in the Pulses tab or manage it in 🎯 Treat.</p><div id="caseBody"></div><div id="caseList"></div>';
  const L = $('#caseList');
  for (const g of GROUPS) {
    const d = h('details', {class:'grp'}); d.appendChild(h('summary', {}, `${esc(g)} <span class="small">(${CASES.filter(c => c.g === g).length})</span>`));
    const list = h('div', {class:'list'});
    for (const c of CASES.filter(c => c.g === g)) { const b = h('button', {class:'btn', 'data-c':c.id}, `${esc(c.n)}<small>${esc(c.sum)}</small>`); b.onclick = () => { loadCase(c.id); $('#caseBody').scrollIntoView({block:'start', behavior:'smooth'}); }; list.appendChild(b); }
    d.appendChild(list); L.appendChild(d);
  }
  renderCase();
}
function renderCase() {
  const el = $('#caseBody'); if (!el) return; const c = UI.case;
  $$('#caseList .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === UI.caseId));
  if (!c) { el.innerHTML = '<div class="note">Normal circulation. Pick a case below.</div>'; return; }
  const v = c.v, map = Math.round(v.dbp + (v.sbp - v.dbp) / 3);
  const kv = (lab, val, bad) => `<div class="${bad ? 'bad' : ''}"><span>${lab}</span><b>${val}</b></div>`;
  el.innerHTML = `<h2>${esc(c.n)}</h2><button class="btn sm stepgo" id="stepgo" title="Walk through this case one step at a time, with an animation for each step">🎬 Step by step</button>${c.tx ? `<button class="btn sm jumptx" id="jumptx" style="margin:0 0 8px;padding:.3em .75em;font-size:.85em" title="Skip the reading and go straight to treating this patient">🎯 Jump to treat</button>` : ''}<p>${esc(c.story)}</p>${IMG[c.id] ? `<div class="cimg">${figure(IMG[c.id]).replace('<figure>', '<figure style="margin:8px 0">')}</div>` : ''}
    <div class="kv">${kv('HR', v.hr, v.hr > 110 || v.hr < 50)}${kv('BP', v.sbp + '/' + v.dbp, v.sbp < 90 || v.sbp > 180)}${kv('MAP', map, map < 65)}${kv('SpO₂', v.spo2 + '%', v.spo2 < 92)}${kv('RR', v.rr, v.rr > 24)}${kv('Lactate', v.lac, v.lac > 2)}${kv('Urine', v.uop + ' mL/h', v.uop < 30)}${kv('CVP', v.cvp, v.cvp > 14 || v.cvp < 3)}</div>
    <h3>Findings</h3><ul>${c.find.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Tests</h3><ul>${c.dx.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Management</h3><ul>${c.mgmt.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div>`;
  const sg = $('#stepgo'); if (sg) sg.onclick = () => window.VSteps?.open(c);
  const jb = $('#jumptx'); if (jb) jb.onclick = () => { selTab('chal'); document.dispatchEvent(new CustomEvent('treatgo', {detail:c.id})); };
  const row = h('div', {class:'bar'});
  row.appendChild(toolBtn('🎯 Isolate the problem', null, () => { C.setHighlight(c.hl); if (!UI.focusProblem()) goView(c.view); }));
  row.appendChild(toolBtn('👁 Whole body', null, () => { unfocus(true); goView(c.view); C.setHighlight(c.hl); }));
  row.appendChild(toolBtn('🔍 Cross-section of the lesion', null, () => { const l = (c.les || []).find(l => l.t !== 'bleed' && l.t !== 'rev'); if (l) openXsec(l.v, l.u, true); }));
  row.appendChild(toolBtn('✋ Examine pulses', null, () => selTab('pulse')));
  row.appendChild(toolBtn('🎯 Treat this patient', null, () => { selTab('chal'); document.dispatchEvent(new CustomEvent(c.tx ? 'treatgo' : 'treatcase', {detail:c.id})); }));
  el.appendChild(row);
}

// ---------------- pulses tab ----------------
function gradePulses() { for (const r of S.pulseMarks) r.userData.grade = C.pulseGrade(r.userData.pulse.k, r.userData.pulse.side); }
C.on('state', () => { gradePulses(); renderPulses(); });
function ankleP(side) {   // Doppler systolic pressure at the ankle from the flow reaching it
  const f = Math.max(C.minFlow('dpa_' + side), C.minFlow('pta_' + side));
  const calc = UI.caseId === 'cli' ? 1.25 : 1;
  return Math.round(S.sbp * (0.12 + 0.98 * f) * calc);
}
function armP(side) { return Math.round(S.sbp * (0.3 + 0.7 * Math.min(1, C.minFlow('brach_' + side) * 1.05))); }
function renderPulses() {
  const p = $('#p-pulse'); if (!p) return;
  const G = ['0', '1+', '2+', '3+'], T = ['absent', 'weak', 'normal', 'bounding'];
  const rows = C.PULSES.map(pl => `<tr><td>${pl.n}</td>${['R', 'L'].map(s => { const g = C.pulseGrade(pl.k, s); return `<td><span class="pg g${g}" data-k="${pl.k}" data-s="${s}" title="${T[g]}">${G[g]}</span></td>`; }).join('')}</tr>`).join('');
  const aR = armP('R'), aL = armP('L'), arm = Math.max(aR, aL), ab = s => (ankleP(s) / arm);
  const abiTxt = x => x > 1.3 ? 'non-compressible (calcified)' : x >= 0.9 ? 'normal' : x >= 0.7 ? 'mild PAD' : x >= 0.4 ? 'moderate PAD' : 'severe / critical ischemia';
  const cap = S.shock.pale > 0.4 || S.shock.mottle > 0.4 || (S.global?.perf ?? 1) < 0.7 ? '4–5 s (slow)' : S.shock.flush > 0.5 ? '< 2 s (flash)' : '< 2 s';
  p.innerHTML = `<h2>Pulses and perfusion</h2><p class="small">Tap a grade to put your fingers there (and hear the hand-held Doppler). Grades: 0 absent, 1+ weak, 2+ normal, 3+ bounding.</p>
    <table class="pgrid"><tr><th>Pulse</th><th>Right</th><th>Left</th></tr>${rows}</table>
    <h3>Measurements</h3>
    <table class="hd"><tr><td>Arm BP right / left</td><td><b>${aR} / ${aL}</b> mmHg ${Math.abs(aR - aL) > 15 ? '<span class="hi">difference over 15</span>' : ''}</td></tr>
    <tr><td>ABI right</td><td><b>${ab('R').toFixed(2)}</b> ${abiTxt(ab('R'))}</td></tr><tr><td>ABI left</td><td><b>${ab('L').toFixed(2)}</b> ${abiTxt(ab('L'))}</td></tr>
    <tr><td>Capillary refill</td><td>${cap}</td></tr></table>
    <h3>Modified Allen test</h3><p class="small">Before a radial arterial line: compress both arteries at the wrist while the hand is clenched, then release the ulnar artery. Color should return within 5–7 seconds.</p>
    <div class="bar"><button class="btn" id="allen1">Compress both (right hand)</button><button class="btn" id="allen2">Release ulnar</button><button class="btn" id="allen3">Release both</button></div><div class="note" id="allenRes"></div>
    <h3>Doppler sounds</h3><div class="bar">${[['tri', 'Triphasic (normal)'], ['bi', 'Biphasic'], ['mono', 'Monophasic (diseased)'], ['none', 'No signal'], ['venous', 'Venous (phasic)']].map(([k, t]) => `<button class="btn sm" data-dop="${k}">🔊 ${t}</button>`).join('')}</div>`;
  for (const el of p.querySelectorAll('.pg')) el.onclick = () => {
    const pl = C.PULSES.find(x => x.k === el.dataset.k); const s = el.dataset.s; if (!S.showPulses) { C.showPulses(true); gradePulses(); }
    const ring = S.pulseMarks.find(r => r.userData.pulse.k === pl.k && r.userData.pulse.side === s); if (ring) { const q = ring.position; C.flyTo(q.toArray(), q.clone().add(new THREE.Vector3(s === 'R' ? -14 : 14, 4, 34)).toArray()); }
    pulseCard({...pl, side:s, vk:pl.v + '_' + s});
  };
  for (const b of p.querySelectorAll('[data-dop]')) b.onclick = () => playDoppler(b.dataset.dop, S.hr);
  $('#allen1').onclick = () => allen(1); $('#allen2').onclick = () => allen(2); $('#allen3').onclick = () => allen(0);
}
let allenBase = null;
function allen(stage_) {
  if (!allenBase) allenBase = S.les.slice();
  const base = allenBase.filter(l => !l.allen);
  const comp = [{t:'occl', v:'rad_R', u:0.95, len:1, sev:1, coll:0, allen:1}, {t:'occl', v:'uln_R', u:0.95, len:1, sev:1, coll:0, allen:1}];
  goView('handR');
  if (stage_ === 1) { S.les = [...base, ...comp]; C.recompute(); $('#allenRes').textContent = 'Hand blanched: both arteries compressed.'; }
  else if (stage_ === 2) {
    S.les = [...base, comp[0]]; C.recompute();
    const ok = C.minFlow('spa_arch_R') > 0.5 && C.minFlow('uln_R') > 0.5;
    $('#allenRes').className = 'note ' + (ok ? 'ok' : 'bad');
    $('#allenRes').textContent = ok ? 'Color returns in about 3 seconds: ulnar collateral flow is adequate.' : 'The hand stays pale over 7 seconds: poor ulnar collateral flow. Do not cannulate this radial artery.';
  } else { S.les = base; allenBase = null; C.recompute(); $('#allenRes').textContent = ''; $('#allenRes').className = 'note'; }
}

// ---------------- lines tab ----------------
function renderLines() {
  const p = $('#p-lines'); p.innerHTML = '<h2>Lines and devices</h2><p class="small">Place each line to see its route through the veins or arteries and where the tip should sit. Tap again to remove it.</p>';
  for (const g of DEV_GROUPS) {
    const d = h('details', {class:'grp'}); if (g === 'Central venous access') d.open = true; d.appendChild(h('summary', {}, esc(g)));
    for (const [id, dv] of Object.entries(DEV).filter(([, x]) => x.g === g)) {
      const box = h('div', {class:'dev'});
      box.innerHTML = `<h4><span>${esc(dv.n)}</span></h4><p><b>Insertion:</b> ${esc(dv.ins)}</p>${dv.tip ? `<p><b>Tip:</b> ${esc(dv.tip)}</p>` : ''}<p><b>Complications:</b> ${esc(dv.cx)}</p><p><b>Care:</b> ${esc(dv.care)}</p>`;
      const b = h('button', {class:'btn sm', 'aria-pressed':String(!!S.dev[id])}, S.dev[id] ? 'Remove' : 'Place');
      b.onclick = () => { if (S.dev[id]) { devExit(id); C.removeDevice(id); } else { C.addDevice(id, dv); devBest(id); } b.setAttribute('aria-pressed', String(!!S.dev[id])); b.textContent = S.dev[id] ? 'Remove' : 'Place'; };
      const bv = h('button', {class:'btn sm', title:'Best view: the line with the vessels it runs through, labeled'}, '🎯 Best view');
      bv.onclick = () => { devBest(id); b.setAttribute('aria-pressed', 'true'); b.textContent = 'Remove'; };
      box.dataset.dev = id; box.querySelector('h4').append(bv, b); d.appendChild(box);
    }
    p.appendChild(d);
  }
}
function flyDev(dv) {
  const it = dv.items[0]; let p;
  if (it.route) p = C.vPoint(it.route.at(-1)[0], it.route.at(-1)[2]); else if (it.graft || it.stent) p = C.vPoint(...(it.graft || it.stent).slice(0, 2)); else if (it.filter) p = C.vPoint(...it.filter); else if (it.cuff) p = new THREE.Vector3(...it.cuff); else if (it.sphere) p = new THREE.Vector3(...it.sphere); else if (it.link) p = C.vPoint(...it.link[0]);
  if (!p) return; if (S.see === 0) C.setSee(1);
  C.flyTo(p.toArray(), p.clone().add(new THREE.Vector3(10, 6, 52)).toArray());
}

// ---------------- explore tab ----------------
function renderExplore() {
  const p = $('#p-exp');
  p.innerHTML = `<h2>Explore the circulation</h2><p class="small">Drag to turn, pinch or scroll to zoom. Tap any vessel, organ or pulse point. The pressure wave travels out along the arteries with each heartbeat; red cells flow through every named vessel.</p>
    <input type="search" id="vsearch" placeholder="Find a vessel (e.g. radial, saphenous, MCA)" aria-label="Find a vessel"><div class="list" id="vres"></div>
    <h3>Layers</h3><div id="layers"></div>
    <h3>Heart rate and pulse wave</h3>
    <div class="rowr"><span>Heart rate</span><input type="range" id="hr" min="30" max="180" value="${Math.round(UI.vit.hr)}"><b id="hrv">${Math.round(UI.vit.hr)}</b></div>
    <div class="rowr"><span>Wave speed</span><input type="range" id="pwv" min="60" max="600" value="${S.pwv}"><b id="pwvv">${S.pwv}</b></div>
    <p class="small">The real pulse wave velocity is 5–10 m/s (faster in stiff, old or hypertensive arteries); it is slowed down here so you can watch it travel from the aortic valve to the feet.</p>
    <div class="legend"><span><i style="background:#9e0907"></i>Artery (oxygenated)</span><span><i style="background:#2b1238"></i>Vein</span><span><i style="background:#61294a"></i>Portal vein</span><span><i style="background:#5c3370"></i>Pulmonary artery (deoxygenated)</span></div>
    <h3>Vessels by region</h3><div id="vtree"></div>`;
  const lay = $('#layers');
  for (const l of C.LAYERS) { const lab = h('label', {class:'chk'}); const cb = h('input', {type:'checkbox', id:'layer-' + l.id}); cb.checked = l.id === 'skin' ? S.see !== 2 : S.layer[l.id]; cb.onchange = () => { if (l.id === 'skin') { C.setLayer('skin', true); C.setSee(cb.checked ? 1 : 2); syncSkin(); } else C.setLayer(l.id, cb.checked); }; lab.append(cb, document.createTextNode(l.name)); lay.appendChild(lab); }
  $('#hr').oninput = e => { setVitals({hr:+e.target.value}); $('#hrv').textContent = e.target.value; };
  $('#pwv').oninput = e => { S.pwv = +e.target.value; $('#pwvv').textContent = e.target.value; };
  const res = $('#vres');
  $('#vsearch').oninput = e => {
    const q = e.target.value.trim().toLowerCase(); res.innerHTML = ''; if (q.length < 2) return;
    for (const ob of SMARTFIND.rank(q, S.ves, o => infoFor(o.k)?.d || '', o => o.name).slice(0, 12)) res.appendChild(vesselBtn(ob));
  };
  const tree = $('#vtree'); const groups = {};
  for (const ob of S.ves) { const g = (infoFor(ob.k) || {}).g || 'Other'; (groups[g] ||= []).push(ob); }
  for (const [g, list] of Object.entries(groups)) {
    const d = h('details', {class:'grp'}); d.appendChild(h('summary', {}, `${esc(g)} <span class="small">(${list.length})</span>`));
    const l = h('div', {class:'list'}); for (const ob of list) l.appendChild(vesselBtn(ob)); d.appendChild(l); tree.appendChild(d);
  }
}
function vesselBtn(ob) {
  const b = h('button', {class:'btn sm'}, esc(ob.name));
  b.onclick = () => {
    C.setHighlight([ob.k]); const i = Math.floor(ob.n / 2); const p = new THREE.Vector3(ob.P[i * 3], ob.P[i * 3 + 1], ob.P[i * 3 + 2]);
    infoCard(ob, p); if (innerWidth < 960) stage.scrollIntoView({behavior:'smooth'});
  };
  return b;
}

// ---------------- about ----------------
function renderAbout() {
  $('#p-about').innerHTML = `<h2>About</h2>
  <p>A teaching model of the whole circulation for exam review and clinical study. It is not a medical device and must not guide real patient care.</p>
  <h3>What is real and what is drawn</h3>
  <p>The aorta and its branches to the iliac arteries, the venae cavae, brachiocephalic, jugular, subclavian, renal and iliac veins, the splenic and superior mesenteric veins, the pulmonary arteries and veins, the coronary vessels, heart, lungs, abdominal organs, brain, skin and skeleton are real 3D meshes from <b>BodyParts3D</b> (© The Database Center for Life Science, CC BY-SA 2.1 Japan), decimated and packed for the web.</p>
  <p>The limb, hand, foot, neck, face and brain vessels, dural sinuses, portal and hepatic veins are drawn as tubes along bone landmarks (shared with the musculoskeletal simulator) and snapped to the skin or brain surface. The second set of branches (intercostal, lumbar, spinal, visceral, pelvic, hip, knee, shoulder, forearm, face and skull vessels, the azygos system, portal tributaries, dural sinuses and bridging veins) is drawn the same way. Their routes and sizes are approximate. Flow, pressure, pulses, perfusion colors, disease changes and devices are modeled for teaching.</p>
  <h3>Images</h3><p>Clinical images are figures from open-access articles in PubMed Central found through NLM Open-i, used under their Creative Commons licenses; the authors, journal and license are shown under each image with a link to the article.</p>
  <h3>How to use it</h3><ul><li><b>Explore</b>: find any vessel, see what it supplies and why it matters.</li><li><b>Cases</b>: ${CASES.length} vascular emergencies and clinic problems. Each opens in focus mode, showing only the affected vessels; 👁 Whole body brings everything back.</li><li><b>Close-ups</b>: ${Object.keys(REGIONS).length} regional views (Circle of Willis, carotid, arch, gut, portal, kidneys, pelvis, groin, shoulder, elbow, sinuses, spinal cord, calf, face, ear, hip, knee, ankle, wrist).</li><li><b>Body map</b>: the small skeleton bottom right; drag it or tap ▲ ▼ to travel up and down the body.</li><li><b>Pulses</b>: palpate, Doppler, ABI, Allen test.</li><li><b>Lines</b>: central lines, arterial lines, ECMO, IABP, filters and grafts.</li><li><b>🎯 Treat</b>: manage a case at Easy, Medium or Extreme level.</li><li><b>Questions</b>: exam-style questions with rationales.</li></ul>`;
}

// ---------------- tabs, full view, drawer ----------------
function selTab(id) { $$('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.p === id)); $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + id)); if (document.body.classList.contains('full')) document.body.classList.add('drawer'); }
UI.selTab = selTab;
$$('.tab').forEach(t => t.onclick = () => selTab(t.dataset.p));
$('#bbig').onclick = () => { const on = document.body.classList.toggle('full'); $('#bbig').setAttribute('aria-pressed', on); document.body.classList.remove('drawer'); };
$('#bmenu').onclick = () => document.body.classList.add('drawer');
$('.dx').onclick = () => document.body.classList.remove('drawer');

// ---------------- frame hook ----------------
C.on('frame', dt => { drawMonitor(dt); updLabels(); });      // (the monitor first: setting a font after the names were written makes the browser work out all styles again)

function boot() {
  buildTools(); buildNav(); buildGrip(); renderExplore(); renderCases(); renderPulses(); renderLines(); renderAbout();
  initDevBest({card:() => $('#popI')?.classList.contains('on') ? $('#popI') : null, sync:() => renderLines(), details:id => { selTab?.('lines'); setTimeout(() => document.querySelector(`#p-lines [data-dev="${id}"]`)?.scrollIntoView({block:'center', behavior:'smooth'}), 80); }});
  initTreat(UI); initQuiz($('#p-quiz'));
  import('./bodymap.js?v=1032').catch(e => console.warn('bodymap', e));
  const q = new URLSearchParams(location.search);
  if (q.get('case')) loadCase(q.get('case')); else goView(q.get('view') || 'body');
  if (q.get('view') && q.get('case')) goView(q.get('view'));
  if (q.get('tab')) selTab(q.get('tab'));
  if (q.get('see')) { C.setSee(+q.get('see')); syncSkin(); }
  window.ready = 1;
}
