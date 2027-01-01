// Page wiring for the digestive simulator: views, tools, info cards (movable, resizable), Explore, Cases, Treat, Exam
// (review and questions) and Images tabs, the bedside monitor, and how each case and treatment changes the 3D model.
import {names} from '../names.js?v=2';
import * as C from './core.js?v=978';
window.__simC = C;   // shared bodyctl.js (travel bar, skin double-tap, vitals size) reads the camera through this
import {INFO} from './parts.js?v=1036';
import {CASES, GROUPS, caseById} from './cases.js?v=1036';
import {TX, DEV} from './tx.js?v=1036';
import {IMG} from './images.js?v=978';
import {initDevBest} from './devbest.js?v=978';
import {initTreat} from './treat.js?v=1036';
import {initQuiz} from './quiz.js?v=1036';
import {DEPTH} from './casedepth.js?v=1036';
import {wallPanel, SEG_OF} from './wall.js?v=978';
import {initTimeline} from './timeline.js?v=1036';
// words the shared case search (casefind.js) also matches: summary, story, findings, diagnosis
const _cfT = v => typeof v === 'string' ? v : Array.isArray(v) ? v.map(_cfT).join(' ') : v && typeof v === 'object' ? Object.values(v).map(_cfT).join(' ') : '';
window.CASEFIND_TEXT = id => { const c = caseById(id); return c ? _cfT([c.sum, c.story, c.find, c.dx]) : ''; };
const {S, THREE} = C;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const NORMAL = {hr:76, sbp:122, dbp:74, spo2:98, rr:15, t:36.9};
export const UI = {caseId:null, vit:{...NORMAL}, labelsOn:true, arrest:false};
const stage = $('#stage');

