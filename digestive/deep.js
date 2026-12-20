// Deep anatomy and physiology for the digestive simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Gut wall plan and enteric nervous system', {aka: ['Enteric nervous system', 'Gut wall', 'Interstitial cells of Cajal', 'Submucosal plexus'],
 sum: 'From oesophagus to anus the gut wall has the same four layers and its own "second brain" of about 500 million neurons.',
 groups: [
 ['Layers', [
  p('Mucosa', 'Epithelium, lamina propria and muscularis mucosae.', 'Absorbs, secretes and forms the barrier.', 'Ulcers breach the muscularis mucosae; erosions do not. Early cancers confined to the mucosa can be removed endoscopically.'),
  p('Submucosa', 'Connective tissue with larger vessels, lymphatics and Meissner plexus.', 'Carries blood and lymph; houses glands in the oesophagus and duodenum.', 'Varices run in the submucosa; submucosal invasion of cancer raises lymph node risk.'),
  p('Muscularis propria', 'Inner circular and outer longitudinal smooth muscle with Auerbach plexus between.', 'Peristalsis and mixing.', 'Achalasia and Hirschsprung disease come from loss of myenteric neurons.'),
  p('Serosa or adventitia', 'Mesothelium-covered serosa on intraperitoneal gut; adventitia on oesophagus, parts of duodenum, ascending and descending colon and rectum.', 'Outer covering.', 'No serosa on the oesophagus: leaks and cancers spread into the mediastinum readily.'),
 ]],
 ['Nerves and pacemakers', [
  p('Myenteric (Auerbach) plexus', 'Between circular and longitudinal muscle along the whole gut.', 'Controls motility.', 'Destroyed in achalasia and Chagas disease; absent in a segment in Hirschsprung disease.'),
  p('Submucosal (Meissner) plexus', 'In the submucosa, mostly small and large intestine.', 'Controls secretion and local blood flow.', 'Cholera toxin and VIPoma drive massive secretory diarrhoea through this system.'),
  p('Interstitial cells of Cajal', 'Pacemaker cells in the muscle layers.', 'Make slow waves that set the maximum contraction rate.', 'Origin of gastrointestinal stromal tumours (GIST, KIT positive).', 'Stomach 3/min, duodenum 12/min, ileum 8 to 9/min'),
  p('Extrinsic gut innervation', 'Vagus and pelvic splanchnics (parasympathetic, "rest and digest"); thoracic and lumbar splanchnics via coeliac, superior and inferior mesenteric ganglia (sympathetic).', 'Speed up or slow down the enteric system.', 'Visceral pain is poorly localised by embryological origin: foregut epigastric, midgut periumbilical, hindgut suprapubic. Appendicitis pain starts periumbilical then moves to the right iliac fossa when the parietal peritoneum is irritated.'),
 ]],
 ]});