// ---------------- views ----------------
const L = () => S.lm;
const VIEWS = {
  abd:{n:'Front', f:() => C.frameBox([-13, 80, 2], [13, 120, 20], [0, 0.05, 1], 1.0)},
  mouth:{n:'Mouth', f:() => C.frameBox(L().mand_lo.map((x, i) => x - [1, 1, 2][i]), L().max_hi.map((x, i) => x + [1, 0, 0][i]), [0.75, 0.1, 0.65], 1.15)},
  eso:{n:'Esophagus', f:() => C.frameBoxCut([-4, 114, 4], [5, 144, 14], [0.85, 0.05, 0.5], 1.0), hide:['heart'], iso:{orgs:['eso', 'sto'], outline:['eso']}},
  gej:{n:'GE junction', f:() => C.framePoint(L().gej, 4.5, [0.3, -0.1, 1]), hide:['liv', 'heart', 'lung'], iso:{orgs:['eso', 'sto'], outline:['eso', 'sto']}},
  sto:{n:'Stomach', f:() => C.frameBoxCut([-4, 105, 7], [12, 120, 20], [0.1, 0.15, 1], 1.0), hide:['liv'], iso:{orgs:['sto', 'eso', 'duo'], outline:['sto']}},
  duo:{n:'Duodenum', f:() => C.framePoint(L().d2, 6.5, [-0.1, 0.1, 1]), hide:['liv', 'col', 'sto', 'gb'], iso:{orgs:['duo', 'pan', 'sto', 'gb'], layers:['liver', 'panc'], outline:['duo']}},
  sb:{n:'Small bowel', f:() => C.frameBox([-10, 82, 9], [11, 106, 19], [0, 0, 1], 1.0), hide:['col', 'perit_omen'], iso:{orgs:['jej', 'ile', 'duo'], outline:['jej', 'ile']}},
  col:{n:'Colon', f:() => C.frameBox([-12, 82, 5], [12, 110, 20], [0, 0, 1], 1.0), hide:['jej', 'ile'], iso:{orgs:['col', 'app', 'rec', 'ile'], outline:['col']}},
  app:{n:'Appendix', f:() => C.framePoint(L().app, 4.5, [-0.4, 0, 1]), hide:['ile'], iso:{orgs:['app', 'col', 'ile'], layers:['art'], outline:['app']}},
  rec:{n:'Rectum', f:() => C.frameBoxCut([-4, 74, 1], [4, 90, 10], [0.9, -0.1, 0.4], 1.0), iso:{orgs:['rec', 'col'], classes:['floor'], outline:['rec']}},
  liv:{n:'Liver', f:() => C.frameBoxCut([-12.5, 103, 4], [8.5, 121, 20], [-0.15, 0.2, 1], 0.95), iso:{orgs:['liv', 'gb', 'ivc'], layers:['liver', 'vein'], outline:['liv']}},
  livu:{n:'Liver from below', f:() => C.frameBoxCut([-12, 103, 4], [8, 114, 20], [-0.1, -0.75, 0.65], 0.95), hide:['col', 'sto', 'duo'], iso:{orgs:['liv', 'gb', 'duo', 'pan'], layers:['liver', 'portal'], outline:['liv']}},
  gb:{n:'Gallbladder and ducts', f:() => C.framePoint(L().hilum, 5.5, [-0.25, -0.2, 1]), hide:['liv', 'col', 'sto'], iso:{orgs:['gb', 'duo', 'pan'], layers:['liver'], outline:['gb']}},
  panc:{n:'Pancreas', f:() => C.framePoint(L().pb.map((x, i) => i === 0 ? x - 1.5 : x), 8, [0, 0.25, 1]), hide:['sto', 'col', 'liv', 'jej'], iso:{orgs:['pan', 'duo', 'spl'], layers:['liver', 'panc'], outline:['pan']}},
  portal:{n:'Portal system', f:() => C.frameBoxCut([-9, 98, 6], [9, 120, 18], [0, 0.1, 1], 0.95), hide:['sto', 'col', 'liv', 'jej', 'ile', 'duo', 'pan'], iso:{orgs:['spl', 'ivc'], layers:['portal', 'vein'], outline:[], mode:'ghost'}},
  sma:{n:'Gut arteries', f:() => C.frameBoxCut([-10, 86, 6], [10, 112, 18], [0, 0.1, 1], 0.95), hide:['sto', 'liv'], iso:{orgs:[], classes:['art'], layers:['art'], outline:[], mode:'ghost'}},
  // deeper regional views: the places where the anatomy is crowded and clinically important
  calot:{n:'Calot triangle', f:() => C.framePoint(L().gb_neck.map((x, i) => x + [0.4, -0.2, 0][i]), 3.2, [-0.35, -0.45, 1]), hide:['col', 'sto', 'liv'],
    note:'<b>Calot (hepatocystic) triangle:</b> bounded by the cystic duct, the common hepatic duct and the inferior edge of the liver. The cystic artery (usually from the right hepatic artery) runs through it, often with a lymph node (Lund node). In laparoscopic cholecystectomy the <i>critical view of safety</i> means only two structures, the cystic duct and cystic artery, enter the gallbladder before anything is clipped; mistaking the common bile duct for the cystic duct is the classic bile duct injury.', iso:{orgs:['gb', 'duo'], keys:['Cystic duct', 'Cystic artery', 'Common hepatic duct', 'Common bile duct', 'Right hepatic artery', 'Proper hepatic artery', 'Portal vein'], outline:['gb'], mode:'ghost', ghost:['gb']}},
  hilum:{n:'Porta hepatis', f:() => C.framePoint(L().hilum, 3.6, [-0.1, -0.55, 0.85]), hide:['col', 'sto'],
    note:'<b>Porta hepatis:</b> the portal triad enters the liver here inside the hepatoduodenal ligament (free edge of the lesser omentum). Usual arrangement: common bile duct anterior and to the right, proper hepatic artery anterior and to the left, portal vein posterior. The Pringle maneuver clamps this ligament to control liver bleeding; the epiploic foramen (of Winslow) lies just behind it, under the IVC.', iso:{orgs:['gb'], layers:['liver', 'portal', 'art'], outline:[], mode:'ghost', ghost:['liv']}},
  amp:{n:'Ampulla and pancreatic head', f:() => C.framePoint(L().amp, 3.4, [-0.55, 0.05, 0.85]), hide:['col', 'sto', 'liv', 'jej'],
    note:'<b>Ampulla of Vater:</b> the common bile duct runs behind D1, then through the back of the pancreatic head, and joins the main pancreatic duct (Wirsung) at the major papilla on the posteromedial wall of D2, about 7 to 10 cm from the pylorus. The sphincter of Oddi controls flow (CCK relaxes it). A stone impacted here blocks both ducts: jaundice plus gallstone pancreatitis. ERCP enters here. The accessory duct (Santorini) opens at the minor papilla, about 2 cm higher.', iso:{orgs:['duo', 'pan', 'pd', 'FMA14332', 'FMA14749'], keys:['Common bile duct', 'Ampulla of Vater and sphincter of Oddi', 'Gastroduodenal artery', 'Inferior pancreaticoduodenal artery'], outline:['pd'], mode:'ghost', ghost:['duo', 'pan']}},
  mesroot:{n:'SMA and duodenum (root of mesentery)', f:() => C.framePoint([0, 103, 13.5], 4.2, [-0.9, 0.05, 0.45]), hide:['col', 'sto', 'liv', 'jej', 'ile'],
    note:'<b>SMA and the third part of the duodenum:</b> the SMA leaves the aorta at L1 at an angle of about 45 degrees (normal 38 to 65) and crosses in front of D3 and the left renal vein. If fat is lost and the angle narrows (under about 25 degrees), D3 is compressed: SMA syndrome (bilious vomiting after weight loss). The left renal vein can be squeezed in the same gap (nutcracker syndrome). The SMV lies to the right of the SMA, a reversed relation suggests malrotation.', iso:{orgs:['duo', 'pan', 'FMA3784', 'FMA14749', 'FMA14332', 'FMA14331', 'ivc', 'FMA7204', 'FMA7205'], keys:['Superior mesenteric artery', 'Superior mesenteric vein'], outline:['duo'], mode:'ghost', ghost:['pan']}},
  bed:{n:'Stomach bed (lesser sac)', f:() => C.frameBox([-4, 100, 6], [12, 116, 18], [0.1, 0.2, 1], 0.95), hide:['sto', 'col', 'liv', 'jej', 'ile'],
    note:'<b>Stomach bed and lesser sac:</b> with the stomach lifted away you see what lies behind the lesser sac: pancreas, splenic artery running along its upper border (tortuous) and splenic vein behind it, left kidney and adrenal, the celiac trunk and the diaphragm. Posterior gastric ulcers erode into the pancreas or splenic artery; pancreatic pseudocysts and collections fill the lesser sac.', iso:{orgs:['pan', 'spl', 'duo', 'FMA7205', 'FMA15630', 'FMA14773', 'FMA14331', 'FMA50737', 'FMA3784', 'FMA14768', 'FMA14771'], classes:['diaph'], outline:['pan'], mode:'ghost'}},
  shunts:{n:'Portosystemic collaterals', f:() => C.frameBox([-8, 80, 4], [8, 124, 22], [0.35, 0.05, 1], 0.95), hide:['col', 'jej', 'ile', 'liv', 'sto'],
    note:'<b>Portosystemic collaterals:</b> when portal pressure rises (HVPG over 10 mmHg clinically significant, over 12 mmHg bleeding risk) blood finds systemic routes. Left gastric (coronary) vein to esophageal veins: <i>esophageal and gastric varices</i>. Paraumbilical veins in the falciform ligament to the abdominal wall: <i>caput medusae</i>. Superior rectal (portal) to middle and inferior rectal (systemic) veins: <i>rectal varices</i>. Retroperitoneal veins of Retzius and spontaneous splenorenal shunts also open; TIPS creates an artificial shunt from the portal vein to a hepatic vein.', iso:{orgs:['eso', 'rec', 'ivc', 'spl'], keys:['Left gastric (coronary) vein', 'Paraumbilical veins', 'Superior rectal vein', 'Inferior mesenteric vein', 'Portal vein', 'Superior mesenteric vein'], layers:['portal'], outline:[], mode:'ghost', ghost:['eso', 'rec']}},
  icv:{n:'Ileocecal region', f:() => C.framePoint(L().icv, 4.2, [-0.35, -0.1, 1]), hide:['jej'],
    note:'<b>Ileocecal region:</b> the terminal ileum enters the medial cecum through the ileocecal valve (two lips, limits backflow; a competent valve with distal colon obstruction gives a closed loop and cecal perforation risk). The appendix base sits where the three taeniae coli converge, about 2 cm below the valve; its tip varies (retrocecal about 65%, pelvic about 30%). The appendicular artery (from the ileocolic) is an end artery, so an obstructed appendix becomes gangrenous quickly.', iso:{orgs:['col', 'ile', 'app'], keys:['Ileocecal valve', 'Ileocolic artery', 'Appendicular artery', 'Superior mesenteric artery'], outline:['app'], mode:'ghost', ghost:['col']}},
  anal:{n:'Anal canal and sphincters', f:() => C.framePoint(L().anus.map((x, i) => x + [0, 2.2, 0.6][i]), 3.4, [0.95, -0.15, 0.3]),
    note:'<b>Anal canal:</b> the dentate (pectinate) line divides it: above, endoderm with visceral nerves (painless), superior rectal vessels (portal) and internal iliac lymph nodes; below, ectoderm with somatic pudendal nerves (painful), inferior rectal vessels (systemic) and inguinal nodes. The internal sphincter (smooth, involuntary) gives most resting tone; the external sphincter and puborectalis (skeletal, S2 to S4) give squeeze and the anorectal angle. Internal hemorrhoids arise above the line, external below.', iso:{orgs:['rec'], classes:['floor'], keys:['Internal anal sphincter', 'Superior rectal artery', 'Superior rectal vein'], outline:['rec'], mode:'ghost'}},
  retro:{n:'Retroperitoneum', f:() => C.frameBox([-10, 92, 4], [10, 114, 16], [0, 0.1, 1], 0.95), hide:['col', 'jej', 'ile', 'sto', 'liv'],
    note:'<b>Retroperitoneum:</b> organs behind the posterior peritoneum: duodenum (D2 to D4), pancreas (except the tail), ascending and descending colon, rectum, kidneys, adrenals, aorta and IVC. Retroperitoneal perforation (posterior duodenal ulcer, ERCP injury) or hemorrhage (ruptured aneurysm, anticoagulation) gives back or flank pain with few peritoneal signs; Gray Turner flank bruising appears in hemorrhagic pancreatitis.', iso:{orgs:['duo', 'pan', 'FMA7204', 'FMA7205', 'FMA15629', 'FMA15630', 'ivc', 'FMA3784', 'rec'], classes:['art'], outline:['duo', 'pan'], mode:'ghost'}},
  spl:{n:'Spleen', f:() => C.framePoint(L().spl, 6, [1, 0.1, 0.5]), iso:{orgs:['spl', 'pan', 'sto'], outline:['spl']}},
  back:{n:'Back', f:() => C.frameBox([-13, 80, 0], [13, 122, 20], [0, 0.05, -1], 1.0)},
  chest:{n:'Chest', f:() => C.frameBox([-10, 108, 0], [10, 146, 20], [0, 0, 1], 1.0)},
  groin:{n:'Groin', f:() => C.framePoint([-6.5, 85, 14], 7, [-0.3, -0.1, 1])},
};
const VIEWBAR = ['abd', 'mouth', 'eso', 'sto', 'duo', 'sb', 'col', 'rec', 'liv', 'livu', 'gb', 'panc', 'portal', 'sma', 'calot', 'hilum', 'amp', 'mesroot', 'bed', 'shunts', 'icv', 'anal', 'retro', 'back'];
let curView = 'abd';
export function goView(k, keepHidden) {
  const v = VIEWS[k] || VIEWS.abd; curView = k;
  if (!keepHidden) setHidden(v.hide || []);
  UI.pin = null; if (v.iso && S.isoOn !== false) C.setFocus(v.iso.orgs, v.iso.keys || [], v.iso); else C.setFocus(null);
  if (v.note) look(v.note);
  v.f(); $$('#views .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === k));
  const hb = $('#hidChip'); if (hb) hb.style.display = S.hidden.size ? '' : 'none';
}
function setHidden(list) { S.hidden = new Set(list.filter(k => k !== 'perit_omen')); C.applyLayers(); const hb = $('#hidChip'); if (hb) hb.style.display = S.hidden.size ? '' : 'none'; }

// ---------------- tools ----------------
const skinNames = ['Skin: on', 'Skin: see-through', 'Skin: off'];
function tb(label, pressed, fn, title, id) { const b = document.createElement('button'); b.className = 'btn'; if (pressed != null) b.setAttribute('aria-pressed', !!pressed); if (title) b.title = title; if (id) b.id = id; b.innerHTML = label; b.onclick = () => fn(b); return b; }
const cutRange = k => ({cor:[0, 24], ax:[70, 160], sag:[-14, 14]})[k];
function buildTools() {
  const v = $('#views'); for (const k of VIEWBAR) { const b = tb(VIEWS[k].n, k === 'abd', () => goView(k)); b.dataset.v = k; v.appendChild(b); }
  const t = $('#tools');
  t.appendChild(tb(skinNames[S.see], null, b => { C.setSee((S.see + 1) % 3); b.textContent = skinNames[S.see]; }, 'Skin starts off; tap to show it solid or see-through', 'skinBtn'));
  t.appendChild(tb('See inside', false, b => { C.setGlass(!S.glass); UI.glassUser = S.glass; b.setAttribute('aria-pressed', S.glass); }, 'Make the gut, liver and pancreas see-through to look into the lumen'));
  t.appendChild(tb('Liver segments', false, b => { C.setSegments(!S.segMode); b.setAttribute('aria-pressed', S.segMode); if (S.segMode) { goView('liv'); look('<b>Couinaud segments:</b> I caudate, II and III left lateral, IV medial (quadrate), V and VIII right anterior, VI and VII right posterior. Each has its own portal triad; hepatic veins run between them. Segment borders here are approximate.'); } }, 'Color the eight Couinaud segments'));
  t.appendChild(tb('Isolate', true, b => { S.isoOn = S.isoOn === false; b.setAttribute('aria-pressed', S.isoOn); goView(curView); }, 'Views and selections show their organs on their own; turn off to always see everything', 'isoBtn'));
  t.appendChild(tb('Surroundings: hidden', null, b => { S.isoMode = S.isoMode === 'ghost' ? 'hide' : 'ghost'; b.textContent = 'Surroundings: ' + (S.isoMode === 'ghost' ? 'faint' : 'hidden'); if (S.focus) { const F = S.focus; C.setFocus([...F.orgs], [...F.keys], {layers:[...F.layers], classes:[...F.classes], mode:S.isoMode}); } }, 'When something is isolated, hide everything else or keep it as faint glass', 'ctxBtn'));
  t.appendChild(tb('Labels', true, b => { UI.labelsOn = !UI.labelsOn; b.setAttribute('aria-pressed', UI.labelsOn); }));
  t.appendChild(tb('Peristalsis', false, b => periDemo(b), 'Watch waves of contraction push contents along the gut', 'periBtn'));
  t.appendChild(tb('Follow a meal', false, b => meal(b), 'Watch a bite of food travel from mouth to anus, with what happens at each stop', 'mealBtn'));
  const cut = document.createElement('span'); cut.className = 'cutbox';
  cut.innerHTML = `<select id="cutK" aria-label="Slice"><option value="">No slice</option><option value="cor">Coronal slice</option><option value="ax">Axial slice</option><option value="sag">Sagittal slice</option></select><input type="range" id="cutP" min="0" max="1" step="0.005" value="0.5" aria-label="Slice position" style="display:none">`;
  t.appendChild(cut);
  const upd = () => { const k = $('#cutK').value; $('#cutP').style.display = k ? '' : 'none'; if (!k) return C.setCut(null); const r = cutRange(k); C.setCut(k, r[0] + (r[1] - r[0]) * (+$('#cutP').value)); };
  $('#cutK').onchange = () => { $('#cutP').value = $('#cutK').value === 'cor' ? 0.55 : 0.5; upd(); }; $('#cutP').oninput = upd;
  for (const bar of [v, t]) bar.addEventListener('wheel', e => { if (bar.scrollWidth > bar.clientWidth + 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { bar.scrollLeft += e.deltaY; e.preventDefault(); } }, {passive:false});
  const hc = tb('Show hidden organs', null, () => { setHidden([]); C.setFocus(null); }, 'Some views hide the organs in front; tap to bring them back', 'hidChip'); hc.style.display = 'none'; t.appendChild(hc);
}

// ---------------- follow a meal ----------------
const MEALINFO = [
  {t:'Mouth', time:'5 to 30 s', ph:'6.5 to 7.5', view:'mouth',
   what:'Teeth cut and grind (mastication, cranial nerve V3 to the muscles of chewing); the tongue (XII) mixes food with saliva and shapes a bolus. This oral phase is voluntary.',
   sec:'Saliva, 1 to 1.5 L a day (parotid: watery, serous; submandibular: most resting saliva, mixed; sublingual: mucous). Salivary amylase (ptyalin) starts starch digestion, lingual lipase starts on fat, mucin lubricates, lysozyme, IgA and lactoferrin defend. Parasympathetic supply (VII to submandibular and sublingual, IX to parotid) makes copious watery saliva.',
   abs:'Almost nothing is absorbed (sublingual drugs such as nitroglycerin are the exception).', clin:'Dry mouth (anticholinergics, Sjögren) makes swallowing hard; poor dentition and mouth care raise aspiration pneumonia risk in ICU.'},
  {t:'Pharynx and swallow', time:'about 1 s', ph:'neutral', view:'mouth',
   what:'The pharyngeal phase is an involuntary reflex coordinated by the brainstem swallowing center (nucleus tractus solitarius and nucleus ambiguus; IX and X). The soft palate seals the nasopharynx, the hyoid and larynx rise, the epiglottis tips over the laryngeal inlet, the vocal cords close and breathing stops (swallow apnea), and the upper esophageal sphincter (cricopharyngeus) relaxes for about half a second.',
   sec:'None of note.', abs:'None.', clin:'Stroke, prolonged intubation and neuromuscular disease cause dysphagia and silent aspiration: screen before oral intake. A Zenker diverticulum forms just above the cricopharyngeus (Killian triangle).'},
  {t:'Esophagus', time:'6 to 10 s (liquids faster)', ph:'about 7 (reflux drops it below 4)', view:'eso',
   what:'Primary peristalsis, a coordinated wave, carries the bolus down 25 cm; secondary peristalsis clears what is left. The upper third is striated muscle, the lower third smooth muscle, the middle mixed. The lower esophageal sphincter (a 3 to 4 cm high-pressure zone helped by the right crus) relaxes as the swallow starts (vagal, nitric oxide and VIP).',
   sec:'Mucus from submucosal glands; swallowed saliva neutralizes refluxed acid.', abs:'None.', clin:'Achalasia: the LES fails to relax and peristalsis is lost. GERD: transient LES relaxations let acid up. Varices sit in the lower esophagus where portal and systemic veins meet.'},
  {t:'Stomach', time:'gastric emptying 2 to 4 h (liquids 10 to 20 min half-time; fat slows it)', ph:'1.5 to 3.5', view:'sto',
   what:'Receptive relaxation of the fundus (vagal) stores the meal without raising pressure. The body and antrum mix it with acid and pepsin; antral contractions grind it (trituration) against a closed pylorus until particles are under 1 to 2 mm, then pump small squirts of chyme into the duodenum.',
   sec:'About 2 L a day. Parietal cells: HCl (H+/K+ ATPase, the PPI target) and intrinsic factor. Chief cells: pepsinogen and gastric lipase. Mucous neck cells: mucus and bicarbonate. G cells (antrum): gastrin. D cells: somatostatin (brakes acid). ECL cells: histamine (H2 receptor). Acid control has cephalic (vagal, about 30%), gastric (stretch and peptides, about 60%) and intestinal phases.',
   abs:'A little alcohol, aspirin and water; no nutrients to speak of.', clin:'Gastric residual volumes and slow emptying (diabetes, opioids, critical illness) limit feeding. Stress ulcers and NSAID ulcers come from loss of the mucosal defense. Pernicious anemia follows loss of parietal cells (no intrinsic factor).'},
  {t:'Duodenum', time:'minutes', ph:'acid chyme neutralized to about 6 to 7', view:'duo',
   what:'Acid and fat in the duodenum switch on the intestinal phase: secretin and CCK are released, the stomach slows (enterogastric reflex), and bile and pancreatic juice pour in at the ampulla of Vater in D2 through the relaxed sphincter of Oddi. Brunner glands in the submucosa add alkaline mucus.',
   sec:'Secretin (S cells): pancreatic and biliary bicarbonate. CCK (I cells): gallbladder contraction, sphincter of Oddi relaxation, pancreatic enzymes (trypsinogen activated by brush-border enteropeptidase, then trypsin activates the rest; amylase, lipase with colipase, elastase, nucleases). GIP (K cells): insulin release. Bile: about 600 mL a day; bile salts form micelles that carry fat to the brush border.',
   abs:'Iron (ferrous, via DMT1, helped by acid and vitamin C), calcium (active, vitamin D dependent), folate begins, and most monosaccharides start here.', clin:'Posterior duodenal ulcers erode the gastroduodenal artery; anterior ones perforate. Celiac disease hits the duodenum first, causing iron deficiency.'},
  {t:'Jejunum', time:'about 1 to 2 h through the small bowel in total', ph:'about 6.5 to 7', view:'sb',
   what:'The main absorptive surface: tall plicae circulares, villi and microvilli give about 30 m² (older textbooks quote 200 m²). Segmentation contractions mix chyme with the brush border; peristalsis moves it on. Between meals the migrating motor complex (motilin) sweeps the bowel every 90 to 120 min.',
   sec:'Brush-border enzymes finish digestion: lactase, sucrase-isomaltase, maltase, aminopeptidases and dipeptidases. Enteroendocrine cells release GLP-1 (L cells, more in the ileum), motilin and somatostatin.',
   abs:'Most carbohydrate (glucose and galactose by SGLT1 with sodium, fructose by GLUT5), most protein (amino acids, di- and tripeptides by PepT1), most fat (micelles: fatty acids and monoglycerides re-made into triglyceride and packed into chylomicrons that enter the lacteals), water-soluble vitamins and folate. About 9 L of fluid a day enters the gut (2 L eaten, 7 L secreted) and the small bowel takes back about 7.5 L.',
   clin:'Short bowel, bacterial overgrowth and pancreatic insufficiency cause malabsorption. Oral rehydration works because SGLT1 drags sodium and water in with glucose, even in cholera.'},
  {t:'Ileum', time:'', ph:'about 7.5', view:'sb',
   what:'Thinner wall, shorter villi, more lymphoid tissue (Peyer patches with M cells sampling antigen). The terminal ileum is a specialized station. The ileocecal valve and the ileal brake (fat in the ileum releases GLP-1 and PYY, which slow the stomach) control flow into the colon.',
   sec:'PYY and GLP-1 from L cells.', abs:'Vitamin B12 bound to intrinsic factor (cubilin receptor, terminal ileum), bile salts (about 95% recycled, the enterohepatic circulation, 4 to 12 times a day), and the remaining fat, protein and fluid.',
   clin:'Crohn disease and ileal resection cause B12 deficiency, bile-acid diarrhea, gallstones and oxalate kidney stones. The terminal ileum is a common site for gallstone ileus to lodge.'},
  {t:'Colon', time:'1 to 3 days (right colon fastest to fill, left colon stores)', ph:'5.5 to 7 (bacterial fermentation)', view:'col',
   what:'Haustral churning mixes and slowly moves contents; 2 or 3 mass movements a day (often triggered by eating: the gastrocolic reflex) push feces into the rectum. The right colon absorbs most water and salt; the left colon stores and forms stool.',
   sec:'Mucus from goblet cells; potassium and bicarbonate secreted. About 10^13 bacteria ferment fiber into short-chain fatty acids (butyrate feeds colonocytes), make vitamin K and biotin, and produce gas.',
   abs:'About 1.5 L of fluid enters and 100 to 200 mL leaves in stool (capacity up to 5 L a day: diarrhea appears when it is overwhelmed). Sodium by ENaC (aldosterone dependent), chloride exchanged for bicarbonate, short-chain fatty acids.',
   clin:'Hypokalemia with severe diarrhea or villous adenoma; Ogilvie syndrome dilates the cecum; antibiotics disturb the flora (C. difficile). The splenic flexure and rectosigmoid are watershed areas for ischemic colitis.'},
  {t:'Rectum and anus', time:'until a socially convenient moment', ph:'about 7', view:'rec',
   what:'Rectal filling stretches the wall, causing the urge and the recto-anal inhibitory reflex (the internal sphincter relaxes so the anal canal can sample contents). Continence relies on the internal sphincter (smooth, about 70% of resting tone), the external sphincter (skeletal, pudendal nerve S2 to S4) and the puborectalis sling that keeps the anorectal angle. Defecation: puborectalis and external sphincter relax, the angle straightens, abdominal pressure rises.',
   sec:'Mucus.', abs:'A little water; rectal drugs bypass part of first-pass liver metabolism (lower rectal veins drain to the systemic circulation).',
   clin:'Spinal cord injury above the conus causes reflex bowel; cauda equina causes a flaccid, areflexic bowel. Fecal impaction in older patients can cause overflow diarrhea and delirium.'}];
let mealSegs = null;
// a suggested camera view for each stop, hiding the organs in front of that part of the tube
const MEALVIEW = ['mouth', 'mouth', 'eso', 'sto', 'duo', 'sb', 'sb', 'col', 'rec'];
function mealView(i, p) {
  p = p || C.bolusInfo()?.pos; if (!p) return;
  if (S.cut) { C.flyTo(p.toArray(), [p.x + 1, p.y + 20, p.z + 7], 900); S.focusR = 0; return; }
  if (S.bolusFollow) { const t = p.toArray(); C.flyTo(t, [t[0] + 4, t[1] + 3, t[2] + 18], 900); S.focusR = 7; return; }
  S.viewShift = innerWidth > 640 ? -0.17 : 0; goView(MEALVIEW[i]); S.viewShift = 0; C.setGlass(true);
}
function mealHTML(i) {
  const m = MEALINFO[i], info = C.bolusInfo();
  return `<div class="steps">${MEALINFO.map((x, j) => `<button class="btn sm${j === i ? ' on' : ''}" data-ms="${j}" title="${esc(x.t)}">${j + 1}</button>`).join('')}</div>
    <h3>${i + 1}. ${esc(m.t)}</h3><div class="kv"><div><span>Time here</span><b style="font-size:13px">${esc(m.time || 'see small bowel')}</b></div><div><span>pH</span><b style="font-size:13px">${esc(m.ph)}</b></div></div>
    <p>${esc(m.what)}</p><p><b>Secretions and hormones:</b> ${esc(m.sec)}</p><p><b>Absorbed here:</b> ${esc(m.abs)}</p><div class="tb"><b>Clinical link:</b> ${esc(m.clin)}</div>
    <div class="bar" style="margin-top:6px"><button class="btn sm" id="mPrev">⏮</button><button class="btn sm" id="mPlay">${info?.paused ? '▶ Play' : '⏸ Pause'}</button><button class="btn sm" id="mNext">⏭</button>
    <select id="mSpd" aria-label="Speed" style="width:auto;min-height:30px;padding:2px 6px;margin:0"><option value="0.5">½×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select>
    <button class="btn sm" id="mView">Suggested view</button><button class="btn sm" id="mFol" aria-pressed="${!!S.bolusFollow}">Follow close</button><button class="btn sm" id="mAx">Slice with it</button><button class="btn sm" id="mWall">Wall here</button><button class="btn sm" id="mStop">■ Stop</button></div>`;
}
let mealCur = -1;
function mealRender(i) {
  mealCur = i; const eb = popup('popM', 'Follow a meal'); eb.innerHTML = mealHTML(i);
  eb.querySelectorAll('[data-ms]').forEach(b => b.onclick = () => { C.bolusSeek(+b.dataset.ms); });
  $('#mPrev').onclick = () => C.bolusSeek(mealCur - 1); $('#mNext').onclick = () => C.bolusSeek(mealCur + 1);
  $('#mPlay').onclick = () => { const p = !C.bolusInfo()?.paused; C.bolusPause(p); $('#mPlay').textContent = p ? '▶ Play' : '⏸ Pause'; };
  $('#mSpd').value = String(S.bolusSpeed || 1); $('#mSpd').onchange = e => { S.bolusSpeed = +e.target.value; };
  $('#mFol').onclick = () => { S.bolusFollow = !S.bolusFollow; $('#mFol').setAttribute('aria-pressed', S.bolusFollow); mealView(mealCur); };
  $('#mView').onclick = () => { S.bolusFollow = false; $('#mFol').setAttribute('aria-pressed', false); mealView(mealCur); };
  $('#mAx').onclick = () => { const k = $('#cutK').value ? '' : 'ax'; $('#cutK').value = k; $('#cutK').onchange(); const p = C.bolusInfo()?.pos; if (k && p) C.flyTo(p.toArray(), [p.x + 1, p.y + 20, p.z + 7], 900); };
  $('#mStop').onclick = () => mealStop();
  $('#mWall').onclick = () => openWall(['eso', 'eso', 'eso', 'sto', 'duo', 'jej', 'ile', 'col', 'rec'][mealCur]);
}
function mealStop() { C.stopBolus(); C.setGlass(UI.glassUser || false); $('#popM').classList.remove('on'); const b = $('#mealBtn'); if (b) b.setAttribute('aria-pressed', false); }
function meal(b) {
  if (S.bolusOn) return mealStop();
  b.setAttribute('aria-pressed', true); C.setFocus(null); setHidden([]); C.setGlass(true); S.bolusFollow = false; S.bolusSpeed = S.bolusSpeed || 1;
  mealSegs = C.startBolus((s, p, i) => {
    if (i !== mealCur) { mealRender(i); mealView(i, p); }
    if (S.cut) { const v = S.cut.pos, R = cutRange(S.cut.kind); $('#cutP').value = (v - R[0]) / (R[1] - R[0]); }
    if (s >= 1) { b.setAttribute('aria-pressed', false); C.setGlass(UI.glassUser || false); }
  });
  mealCur = -1;
}
function periDemo(b) {
  UI.periOn = !UI.periOn; b.setAttribute('aria-pressed', UI.periOn);
  if (!UI.periOn) { S.peri = UI.case?.peri ?? 0.6; C.setFocus(null); goView('abd'); $('#look').classList.remove('on'); return; }
  S.peri = Math.max(1, UI.case?.peri ?? 1); setHidden([]); C.setGlass(false);
  C.setFocus(null, null, {classes:['gut'], outline:[]}); C.frameBox([-10, 84, 6], [11, 104, 19], [0.1, 0.15, 1], 0.85);
  look('<b>Peristalsis:</b> dark red rings are circular muscle squeezing; the wall just ahead relaxes, so contents move on (myenteric plexus). Slow waves: about 3 a minute in the stomach, 12 in the duodenum, 8 in the ileum. Silent in ileus; rushes above a blockage. Tap again to stop.');
}
function look(html) { $('#look .lt').innerHTML = html; $('#look').classList.add('on'); }
$('#look .x').onclick = () => $('#look').classList.remove('on');

// ---------------- labels ----------------
// left and right of the body, each with a thin line to its part (../names.js)
const lab = $('#labels'), labEls = [], lesEls = [], NM = names(lab), BODY = [-28, 0, -4, 28, 172, 22];
const pinEl = document.createElement('div'); pinEl.className = 'lbl pin'; pinEl.style.display = 'none'; lab.appendChild(pinEl);
function updLabels() {
  const add = (e, q, pri) => { if (q) NM.add(e, q[0], q[1], {pri}); }; NM.begin();
  if (UI.pin) { if (pinEl.dataset.t !== UI.pin[0]) { pinEl.dataset.t = UI.pin[0]; pinEl.textContent = UI.pin[0]; } add(pinEl, C.project(UI.pin[1]), 0); }
  (UI.lesLab || []).forEach((l, i) => { let e = lesEls[i]; if (!e) { e = document.createElement('div'); e.className = 'lbl les'; e.style.display = 'none'; lab.appendChild(e); lesEls[i] = e; }
    if (e.textContent !== '⚠ ' + l.key) e.textContent = '⚠ ' + l.key; if (UI.labelsOn && !S.cut && !(UI.pin && UI.pin[0] === l.key)) add(e, C.project(l.c), 0.1 + i * 0.01); });
  if (S.labels.length) {
    if (!labEls.length) for (const [t] of S.labels) { const d = document.createElement('div'); d.className = 'lbl'; d.textContent = t; d.style.display = 'none'; lab.appendChild(d); labEls.push(d); }
    S.labels.forEach(([t, p, layer], i) => { if (UI.labelsOn && !UI.pin && S.layer[layer] && !S.cut && C.labelShown(t)) add(labEls[i], C.project(p), 1 + i * 0.01); });
  }
  NM.end({box:BODY, proj:(x, y, z) => C.project([x, y, z])});
}

// ---------------- popups (drag, resize, minimise) ----------------
export function popup(id, title) {
  const p = $('#' + id); if (title) p.querySelector('.et').textContent = title;
  if (!p.dataset.moved && !p.classList.contains('on') && innerWidth > 640) {
    const r = stage.getBoundingClientRect(), w = id === 'popW' ? Math.max(300, Math.min(560, r.width * 0.8)) : Math.max(270, Math.min(350, r.width * 0.45));
    p.style.width = w + 'px'; p.style.left = (id === 'popM' || id === 'popW' ? r.left + 10 : Math.max(8, r.right - w - 10)) + 'px'; p.style.right = 'auto'; p.style.top = Math.max(8, r.top + 46) + 'px';
    p.style.maxHeight = Math.max(260, Math.min(r.height - 56, innerHeight - r.top - 60)) + 'px';
  }
  p.classList.add('on'); p.classList.remove('min'); return p.querySelector('.eb');
}
UI.popup = popup;
for (const p of $$('.pop')) {
  p.querySelector('.ex').onclick = () => { p.classList.remove('on'); if (p.id === 'popI') { C.highlight(UI.case?.hl || [], UI.case?.keys || []); C.setFocus(null); UI.pin = null; updLabels(true); } if (p.id === 'popM' && S.bolusOn) mealStop(); };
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

// ---------------- info cards ----------------
function figure(k) { const im = IMG[k]; return im ? `<figure><img src="${esc(im.src)}" alt="${esc(im.cap)}" loading="lazy"><figcaption>${esc(im.cap)} · <a href="${esc(im.page)}" target="_blank" rel="noopener">${esc(im.credit)}</a></figcaption></figure>` : ''; }
const REGION_ORG0 = r => /esophagus/i.test(r) ? 'eso' : /Duodenum/.test(r) ? 'duo' : /jejunum/i.test(r) ? 'jej' : /ileum/i.test(r) ? 'ile' : /Segment/.test(r) ? 'liv' : /pancreas|Uncinate/i.test(r) ? 'pan' : /Rectum|Anal/.test(r) ? 'rec' : /Appendix/.test(r) ? 'app' : /colon|Cecum|flexure/i.test(r) ? 'col' : /Gallbladder/.test(r) ? 'gb' : 'sto';
const REGION_ORG = r => /artery|vein|duct|trunk|plexus/i.test(r) ? null : REGION_ORG0(r);
function openWall(k) { const eb = popup('popW', 'Gut wall up close'); wallPanel(eb, k || 'jej'); }
UI.openWall = openWall;
function centreOf(key) {
  if (S.rc?.[key]) return S.rc[key].c;
  const ms = C.drawnByKey(key), part = S.parts.find(p => p.n === key), obj = ms[0] || part?.mesh; if (!obj) return null;
  const b = C.boxOf(obj); return b.lo.map((x, i) => (x + b.hi[i]) / 2);
}
function bestView(key) { S.viewShift = innerWidth > 640 && $('#popI').classList.contains('on') ? 0.2 : 0; try { return bestView0(key); } finally { S.viewShift = 0; } }
function bestView0(key) {
  if (S.rc?.[key]) { const r = S.rc[key], size = Math.max(3, Math.hypot(r.hi[0] - r.lo[0], r.hi[1] - r.lo[1], r.hi[2] - r.lo[2]) * 0.55); const dir = [r.c[0] * 0.03, 0.15, 1]; C.framePoint(r.c, Math.min(size, 11), dir); return true; }
  const ms = C.drawnByKey(key); const part = S.parts.find(p => p.n === key);
  const obj = ms[0] || part?.mesh; if (!obj) return false;
  const g = new THREE.Group(); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const m of (ms.length ? ms : [obj])) { const b = C.boxOf(m); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b.lo[k]); hi[k] = Math.max(hi[k], b.hi[k]); } }
  const c = lo.map((x, i) => (x + hi[i]) / 2), size = Math.max(2.5, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) * 0.6);
  C.framePoint(c, Math.min(size, 14), [c[0] * 0.03, 0.15, 1]); return true;
}
export function infoCard(key, opt = {}) {
  const inf = INFO[key] || INFO[key?.replace(/ \(.*\)$/, '')];
  const eb = popup('popI', key);
  const rows = inf ? [['d', ''], ['f', 'What it does'], ['b', 'Blood supply and nerves'], ['c', 'Clinical']].filter(([k]) => inf[k]).map(([k, t]) => t ? `<p><b>${t}:</b> ${esc(inf[k])}</p>` : `<p>${esc(inf[k])}</p>`).join('') : '<p class="small">Part of the model.</p>';
  eb.innerHTML = `${inf?.g ? `<div class="small">${esc(inf.g)}</div>` : ''}${rows}${inf?.t ? `<div class="tb"><b>Tidbit:</b> ${esc(inf.t)}</div>` : ''}${inf?.img ? figure(inf.img) : ''}
    <div class="bar" style="margin-top:8px"><button class="btn sm" id="iBest">Best view</button>${inf?.wall || SEG_OF(key) || SEG_OF(INFO[key]?.g || '') ? '<button class="btn sm" id="iWall">Wall up close</button>' : ''}<button class="btn sm" id="iFocus" aria-pressed="${UI.focusOn ?? true}">On its own</button><button class="btn sm" id="iSolo">Show it alone</button><button class="btn sm" id="iAll">Show everything</button></div>`;
  const tgt = (!S.rc?.[key] && !C.drawnByKey(key).length && !S.parts.some(p => p.n === key) && inf?.at) ? inf.at : key;
  const regions = S.rc?.[tgt] ? [tgt] : [], keys = regions.length ? [] : [tgt];
  C.highlight(regions, keys);
  const part = S.parts.find(p => p.n === tgt), isDis = inf?.g === 'Disease';
  if (part?.mesh && part.c !== 'skin') C.glow(part.mesh); else if (!opt.tap) C.glow(null);
  const dl = C.drawnByKey(tgt)[0]?.userData.layer;
  const fo = regions.length ? [[REGION_ORG(tgt)], [], {outline:[REGION_ORG(tgt)]}] : part ? [[part.org || part.id], [tgt]] : dl ? [[], [tgt], {layers:[dl], outline:[tgt]}] : null;
  UI.focusOn = UI.focusOn ?? true;
  const applyFocus = () => { if (fo && UI.focusOn && !isDis && S.isoOn !== false) C.setFocus(...fo); else C.setFocus(null); };
  applyFocus(); UI.pin = centreOf(tgt) ? [key, centreOf(tgt)] : null; updLabels(true);
  $('#iBest').onclick = () => bestView(tgt);
  const wb = $('#iWall'); if (wb) wb.onclick = () => openWall(SEG_OF(key) || SEG_OF(INFO[key]?.at || '') || SEG_OF(INFO[key]?.g || ''));
  $('#iSolo').onclick = () => {   // only this exact structure (not its whole organ), every other organ and layer hidden
    const own = regions.length ? REGION_ORG(tgt) : S.parts.find(p => p.n === tgt)?.org;
    const all = ['eso', 'sto', 'duo', 'jej', 'ile', 'col', 'rec', 'app', 'liv', 'gb', 'pan', 'spl', 'ivc'];
    setHidden(all.filter(k => k !== own));
    if (fo) { UI.focusOn = true; $('#iFocus').setAttribute('aria-pressed', true); C.setFocus(...(regions.length ? fo : part ? [[], [tgt], {outline:[tgt]}] : fo)); }
    bestView(tgt);
  };
  $('#iAll').onclick = () => { setHidden([]); UI.focusOn = false; $('#iFocus').setAttribute('aria-pressed', false); C.setFocus(null); };
  $('#iFocus').onclick = () => { UI.focusOn = !UI.focusOn; $('#iFocus').setAttribute('aria-pressed', UI.focusOn); if (UI.focusOn) { S.isoOn = true; $('#isoBtn')?.setAttribute('aria-pressed', true); } applyFocus(); if (UI.focusOn) bestView(tgt); };
  if (opt.fly !== false) bestView(tgt);
}
C.on('pick', hit => {
  if (!hit) return;
  if (hit.dev) { const d = DEV[hit.dev]; const eb = popup('popI', d?.n || 'Device'); eb.innerHTML = `<p>${esc(devText[hit.dev] || '')}</p>`; return; }
  infoCard(hit.key, {fly:true, tap:true});
});
const devText = {ngt:'Nasogastric tube through the nose, pharynx and esophagus into the stomach: decompression, drainage or feeding. Confirm position on X-ray before first use.', ngtlung:'This feeding tube has gone down the trachea into the right lower lobe bronchus instead of the esophagus. Remove it and re-place.', mtube:'Minnesota tube: the gastric balloon is pulled up against the GE junction to compress the feeding veins; an esophageal balloon can compress the varices directly. Airway protected first; a bridge to TIPS for up to 24 h.', tips:'TIPS: a covered stent from a hepatic vein through the liver into the portal vein lowers portal pressure. Risk: encephalopathy, heart failure.', ercpstent:'Plastic stent placed at ERCP from the bile duct through the papilla into the duodenum.', chcy:'Percutaneous cholecystostomy drain through the liver into the gallbladder.', para:'Paracentesis catheter in the left lower quadrant, lateral to the rectus sheath (avoiding the inferior epigastric artery).', rtube:'Rectal tube decompressing the sigmoid and descending colon.', pdrain:'Image-guided percutaneous drain in a pancreatic collection.', ldrain:'Image-guided percutaneous drain in a liver abscess.', scope:'Endoscope passed through the mouth, esophagus and stomach into the duodenum.'};

// ---------------- monitor ----------------
let vitNow = {...NORMAL};
UI.vitNow = () => vitNow;
UI.setVitals = (v, arrest) => { vitNow = {...vitNow, ...v}; UI.arrest = !!arrest; drawMon(); };
function drawMon() {
  const v = vitNow, map = Math.round(v.dbp + (v.sbp - v.dbp) / 3), A = UI.arrest;
  const cell = (l, val, bad, col) => `<div class="${bad ? 'bad' : ''}"><span>${l}</span><b style="color:${bad ? '#ff7a6a' : col}">${val}</b></div>`;
  $('#mon').innerHTML = cell('HR', A ? '---' : Math.round(v.hr), v.hr > 120 || v.hr < 50, '#3ef07a') + cell('BP', A ? '--/--' : `${Math.round(v.sbp)}/${Math.round(v.dbp)}`, v.sbp < 90 || v.sbp > 180, '#ff6a5a') + cell('MAP', A ? '--' : map, map < 65, '#ff8a7a') +
    cell('SpO₂', Math.round(v.spo2) + '%', v.spo2 < 92, '#4fd8ff') + cell('RR', Math.round(v.rr), v.rr > 24 || v.rr < 8, '#f2d35a') + cell('Temp °F', (v.t * 1.8 + 32).toFixed(1), v.t >= 38 || v.t < 35.5, '#e6eef4');
  const lb = UI.labOverride || UI.case?.lab || {}; $('#labs').innerHTML = Object.entries(lb).map(([k, x]) => `<span class="lab"><b>${esc(k)}</b> ${esc(x)}</span>`).join('');
  const al = $('#alarm'); const msg = A ? 'NO PULSE' : map < 60 ? 'MAP LOW ' + map : v.spo2 < 88 ? 'SpO₂ LOW' : v.hr > 125 ? 'TACHYCARDIA' : '';
  al.className = msg ? 'on ' + (A || map < 60 || v.spo2 < 88 ? 'hi' : 'med') : ''; al.textContent = msg;
}