add('Swallowing and the pharynx', {aka: ['Pharynx', 'Swallowing', 'Dysphagia', 'Deglutition'],
 sum: 'Swallowing is a precisely timed reflex that closes the airway for less than a second while food passes. Many ICU patients lose it.',
 groups: [
 ['Phases', [
  p('Oral phase', 'Voluntary: tongue forms a bolus and pushes it back.', 'Prepares and starts the swallow.', 'Facial and tongue weakness after stroke; dry mouth from anticholinergics.'),
  p('Pharyngeal phase', 'Reflex via IX and X to the medullary swallowing centre: soft palate seals the nose, larynx rises and moves forward, epiglottis tips over, vocal cords close, UES opens.', 'Moves the bolus past the airway.', 'Post-extubation dysphagia is common after more than 48 hours of intubation: screen before oral intake. Silent aspiration has no cough.', 'Pharyngeal transit under 1 second'),
  p('Oesophageal phase', 'Primary peristalsis down the oesophagus with LES relaxation; secondary peristalsis clears what is left.', 'Delivers the bolus to the stomach.', 'Achalasia: LES fails to relax; diffuse spasm; scleroderma weakens the lower two thirds.', 'Peristaltic wave about 3 to 5 cm/s'),
 ]],
 ['Pharyngeal anatomy', [
  p('Pharyngeal constrictors', 'Superior, middle and inferior constrictor muscles overlapping like stacked cups.', 'Squeeze the bolus downwards.', 'Zenker diverticulum herniates through Killian dehiscence between the parts of the inferior constrictor.'),
  p('Upper oesophageal sphincter', 'Cricopharyngeus muscle at C6.', 'Keeps air out of the oesophagus and stops reflux into the throat.', 'Narrowest point of the gut; common site of food bolus and button battery impaction.'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Gastric acid and secretion', {kind: 'phys', aka: ['Gastric acid', 'Acid secretion', 'Proton pump', 'Intrinsic factor'],
 sum: 'The stomach makes 1.5 to 2.5 litres of juice a day, pH as low as 1, controlled by nerves, gastrin and histamine.',
 groups: [
 ['Mechanisms', [
  p('Proton pump (H+/K+ ATPase)', 'In parietal cell canaliculi; final step of acid secretion.', 'Pumps H+ out in exchange for K+.', 'Proton pump inhibitors block it irreversibly; give before meals. Stress ulcer prophylaxis in ICU for coagulopathy or prolonged ventilation; PPIs raise C. difficile and pneumonia risk.', 'Gastric pH 1 to 3'),
  p('Three stimuli of acid', 'Acetylcholine (vagus, M3), gastrin (G cells, CCK2) and histamine (ECL cells, H2).', 'Work together; histamine amplifies the others.', 'H2 blockers (famotidine) block histamine. Zollinger-Ellison syndrome (gastrinoma) causes multiple ulcers and diarrhoea.'),
  p('Phases of secretion', 'Cephalic (sight, smell, vagus, about 30 percent), gastric (distension, peptides, about 60 percent), intestinal (small amount).', 'Prepare the stomach and then switch it off.', 'Somatostatin and low antral pH switch off gastrin (negative feedback); atrophic gastritis gives high gastrin.'),
  p('Alkaline tide and vomiting', 'Each H+ secreted puts one HCO3 into the blood.', 'Balanced later by pancreatic bicarbonate secretion.', 'Vomiting or NG suction loses HCl: hypochloraemic metabolic alkalosis with hypokalaemia (via aldosterone and bicarbonaturia).'),
  p('Intrinsic factor', 'Glycoprotein from parietal cells.', 'Binds vitamin B12 for absorption in the terminal ileum.', 'Pernicious anaemia (autoantibodies) and gastrectomy cause B12 deficiency: macrocytic anaemia, subacute combined degeneration of the cord.'),
  p('Gastric mucosal barrier', 'Mucus and bicarbonate gel, tight junctions, prostaglandins and mucosal blood flow.', 'Protects the stomach from its own acid.', 'NSAIDs block prostaglandins; H. pylori damages the barrier; shock lowers mucosal flow (stress ulceration).'),
 ]],
 ]});

add('Digestion and absorption', {kind: 'phys', aka: ['Digestion', 'Absorption', 'Malabsorption', 'Fat absorption', 'Micelles'],
 sum: 'Food is broken into small molecules by enzymes from the mouth, stomach, pancreas and brush border, and absorbed mostly in the jejunum.',
 groups: [
 ['Nutrients', [
  p('Carbohydrate digestion', 'Salivary and pancreatic amylase to oligosaccharides; brush border lactase, sucrase and maltase to monosaccharides.', 'Glucose and galactose enter by SGLT1 (with sodium); fructose by GLUT5; all leave by GLUT2.', 'Oral rehydration solution uses SGLT1: glucose pulls sodium and water in even in cholera. Lactase deficiency causes osmotic diarrhoea.'),
  p('Protein digestion', 'Pepsin in the stomach; trypsin, chymotrypsin, elastase and carboxypeptidases from the pancreas (activated by enterokinase); brush border peptidases.', 'Amino acids and small peptides absorbed by specific carriers.', 'Enteral feeds can be polymeric or peptide-based for poor digestion.'),
  p('Fat digestion and micelles', 'Pancreatic lipase with colipase splits triglycerides; bile salts form micelles; enterocytes rebuild triglycerides into chylomicrons into lacteals.', 'Absorbs fat and fat-soluble vitamins A, D, E, K.', 'Steatorrhoea in pancreatic insufficiency or cholestasis; vitamin K deficiency lengthens INR. Medium-chain triglycerides go straight to portal blood without micelles.'),
  p('Iron absorption', 'Duodenum: Fe3+ reduced to Fe2+, enters via DMT1, leaves via ferroportin, controlled by hepcidin.', 'Matches absorption to need.', 'Inflammation raises hepcidin and blocks iron absorption (anaemia of inflammation): IV iron works where oral does not.', 'About 1 to 2 mg absorbed per day'),
  p('Vitamin B12 and bile salt absorption', 'Terminal ileum (B12-intrinsic factor receptor, bile salt transporter).', 'Recycle bile and absorb B12.', 'Ileal resection over 100 cm causes bile acid loss with fatty diarrhoea and B12 deficiency; smaller resections cause bile acid diarrhoea.'),
 ]],
 ['Water and electrolytes', [
  p('Daily GI fluid load', 'Diet plus saliva, gastric juice, bile, pancreatic juice and intestinal secretions.', 'Most is reabsorbed in the small bowel, the rest in the colon.', 'High-output stoma or fistula losses quickly cause dehydration, low sodium, magnesium and acute kidney injury.', 'About 8 to 9 L enters; about 100 to 200 mL lost in stool'),
  p('Colonic water and sodium absorption', 'ENaC and short-chain fatty acid-linked absorption in the colon.', 'Absorbs about 1.5 L/day, up to about 4 to 5 L/day if needed.', 'Diarrhoea follows when small bowel output overwhelms colonic capacity. Colon secretes potassium: big diarrhoea causes hypokalaemia and normal-gap acidosis.'),
  p('Secretory vs osmotic diarrhoea', 'Secretory: chloride secretion via CFTR (toxins, VIP); osmotic: unabsorbed solute (laxatives, lactose, sorbitol, enteral feeds).', 'Different patterns.', 'Stool osmotic gap = 290 minus 2 x (Na + K): under 50 secretory, over 100 osmotic. Secretory continues when fasting.'),
 ]],
 ]});

add('Gut hormones', {kind: 'phys', aka: ['Gastrin', 'CCK', 'Secretin', 'GLP-1', 'Ghrelin', 'Motilin', 'Incretin'],
 sum: 'Enteroendocrine cells scattered through the gut lining make up the largest endocrine organ in the body.',
 groups: [
 ['Hormones', [
  p('Gastrin', 'G cells in the antrum and duodenum; released by peptides, distension and vagal GRP.', 'Stimulates acid (via ECL histamine) and gastric mucosal growth.', 'High with PPIs, atrophic gastritis and gastrinoma.'),
  p('Cholecystokinin (CCK)', 'I cells in duodenum and jejunum; released by fat and protein.', 'Contracts the gallbladder, relaxes the sphincter of Oddi, releases pancreatic enzymes, slows gastric emptying, satiety.', 'Fatty meals trigger biliary colic. Prolonged fasting (TPN) stops CCK and causes biliary sludge.'),
  p('Secretin', 'S cells in the duodenum; released by acid.', 'Pancreatic and biliary bicarbonate secretion; lowers acid.', 'Secretin is used in pancreatic function testing and MRCP.'),
  p('GLP-1 and GIP (incretins)', 'L cells in ileum and colon (GLP-1); K cells in duodenum (GIP).', 'Boost glucose-dependent insulin release, slow emptying, reduce appetite.', 'Oral glucose releases more insulin than IV glucose (incretin effect). GLP-1 agonists (semaglutide) slow gastric emptying: aspiration risk at anaesthesia.'),
  p('Motilin and ghrelin', 'Motilin from duodenal M cells in fasting; ghrelin from gastric fundus.', 'Motilin drives the migrating motor complex; ghrelin signals hunger and releases GH.', 'Erythromycin acts on motilin receptors: prokinetic for feed intolerance in ICU (low dose, short courses).'),
  p('Somatostatin', 'D cells throughout the gut and pancreas.', 'Universal brake on gut hormones, secretion and splanchnic blood flow.', 'Octreotide lowers portal pressure in variceal bleeding and treats carcinoid symptoms and high-output fistulae.'),
 ]],
 ]});

add('Gut motility', {kind: 'phys', aka: ['Peristalsis', 'Migrating motor complex', 'Gastric emptying', 'Ileus', 'Vomiting', 'Defecation'],
 sum: 'Coordinated contractions mix and move contents, and a fasting "housekeeper" wave sweeps the gut clean between meals.',
 groups: [
 ['Patterns', [
  p('Peristalsis', 'Contraction above and relaxation below a bolus (law of the intestine), coordinated by the myenteric plexus.', 'Moves contents forward.', 'Opioids reduce peristalsis and increase tone: constipation and ileus; methylnaltrexone blocks gut mu receptors only.'),
  p('Segmentation', 'Alternating ring contractions without forward movement.', 'Mixes chyme with enzymes.', 'Main pattern after meals in the small bowel.'),
  p('Gastric emptying', 'Antral pump against the pylorus; liquids first, solids ground to under 2 mm; fat, acid and calories slow it via duodenal feedback.', 'Delivers chyme at a controlled rate.', 'Delayed in diabetes, critical illness, opioids, high glucose. Gastric residual volumes over about 500 mL may prompt prokinetics or post-pyloric feeding.', 'Liquids half-emptied in about 20 minutes; solids 1 to 2 hours'),
  p('Migrating motor complex', 'Cycle of quiet, irregular, then intense contractions every 90 to 120 minutes during fasting.', 'Sweeps debris and bacteria from the small bowel.', 'Loss of the MMC contributes to small intestinal bacterial overgrowth.'),
  p('Postoperative ileus', 'Temporary inhibition of motility after surgery from sympathetic reflexes, inflammation and opioids.', 'Small bowel recovers in hours, stomach in 1 to 2 days, colon in 3 to 5 days.', 'Early feeding, mobilisation, opioid sparing and correcting potassium help.'),
 ]],
 ['Reflexes', [
  p('Vomiting reflex', 'Inputs from the chemoreceptor trigger zone (area postrema), vagal gut afferents, vestibular system and cortex converge on the medullary vomiting centre.', 'Expels toxic contents.', 'Ondansetron (5-HT3) for chemo and gut input; metoclopramide and haloperidol (D2) for the trigger zone; cyclizine and scopolamine for vestibular; dexamethasone and NK1 blockers add effect.'),
  p('Gastrocolic reflex', 'Stomach distension increases colonic motility.', 'Urge to pass stool after meals.', 'Used in bowel regimens; exaggerated in irritable bowel syndrome.'),
  p('Defecation reflex', 'Rectal stretch relaxes the internal sphincter (rectoanal inhibitory reflex); voluntary external sphincter and puborectalis relaxation with abdominal straining.', 'Controlled emptying.', 'Absent rectoanal reflex in Hirschsprung. Spinal cord injury causes neurogenic bowel needing a scheduled regimen; straining (Valsalva) can trigger syncope and raises ICP.'),
 ]],
 ]});

add('Liver functions', {kind: 'phys', aka: ['Liver function', 'Bilirubin', 'Ammonia', 'Urea cycle', 'Drug metabolism', 'Albumin synthesis'],
 sum: 'The liver makes proteins, stores and releases fuel, detoxifies drugs and ammonia, and makes bile. Each liver test reflects one of these jobs.',
 groups: [
 ['Making and storing', [
  p('Protein synthesis', 'Albumin, clotting factors (all but VIII and vWF), transport proteins, acute phase proteins, thrombopoietin.', 'Keeps oncotic pressure, clotting and transport.', 'INR rises in hours to days in acute liver failure (factor VII half-life about 6 hours); albumin falls slowly (half-life about 20 days) and also with inflammation.', 'Albumin 35 to 50 g/L'),
  p('Glucose control', 'Stores glycogen, breaks it down and makes new glucose from lactate, amino acids and glycerol.', 'Keeps blood glucose up between meals.', 'Acute liver failure causes hypoglycaemia: check glucose hourly. Lactate clearance falls, so lactate rises.', 'Glycogen store about 100 g, used up in about 24 hours of fasting'),
  p('Lipid and ketone metabolism', 'Makes cholesterol, lipoproteins, bile acids and ketones.', 'Fuel for brain and muscle in fasting.', 'DKA: insulin lack plus glucagon drives hepatic ketone production.'),
 ]],
 ['Clearing', [
  p('Bilirubin metabolism', 'Haem from old red cells to unconjugated bilirubin (albumin-bound), taken up by hepatocytes, conjugated by UGT1A1, excreted in bile, turned into urobilinogen by gut bacteria.', 'Removes haem breakdown products.', 'Unconjugated rise: haemolysis, Gilbert syndrome. Conjugated rise: hepatitis, cholestasis, obstruction (dark urine, pale stools). Jaundice visible over about 40 to 50 micromol/L.', 'Total bilirubin under 21 micromol/L (1.2 mg/dL)'),
  p('Ammonia and the urea cycle', 'Gut bacteria and amino acid breakdown make ammonia; periportal hepatocytes turn it into urea; perivenous hepatocytes make glutamine.', 'Detoxifies nitrogen.', 'Liver failure or portosystemic shunts let ammonia reach the brain: astrocyte glutamine swelling, encephalopathy, cerebral oedema (arterial ammonia over 150 to 200 micromol/L is high risk). Lactulose and rifaximin lower gut ammonia.'),
  p('Drug metabolism', 'Phase 1 (cytochrome P450 oxidation, CYP3A4 handles about half of drugs) and phase 2 (conjugation with glucuronide, sulphate, glutathione).', 'Makes drugs water-soluble for excretion.', 'Paracetamol overdose exhausts glutathione so NAPQI kills zone 3 cells: N-acetylcysteine replaces glutathione. CYP inducers (rifampicin, phenytoin, carbamazepine) and inhibitors (azoles, macrolides, amiodarone) cause interactions.'),
  p('Liver enzyme patterns', 'ALT and AST from hepatocytes; ALP and GGT from bile ducts.', 'Show the type of injury.', 'Very high ALT (over 1000): ischaemic hepatitis, paracetamol, viral. AST over 2 times ALT: alcohol. Cholestatic pattern: high ALP and GGT. R ratio (ALT/ULN divided by ALP/ULN) over 5 hepatocellular, under 2 cholestatic.'),
 ]],
 ]});
})();
// Real images this simulator already ships, reused for the new topics (organparts.js resolves PARTS_ALIAS).
window.PARTS_ALIAS = Object.assign(window.PARTS_ALIAS || {}, {
"gut-wall-plan-and-enteric-nervous-system-serosa-or-adventitia": "oesophagus-adventitia-no-serosa",
"gut-wall-plan-and-enteric-nervous-system-myenteric-auerbach-plexus": "oesophagus-myenteric-auerbach-plexus",
"swallowing-and-the-pharynx-upper-oesophageal-sphincter": "oesophagus-upper-oesophageal-sphincter",
"gut-hormones-gastrin": "stomach-g-cells"
});