// ---------------- cases ----------------

window.__simCases = () => CASES.map(c => [c.id, (c.n || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
// case builder (../casebuild.js + buildkit*.js): a build rides on one of these cases and changes its fields while it is open
window.__simBuild = {ready: () => true, get: id => caseById(id), cur: () => UI.caseId, list: () => CASES.map(c => c.id), load(id) { loadCase(id); }};
export function loadCase(id, opts = {}) {
  window.__cbLeave && window.__cbLeave();
  setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0);
  UI.tlStop?.(); const c = id ? caseById(id) : null; UI.caseId = c?.id || null; UI.case = c;
  C.clearLesions(); C.clearDevices(); C.resetOrgans(); fxTw++; ascTw++; for (const k in orgTw) orgTw[k]++; C.setFx(c?.fx || []); S.jet = null; C.stopBolus();
  for (const [k, vals] of Object.entries(c?.org || {})) C.setOrgan(k, vals);
  for (const l of c?.les || []) C.addLesion(l);
  for (const d of c?.dev || []) C.addDevice(d, DEV[d]);
  S.sbp = !!c?.sbp; C.setAscites(c?.asc || 0); C.GU.uJaund.value = c?.jaund || 0;
  S.peri = c?.peri ?? 0.6; UI.periOn = false; $('#periBtn')?.setAttribute('aria-pressed', false);
  UI.setVitals({...NORMAL, ...(c?.v || {})}, false);
  document.body.classList.toggle('case', !!c);
  $('#chip').textContent = c ? c.n : '';
  UI.pin = null; C.setFocus(null); UI.lesLab = c ? C.lesionSpots() : []; for (const e of lesEls) e.style.display = 'none';
  if (c) { goView(c.view || 'abd'); C.highlight(c.hl || [], c.keys || []); caseFocus(c, true); if (!opts.quiet) look(`<b>${esc(c.n)}:</b> ${esc(c.sum)} <span class="small">Tap any structure for details.</span>`); else $('#look').classList.remove('on'); }
  else { C.highlight([], []); goView('abd'); $('#look').classList.remove('on'); }
  renderCase(); renderCaseList();
}
UI.loadCase = loadCase;
function caseOrgs(c) {   // organs involved in a case: from its highlighted regions, named structures and lesion sites
  const o = new Set((c.hl || []).map(REGION_ORG).filter(Boolean));
  for (const k of c.keys || []) { const p = S.parts.find(q => q.n === k); if (p) o.add(p.org || p.id); }
  return o;
}
const U_ORG = [[0.102, 'eso'], [0.18, 'sto'], [0.251, 'duo'], [0.451, 'jej'], [0.651, 'ile'], [0.949, 'col'], [9, 'rec']];
const orgAtU = u => U_ORG.find(([e]) => u < e)[1];
const LM_ORG = n => /^(seg|liv|hilum)/.test(n) ? 'liv' : /^gb/.test(n) ? 'gb' : /^(p[hbtnu]|panc)$/.test(n) ? 'pan' : /^spl/.test(n) ? 'spl' : /^(d[1-4]|dj|amp)$/.test(n) ? 'duo' : /^app/.test(n) ? 'app' : /^(cecum|asc|hf|tc|sf|desc|sig|icv)$/.test(n) ? 'col' : /^(ti|ile)$/.test(n) ? 'ile' : n === 'jej' ? 'jej' : /^(rec|anus)$/.test(n) ? 'rec' : /^(gej|ues|hiatus|eso)$/.test(n) ? 'eso' : /^(fundus|antrum|pylorus|sto_|greater|lesser)/.test(n) ? 'sto' : null;
function caseAll(c) {   // every organ a case touches: highlighted regions, named parts, lesion sites, organ changes and gut segments with findings
  const o = caseOrgs(c);
  for (const l of c.les || []) { const g = typeof l.at === 'string' && LM_ORG(l.at); if (g) o.add(g); }
  for (const k of Object.keys(c.org || {})) o.add(k);
  for (const f of c.fx || []) { if (f.type === 7 || f.type === 4) continue; const a = C.U_OF[f.from] ?? f.from, b = C.U_OF[f.to] ?? f.to; if (b - a > 0.45 && ![2, 3, 5].includes(f.type)) continue;
    for (let u = a; u <= b + 1e-6; u += 0.01) o.add(orgAtU(u)); o.add(orgAtU(b)); }
  return o;
}
const NEI = {gb:['liv', 'duo'], liv:['gb', 'sto'], pan:['duo', 'spl'], spl:['sto', 'pan'], app:['col', 'ile'], eso:['sto'], sto:['eso', 'duo'], duo:['sto', 'pan'], jej:['duo', 'ile'], ile:['jej', 'col'], col:['ile', 'rec'], rec:['col']};
// stretches of gut (u ranges) that carry a case's finding: inflammation, ischaemia, tumour, real dilatation, a focal narrowing
function caseRanges(c) {
  return (c.fx || []).map(f => [C.U_OF[f.from] ?? f.from, C.U_OF[f.to] ?? f.to, f]).filter(([a, b, f]) => ([3, 5].includes(f.type) || (f.type === 2 && (f.amt ?? 1) >= 0.4)) || (f.type === 1 && (f.amt ?? 1) >= 0.8) || (f.type === 6 && b - a < 0.06)).map(([a, b]) => [a, b]);
}
function caseFocus(c, frame, opt = {}) {
  const all = caseAll(c), prim = caseOrgs(c);
  for (const l of c.les || []) { const g = typeof l.at === 'string' && LM_ORG(l.at); if (g) prim.add(g); }
  for (const k of Object.keys(c.org || {})) if (Object.keys(c.org[k]).length) prim.add(k);
  // gut findings: inflammation, ischaemia, tumour, real dilatation and a focal narrowing (transition point) are primary;
  // a long, mildly collapsed stretch downstream of an obstruction is only context
  for (const f of c.fx || []) { const a = C.U_OF[f.from] ?? f.from, b = C.U_OF[f.to] ?? f.to, amt = f.amt ?? 1;
    const key = ([3, 5].includes(f.type) || (f.type === 2 && (f.amt ?? 1) >= 0.4)) || (f.type === 1 && amt >= 0.8) || (f.type === 6 && (amt >= 0.8 || b - a < 0.06));
    if (key) for (let u = a; u <= b + 1e-6; u += 0.01) prim.add(orgAtU(Math.min(u, b))); }
  if (!prim.size) for (const o of all) prim.add(o);
  // frame on the lesions and structures that carry the diagnosis; organ-wide changes (e.g. a big spleen in cirrhosis) stay in view but do not widen the shot
  const fr = new Set(caseOrgs(c));
  for (const l of c.les || []) { const g = typeof l.at === 'string' && LM_ORG(l.at); if (g) fr.add(g); }
  for (const f of c.fx || []) { const a = C.U_OF[f.from] ?? f.from, b = C.U_OF[f.to] ?? f.to; if (([3, 5].includes(f.type) || (f.type === 2 && (f.amt ?? 1) >= 0.4)) || (f.type === 1 && (f.amt ?? 1) >= 0.8) || (f.type === 6 && b - a < 0.06)) for (let u = a; u <= b + 1e-6; u += 0.01) fr.add(orgAtU(Math.min(u, b))); }
  if (!fr.size) for (const o of prim) fr.add(o);
  const inner = (c.les || []).some(l => ['mass', 'abscess', 'stones', 'cbdstone', 'clot', 'tvein', 'blood'].includes(l.t) && typeof l.at === 'string' && /^(seg|liv|hilum|gb|p[hbtnu]|spl)/.test(l.at));
  C.setGlass(inner || c.glass || UI.glassUser || false);
  const ctx = new Set([...all, ...[...prim].flatMap(o => NEI[o] || [])].filter(o => !prim.has(o)));
  if (UI.caseFade === false || !(prim.size || (c.keys || []).length)) { C.setFocus(null); return; }
  setHidden((VIEWS[c.view]?.hide || []).filter(o => !prim.has(o) && !fr.has(o)));   // keep the view's see-through cuts unless they would hide the finding
  C.setFocus([...prim, ...ctx], c.keys || [], {mode:'hide', ghost:[...ctx], outline:opt.outline === false ? [] : inner || c.glass ? (c.keys || []) : [...prim, ...(c.keys || [])]});
  if (frame) { if (c.fl) C.frameOn([], [], c.dir, 4); else C.frameCase({regions:(c.hl || []).filter(r => !/artery|vein|duct|trunk|plexus/i.test(r)), ranges:caseRanges(c), keys:c.keys || [], orgs:[...fr]}, c.dir, c.pad || 1.25, c.minR || ([...fr].some(o => o === 'liv' || o === 'sto') ? 6 : 4.5)); }
}
// where a slice shows this case: its lesion, the named region, else the middle of the organ it is about
function cutSpot(c) {
  const l = UI.case === c && UI.lesLab?.[0]?.c || (c.hl || []).map(h => S.rc[h]?.c).find(Boolean); if (l) return l;
  for (const o of [...caseOrgs(c), ...Object.keys(c.org || {}), ...caseAll(c)]) { const g = S.org[o]?.mesh?.geometry; if (!g) continue; if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.getCenter(new C.THREE.Vector3()).toArray(); }
  return null;
}
function caseTour(step) {
  const c = UI.case; if (!c) return; const L = UI.lesLab || [], d = DEPTH[c.id];
  $$('#ctour [data-t]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === step));
  if (step === 0) { $('#cutK').value = ''; $('#cutK').onchange(); C.setGlass(UI.glassUser || false); UI.pin = null; goView(c.view || 'abd'); caseFocus(c, true); look(`<b>Where:</b> ${esc([...(c.hl || []), ...(c.keys || [])].join(', ') || 'see the highlighted organs')}. Glowing parts are involved; the rest is faded. ${esc(c.sum)}`); }
  if (step === 1) { $('#cutK').value = ''; $('#cutK').onchange(); caseFocus(c, false); C.setGlass(true); const t = L[0]; if (t) { C.framePoint(t.c, Math.min(9, t.r * 2.2), [t.c[0] * 0.03, 0.2, 1]); UI.pin = [t.key, t.c]; } else if ((c.hl || [])[0] && S.rc[c.hl[0]]) { const r = S.rc[c.hl[0]]; C.framePoint(r.c, 6, [r.c[0] * 0.03, 0.2, 1]); UI.pin = [c.hl[0], r.c]; }
    look(`<b>Close-up:</b> ${esc(c.find.slice(0, 3).join('; '))}.`); }
  if (step === 2) { const t = cutSpot(c); C.setFocus(null); setHidden([]); C.setGlass(false); if (t) { $('#cutK').value = 'ax'; $('#cutK').onchange(); const R = cutRange('ax'); $('#cutP').value = clamp((t[1] - 0.6 - R[0]) / (R[1] - R[0]), 0, 1); $('#cutP').oninput(); C.flyTo([t[0] * 0.4, t[1] - 2, t[2] - 1.5], [t[0] * 0.4, t[1] + 34, t[2] + 13], 900); S.focusR = 0; UI.pin = L[0] ? [L[0].key, L[0].c] : UI.pin; }
    look(`<b>In slice:</b> a cut straight across the body at the level of the problem, like one CT slice, with every organ shown solid. ${c.img && IMG[c.img] ? 'Compare with the real image in the case panel.' : ''}`); }
  if (step === 3) look(`<b>Mechanism:</b> ${esc(d?.p || c.pearl)}`);
}
UI.txVisual = (k, p) => {
  const c = UI.case; if (!c) return; const tx = TX[k];
  const scopeFor = ['egd', 'egdtx', 'evl', 'ercp', 'ercpstent', 'egdremove'];
  if (scopeFor.includes(k)) { C.addDevice('scope', DEV.scope); setTimeout(() => C.removeDevice('scope'), 4000); }
  if (tx.dev) C.addDevice(tx.dev, DEV[tx.dev]);
  const keep = l => { S.lesions = S.lesions.filter(x => x !== l); };
  const relist = f => { const ls = S.lesions.filter(f); C.clearLesions(); ls.forEach(l => C.addLesion(l)); };
  if (['evl', 'egdtx', 'embolize', 'blakemore', 'tips', 'egd'].includes(k) && S.jet) S.jet.on = false;
  if (k === 'evl') relist(l => l.t !== 'varices');
  if (k === 'blakemore') C.addDevice('mtube', DEV.mtube);
  if (k === 'tips') { C.addDevice('tips', DEV.tips); tweenAsc((S.ascites || 0) * 0.5, 6000); }
  if (k === 'ltp') { C.addDevice('para', DEV.para); tweenAsc(Math.min(S.ascites || 0, 0.15), 5000); }
  // drugs that slow bleeding: the jet weakens over a few seconds rather than vanishing (octreotide, terlipressin, PPI, TXA do not stop a spurting vessel on their own)
  if (['octreo', 'terli', 'ppi'].includes(k) && S.jet?.on) S.jet.k = Math.max(0.35, (S.jet.k ?? 1) * 0.6);
  if (k === 'ercp') { relist(l => l.t !== 'cbdstone'); C.addDevice('ercpstent', DEV.ercpstent); }
  if (k === 'ercpstent') C.addDevice('ercpstent', DEV.ercpstent);
  if (k === 'chcy') C.addDevice('chcy', DEV.chcy);
  if (k === 'perc') C.addDevice(c.id === 'abscess' ? 'ldrain' : 'pdrain', c.id === 'abscess' ? DEV.ldrain : DEV.pdrain);
  if (k === 'lapchole') { relist(l => !(l.t === 'stones' && /gb/.test(l.at))); S.hidden.add('gb'); C.applyLayers(); }
  if (k === 'appy') { relist(l => l.key !== 'Inflamed appendix'); S.hidden.add('app'); C.applyLayers(); }
  if (['repair', 'detorsion', 'hernia', 'egdremove', 'lap', 'distpanc', 'hhrepair', 'airenema', 'ladd', 'silo', 'tefrepair'].includes(k)) relist(l => !['perf', 'tear', 'twist', 'hernia', 'mass'].includes(l.t) || (l.t === 'mass' && !/bolus|Button|gallstone/i.test(l.key)));
  if (k === 'lap' && c.id === 'gsileus') relist(l => l.key !== 'Gallstone in the ileum');
  if (['heparin', 'revasc'].includes(k)) relist(l => l.t !== 'clot' && l.t !== 'tvein');
  if (k === 'ngt' || k === 'rtube' || k === 'detorsion' || k === 'neostig' || k === 'colodecomp') S.fx.forEach(f => { if (f.type === 1) f.amt *= 0.6; });
  if (k === 'lactulose' || k === 'albumin' || k === 'terli') C.GU.uJaund.value *= 0.9;
  // inflammation, ischaemia, bleeding and dilation settle as the plan progresses
  // ...gradually, over a few seconds, the way a real response unfolds, instead of jumping
  tweenFx((c.fx || []).map(f => ({...f, amt:f.amt * (1 - 0.75 * p)})), 3500);
  for (const [ok, vals] of Object.entries(c.org || {})) { const v2 = {}; for (const [n, x] of Object.entries(vals)) v2[n] = n === 'uSc' ? 1 + (x - 1) * (1 - 0.3 * p) : ['uA', 'uB'].includes(n) ? x * (1 - 0.6 * p) : x; tweenOrgan(ok, v2, 3500); }
};
let fxTw = 0, ascTw = 0; const orgTw = {};
const ease = k => k * k * (3 - 2 * k);
function tweenFx(target, ms) {
  const from = (S.fx || []).map(f => ({...f})), t0 = performance.now(), id = ++fxTw;
  const stepF = () => { if (id !== fxTw) return; const k = ease(Math.min(1, (performance.now() - t0) / ms));
    C.setFx(target.map((f, i) => ({...f, amt:(from[i]?.amt ?? f.amt) + (f.amt - (from[i]?.amt ?? f.amt)) * k}))); if (k < 1) requestAnimationFrame(stepF); };
  stepF();
}
function tweenAsc(to, ms) { const a = S.ascites || 0, t0 = performance.now(), id = ++ascTw; const st = () => { if (id !== ascTw) return; const k = ease(Math.min(1, (performance.now() - t0) / ms)); C.setAscites(a + (to - a) * k); if (k < 1) requestAnimationFrame(st); }; st(); }
function tweenOrgan(ok, vals, ms) {
  const u = C.orgU(ok); if (!u) return C.setOrgan(ok, vals); const from = {}; for (const n of Object.keys(vals)) from[n] = u[n]?.value ?? vals[n];
  const t0 = performance.now(), id = orgTw[ok] = (orgTw[ok] || 0) + 1;
  const st = () => { if (orgTw[ok] !== id) return; const k = ease(Math.min(1, (performance.now() - t0) / ms)), v = {}; for (const [n, x] of Object.entries(vals)) v[n] = from[n] + (x - from[n]) * k; C.setOrgan(ok, v); if (k < 1) requestAnimationFrame(st); }; st();
}
function renderCaseList() {
  const el = $('#caselist'); if (!el) return;
  el.innerHTML = GROUPS.map(g => { const cs = CASES.filter(c => c.g === g); return `<details class="grp"${cs.some(c => c.id === UI.caseId) ? ' open' : ''}><summary>${esc(g)} <span class="small">(${cs.length})</span></summary><div class="list">${cs.map(c => `<button class="btn" data-c="${c.id}" aria-pressed="${c.id === UI.caseId}">${esc(c.n)}<small>${esc(c.sum)}</small></button>`).join('')}</div></details>`; }).join('');
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { loadCase(b.dataset.c); const p = $('#p-cases'); p.scrollTop = 0; if (innerWidth <= 960) $('#casebox').scrollIntoView({block:'start', behavior:'smooth'}); });
}
function renderCase() {
  const el = $('#casebox'), c = UI.case; if (!el) return;
  if (!c) { el.innerHTML = ''; return; }
  const ul = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  el.innerHTML = `<h2>${esc(c.n)}</h2><p>${esc(c.story)}</p>${c.tx ? `<button class="btn sm jumptx" id="jumptx" style="margin:0 0 8px;padding:.3em .75em;font-size:.85em" title="Skip the reading and go straight to treating this patient">🎯 Jump to treat</button>` : ''}
    <div id="tlbox"></div>
    <h3>Views</h3><div class="steps" id="ctour"><button class="btn sm" data-t="0">1 Where</button><button class="btn sm" data-t="1">2 Close-up</button><button class="btn sm" data-t="2">3 Inside / slice</button><button class="btn sm" data-t="3">4 Mechanism</button><button class="btn sm" id="cFade" aria-pressed="${UI.caseFade !== false}">Fade the rest</button></div>
    <div class="bar"><button class="btn sm" id="cView">Show the problem</button>${c.tx ? '<button class="btn sm go" id="cTreat">Treat this patient</button>' : ''}<button class="btn sm" id="cNorm">Normal anatomy</button></div>
    ${DEPTH[c.id] ? `<h3>Mechanism</h3><p>${esc(DEPTH[c.id].p)}</p>` : ''}<h3>Findings</h3>${ul(c.find)}<h3>Tests</h3>${ul(c.dx)}<h3>Management</h3>${ul(c.mgmt)}<div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div>${DEPTH[c.id]?.s ? `<p class="credit"><b>Checked against:</b> ${esc(DEPTH[c.id].s)}</p>` : ''}
    ${c.img && IMG[c.img] ? `<figure class="cimg"><img src="${esc(IMG[c.img].src)}" alt="${esc(IMG[c.img].cap)}" loading="lazy"><figcaption>${esc(IMG[c.img].cap)} · <a href="${esc(IMG[c.img].page)}" target="_blank" rel="noopener">${esc(IMG[c.img].credit)}</a></figcaption></figure>` : ''}`;
  $('#cView').onclick = () => caseTour(1);
  $$('#ctour [data-t]').forEach(b => b.onclick = () => caseTour(+b.dataset.t));
  $('#cFade').onclick = () => { UI.caseFade = UI.caseFade === false; $('#cFade').setAttribute('aria-pressed', UI.caseFade !== false); caseFocus(c); };
  $('#cNorm').onclick = () => loadCase(null);
  const t = $('#cTreat'); if (t) t.onclick = () => { selTab('treat'); document.dispatchEvent(new CustomEvent('treatcase', {detail:c.id})); };
  UI.tlRender?.(c);
  { const jb = $('#jumptx'); if (jb) jb.onclick = () => { selTab('treat'); document.dispatchEvent(new CustomEvent('treatgo', {detail:c.id})); }; }
}

// ---------------- explore ----------------
function renderExplore() {
  const el = $('#p-exp');
  const groups = {}; for (const [k, v] of Object.entries(INFO)) if (v.g !== 'Disease') (groups[v.g] ||= []).push(k);
  el.innerHTML = `<h2>Explore the digestive system</h2><p class="small">Tap anything on the model for an info card (drag it by its title bar, resize it from the corner). The card flies to the best view. Skin starts off; use the tools under the view for slices, see-through organs and liver segments.</p>
    <input type="search" id="xq" placeholder="Find a structure (e.g. ampulla, caudate, Treitz)" aria-label="Find a structure"><div id="xres" class="list"></div>
    <h3>Layers</h3><div id="layers"></div>
    <h3>Gut wall up close</h3><p class="small">Cross-sections of every part of the tube with each layer and cell type labeled.</p><button class="btn" id="xWall">Open the gut wall cross-sections</button>
    <h3>All structures</h3>${Object.entries(groups).map(([g, ks]) => `<details class="grp"><summary>${esc(g)} <span class="small">(${ks.length})</span></summary><div class="list">${ks.map(k => `<button class="btn sm" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div></details>`).join('')}
    <h3>Color key</h3><div class="legend"><span><i style="background:#b0201a"></i>Arteries</span><span><i style="background:#7d4a96"></i>Portal veins</span><span><i style="background:#3c4f9c"></i>Systemic veins</span><span><i style="background:#6fa23a"></i>Bile ducts</span><span><i style="background:#f2d27a"></i>Pancreatic and salivary ducts</span><span><i style="background:#ff9a60"></i>Sphincters</span></div>
    <p class="credit">3D organs: BodyParts3D (Database Center for Life Science, CC BY-SA 2.1 JP). Mouth glands, pharynx, bile ducts, portal and hepatic veins, gut artery branches, sphincters, omentum and ligaments are drawn to fit the real organs and are approximate. Teaching model, not for clinical decisions.</p>`;
  $('#xWall').onclick = () => openWall('jej');
  const lay = $('#layers');
  for (const l of C.LAYERS) { const d = document.createElement('label'); d.className = 'chk'; d.innerHTML = `<input type="checkbox" ${S.layer[l.id] ? 'checked' : ''}> ${esc(l.name)}`; d.querySelector('input').onchange = e => C.setLayer(l.id, e.target.checked); lay.appendChild(d); }
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => infoCard(b.dataset.k));
  const all = [...new Set([...Object.keys(INFO), ...S.regions])];
  $('#xq').oninput = e => { const q = e.target.value.trim().toLowerCase(); const r = $('#xres'); if (!q) { r.innerHTML = ''; return; }
    const hits = SMARTFIND.rank(q, all, k => (INFO[k]?.d || '') + ' ' + (INFO[k]?.g || ''), k => k).slice(0, 14);
    r.innerHTML = hits.length ? hits.map(k => `<button class="btn sm" data-k="${esc(k)}">${esc(k)}${INFO[k]?.g ? `<small>${esc(INFO[k].g)}</small>` : ''}</button>`).join('') : '<p class="small">No match.</p>';
    r.querySelectorAll('[data-k]').forEach(b => b.onclick = () => infoCard(b.dataset.k)); };
}

// ---------------- exam: review and questions ----------------
function renderExam() {
  const el = $('#p-exam');
  el.innerHTML = `<h2>Questions</h2><div class="seg" id="exSeg"><button class="btn" data-m="rev" aria-pressed="true">Review</button><button class="btn" data-m="q" aria-pressed="false">Questions</button></div><div id="exRev"></div><div id="exQ" style="display:none"></div>`;
  $('#exRev').innerHTML = `<p class="small">Quick review of every condition in the simulator: the key findings, tests, management and a pearl. Tap "Open case" to see it on the model.</p>` +
    GROUPS.map(g => `<details class="grp"><summary>${esc(g)}</summary>${CASES.filter(c => c.g === g).map(c => `<div class="rev"><h4>${esc(c.n)}</h4><p class="small">${esc(c.sum)}</p><p><b>Look for:</b> ${esc(c.find.slice(0, 3).join('; '))}</p><p><b>Tests:</b> ${esc(c.dx.join('; '))}</p><p><b>Treat:</b> ${esc(c.mgmt.join('; '))}</p><div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div><button class="btn sm" data-c="${c.id}">Open case</button></div>`).join('')}</details>`).join('');
  $('#exRev').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { loadCase(b.dataset.c); selTab('cases'); });
  $$('#exSeg .btn').forEach(b => b.onclick = () => { $$('#exSeg .btn').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#exRev').style.display = b.dataset.m === 'rev' ? '' : 'none'; $('#exQ').style.display = b.dataset.m === 'q' ? '' : 'none'; });
  initQuiz($('#exQ'));
}
function renderImages() {
  const el = $('#p-img');
  el.innerHTML = `<h2>Real images</h2><p class="small">CT, MRI, ultrasound, X-ray, endoscopy and histology from open-access case reports (CC BY). Tap a picture to open its case or structure.</p>` +
    Object.entries(IMG).map(([k, im]) => { const c = CASES.find(x => x.img === k); const s = Object.entries(INFO).find(([, v]) => v.img === k)?.[0];
      return `<figure class="cimg"><img src="${esc(im.src)}" alt="${esc(im.cap)}" loading="lazy" data-c="${c?.id || ''}" data-k="${esc(s || '')}" style="cursor:pointer"><figcaption>${esc(im.cap)} · <a href="${esc(im.page)}" target="_blank" rel="noopener">${esc(im.credit)}</a>${c ? ` · case: ${esc(c.n)}` : ''}</figcaption></figure>`; }).join('');
  el.querySelectorAll('img').forEach(i => i.onclick = () => { if (i.dataset.c) { loadCase(i.dataset.c); selTab('cases'); } else if (i.dataset.k) infoCard(i.dataset.k); });
}

// ---------------- tabs, full view, boot ----------------
function selTab(id) { $$('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.p === id)); $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + id)); if (document.body.classList.contains('full')) document.body.classList.add('drawer'); }
$$('.tab').forEach(t => t.onclick = () => selTab(t.dataset.p));
$('#bbig').onclick = () => { const f = document.body.classList.toggle('full'); $('#bbig').setAttribute('aria-pressed', f); document.body.classList.remove('drawer'); setTimeout(() => goView(curView, true), 80); };
$('#bmenu').onclick = () => document.body.classList.add('drawer');
$('.dx').onclick = () => document.body.classList.remove('drawer');
function showErr(m) { const el = $('#err'); el.style.display = 'block'; el.textContent = 'Something went wrong while loading: ' + m; }
addEventListener('error', e => showErr(e.message)); addEventListener('unhandledrejection', e => showErr(e.reason?.message || e.reason));
async function boot() {
  C.init(stage); initDevBest();
  await C.load(p => { $('#lbar').style.width = Math.round(p * 100) + '%'; });
  $('#load').style.display = 'none';
  initTimeline(UI, id => DEPTH[id]); Object.assign(UI, {caseFocus, caseTour, look, goView, VIEWS, DEV});
  buildTools(); renderExplore(); renderCaseList(); renderExam(); renderImages(); initTreat(UI);
  C.on('frame', updLabels); C.on('frame', dt => C.heartBeat(dt, UI.arrest ? 0 : vitNow.hr));
  const q = new URLSearchParams(location.search);
  if (q.get('case')) loadCase(q.get('case')); else { goView(q.get('view') || 'abd'); UI.setVitals(NORMAL); }
  if (q.get('tab')) selTab(q.get('tab'));
  if (q.get('info')) infoCard(q.get('info'));
  if (q.get('see')) { C.setSee(+q.get('see')); }
  window.__sim = {C, UI, loadCase, goView, infoCard}; import('./bodymap.js?v=978').catch(e => console.warn('bodymap', e));
}
boot().catch(e => showErr(e.message || e));

// ---------------- 🎬 Step by step (shared walkgen.js + casewalk.js): every step animates and moves the 3D view ----------------
{
  const setup = () => {
    if (!window.WalkGen) return setTimeout(setup, 300);
    // the cut step (../cutstep.js): the axial slice of the case, with every structure on the cut face named
    let see0 = null;   // the muscle wall comes on for the cut, so the organs lie in a closed belly (not the skin: its fat would fill the slice and hide them)
    const cutHere = c => { caseTour(2); if (!S.cut) return; if (see0 === null) see0 = [S.layer.wall]; S.layer.wall = true; C.applyLayers(); const q = cutSpot(c), at = S.cut.pos; UI.pin = null;
      window.CutStep.show({id:c.id, ax:'y', at, p:[q[0] * 0.6, at, q[2]], R:16, marks:(UI.lesLab || []).filter(l => Math.abs(l.c[1] - at) < 2.5).slice(0, 2).map(l => [l.key, [l.c[0], at, l.c[2]]])}); };
    const uncut = () => { if (see0 !== null) { S.layer.wall = see0[0]; see0 = null; C.applyLayers(); } return !!window.CutStep?.off(); };
    const cutLeave = () => { if (uncut() && UI.case) caseTour(0); };
    window.__WALKACT ||= {labels:kind => kind === 'cut' && window.CutStep ? window.CutStep.labels() : []};
    window.WalkGen.setup({sim:'digestive', host:'#casebox > h2', current:() => UI.caseId, get:id => caseById(id),
      pics:c => window.StepScan?.pics([IMG[c.img]]),
      norm:c => ({sc:c.sc, title:c.n, story:c.story, v:{hr:c.v?.hr, sbp:c.v?.sbp, dbp:c.v?.dbp, rr:c.v?.rr, spo2:c.v?.spo2, temp:c.v?.t},
        mech:[DEPTH[c.id]?.p || '', c.sum].filter(Boolean).join(' '), find:c.find || [], signs:c.find || [], dx:c.dx || [],
        labs:Object.entries(c.lab || {}), pearl:c.pearl, after:c.g2 || {},
        tx:(c.tx?.steps || []).map(s => s.filter(k => TX[k])).filter(s => s.length).map(s => ({n:TX[s[0]].n, why:TX[s[0]].why || '', k:s[0], more:s.length > 1 ? ' At the same step: ' + s.slice(1).map(k => (window.TXFIT?.[c.id]?.[k]?.[0]) || TX[k].n).join('; ') + '.' : ''})).map(t => ({...t, why:t.why + t.more}))}),
      tune:(steps, c, raw) => { if (window.CutStep && raw && (raw.les?.length || cutSpot(raw))) window.CutStep.add(steps, raw.id, {d:'The 3D body is cut straight across at the level of the problem and seen from above. You see what lies around it: the muscle wall of the belly, the solid organs, the bowel cut open, the spine, and the vessels in front of it. Skin and fat are left out so the organs stay in view. Turn it to look at the cut from other angles.', key:['muscle', 'organ', 'gut', 'bone', 'vein']}); },
      unfollow:cutLeave, close:cutLeave,
      sync:(sy, c) => {
        if (UI.caseId !== c.id) return; if (sy.k === 'cut') { cutHere(c); return; } uncut();
        if (sy.k === 'wide') caseTour(0);
        else if (sy.k === 'cause') caseTour(1);
        else if (sy.k === 'test') caseTour(2);
        else if (sy.k === 'organ') { caseTour(1); C.setGlass(false); const t = (UI.lesLab || [])[0]; if (t) C.framePoint(t.c, Math.min(12, t.r * 3.4), [-0.75, 0.35, 0.7]); const nb = [...(c.hl || []), ...(c.keys || [])].join(', '); look(nb ? `<b>The organ and its neighbors:</b> ${esc(nb)}.` : '<b>The organ on its own.</b> Turn it to see every side.'); }
        else if (sy.k === 'find') { caseTour(0); const t = (UI.lesLab || [])[(sy.i || 0) % Math.max(1, (UI.lesLab || []).length)]; if (t) { C.framePoint(t.c, Math.min(14, t.r * 4.2), [0.5, 0.15, 1]); UI.pin = [t.key, t.c]; } }
        else if (sy.k === 'tx') { caseTour(1); if (sy.tx && UI.txVisual) try { UI.txVisual(sy.tx, 1); } catch (e) {} }
        else caseTour(0);
      }});
  };
  setup();
}
