# Dose and threshold check of the longer side texts, 2026-12-30

Each number was compared with the text of a source that was opened: the NIH DailyMed drug label (dm.sh) or a guideline or review on PubMed Central (g.sh). Not a clinician review.
Tools here: `bash dm.sh "drug" 'regex' [n] [window] [title filter]`, `bash g.sh PMCnnn 'regex'`, `python3 claims.py <sim>` (run from the repo root; create `.cache/pmc` and `.cache/dm` first).

## Changed because the source said something else
- Kidney, rejection: antithymocyte globulin 1.5 mg/kg for 5 to 14 days -> 7 to 14 days (label).
- Kidney, water balance: desmopressin in diabetes insipidus -> 2 to 4 mcg a day in one or two doses (label wording).
- Kidney, infection: ciprofloxacin 500 mg twice a day 5 to 7 days -> 250 mg for 3 days (bladder), 500 mg for 7 days (kidney) (label).
- Lungs, sedation: midazolam 1 to 5 mg an hour -> 1 to 7 (label: 0.02 to 0.10 mg/kg/h).
- Heart, pulmonary edema: nitroglycerin start 10 to 20 mcg a minute -> 5 to 20 (PMC9278720).
- Heart, heart attack: clopidogrel 600 mg -> 300 to 600 mg (label says 300; 600 is the catheter-lab practice, guideline not opened).
- Brain, swelling: mannitol 0.5 to 1 g/kg over 15 to 20 min -> 0.25 to 1 g/kg over about 30 min (label); sodium limit "155 to 160" -> 155 (PMC7272487 targets 145 to 155).
- Digestive, fatty liver: resmetirom 80 to 100 mg -> 80 mg, 100 mg from 100 kg (label).
- Digestive, enzymes: added the label limit 2,500 lipase units/kg per meal, 10,000 per day.

## Confirmed, guideline or review on PubMed Central
ICP 22 and CPP 60 (PMC6863785, PMC5700862); 23.4% saline 30 mL (PMC7272487); lorazepam 0.1 mg/kg max 4 mg, levetiracetam 60, valproate 40, fosphenytoin 20 mg/kg (PMC8484257); SAH systolic 160, nimodipine 60 mg every 4 h (PMC10499704); alteplase 0.9 and tenecteplase 0.25 mg/kg, BP 185/110 (PMC13900149); nicardipine 5 to 15 mg/h, clevidipine 1 to 2 mg/h, MAP down 25% in the first hour (PMC7577644); hyperkalemia: calcium, insulin 5 units with 25 g glucose, albuterol 10 mg (PMC7448835); diltiazem 0.25 mg/kg (PMC9773285); furosemide 2.5 times the home dose (PMC8712839); urine sodium 50 to 70 at 2 h (PMC11455821); no nitrates 24 to 48 h after PDE-5 drugs (PMC9278720); dopamine more arrhythmias (PMC10492962); sepsis MAP 65, 30 mL/kg, hydrocortisone 200 mg/day, vasopressin at norepinephrine 0.25 to 0.5 (PMC8486643); septic shock lactate above 2 (PMC4910392); ARDS 4 to 8 mL/kg and plateau below 30 (PMC10870893); DKA potassium below 3.5: replace first (PMC13284666).

## Confirmed, NIH DailyMed label
tenecteplase (max 25 mg stroke, 50 mg heart attack); lorazepam 4 mg; fosphenytoin 15 to 20 mg PE/kg; nimodipine 60 mg every 4 h; nicardipine 5 mg/h up to 15; clevidipine 1 to 2 mg/h; donepezil 5 then 10 mg; ticagrelor 180 then 90 twice a day; prasugrel 60 then 10, not after stroke or TIA; adenosine 6 mg; amiodarone 150 mg over 10 min; diltiazem 0.25 mg/kg then 5 to 15 mg/h; metoprolol 5 mg IV; apixaban 2.5 mg rule, 10 mg twice a day 7 days then 5; lisinopril 5 mg after MI; furosemide 20 to 40 mg IV, not faster than 4 mg/min; mannitol in-line filter; carbidopa/levodopa 25/100 three times a day; magnesium 4 to 6 g then 1 to 2 g/h (eclampsia); labetalol 20, then 40 to 80 every 10 min, max 300; enoxaparin 40 mg daily and 1 mg/kg every 12 h; heparin 5,000 units every 8 to 12 h; rivaroxaban 15 mg twice a day 21 days then 20; ceftriaxone 1 to 2 g a day; vasopressin 0.01 to 0.07 units/min in septic shock; argatroban 2 mcg/kg/min; esmolol 500 mcg/kg then 50 to 200; budesonide (Tarpeyo) 16 mg 9 months; sparsentan 200 then 400; desmopressin 0.3 mcg/kg; hydroxyurea start 15 mg/kg; vitamin K 2.5 to 10 mg; protamine max 50 mg; emicizumab with aPCC above 100 U/kg/24 h; acetylcysteine 150 mg/kg over 1 h; semaglutide 0.25 mg weekly for 4 weeks; cabergoline 0.25 mg twice weekly start; baclofen 5 mg three times a day up to 80; tizanidine start 2 mg; alendronate 70 mg weekly; zoledronic acid 5 mg yearly; denosumab 60 mg every 6 months, 120 mg every 4 weeks; allopurinol start 100 mg, max 800; methotrexate 7.5 mg weekly; dantrolene 2.5 mg/kg; deflazacort 0.9 mg/kg; oxytocin 10 to 40 units infusion; ephedrine 5 to 10 mg; dexamethasone 10 mg then 4 mg every 6 h; morphine 0.1 mg/kg; pantoprazole 40 mg up to 8 weeks; nitrofurantoin 100 mg every 12 h; nifedipine capsule bitten and swallowed.

## Confirmed in the second pass
Pneumonia: amoxicillin 1 g three times a day, doxycycline 100 mg twice a day, ceftriaxone 1 to 2 g with azithromycin 500 mg a day, CURB-65 parts (PMC6812437). Fulminant C. difficile: vancomycin 500 mg four times a day with metronidazole 500 mg IV every 8 h (PMC10852128). Albumin 1.5 g/kg day 1 and 1 g/kg day 3 (PMC11643133). Octreotide 50 mcg then 50 mcg/h up to 5 days (PMC4851858). DKA insulin 0.1 unit/kg/h (PMC13284666). Labels: calcitonin 4 units/kg every 12 h; lanreotide 90 mg every 4 weeks; semaglutide 1 to 2 mg weekly; tirzepatide start 2.5 mg; fentanyl 50 to 100 mcg; levothyroxine 1.6 mcg/kg.
Label differs, left: methimazole 10 to 30 mg a day (label 15 to 60 mg in 3 doses).

## Marked on the page
Every close-up whose text holds one of the doses below now shows "Not yet checked against a source: ..." (unconfirmed.lst + marks.mjs, 67 close-ups). Remove the line there once a source confirms the dose.

## Text follows usual guideline practice, label differs (left as it is)
- Nitrofurantoin 5 days and trimethoprim-sulfamethoxazole 3 days (labels: 7 days; 10 to 14 days).
- Dobutamine start 2 to 5 mcg/kg/min (label: start 0.5 to 1, usual 2 to 20). Norepinephrine 0.05 mcg/kg/min start (label: 8 to 12 mcg/min, then 2 to 4).
- Metolazone 2.5 to 5 mg with furosemide (label 5 to 20 mg alone). Allopurinol raised every 2 to 4 weeks (label weekly). Propofol 5 to 50 mcg/kg/min, dexmedetomidine 0.2 to 0.7 up to 1.5.

## Not confirmed (source not reachable or passage not found)
Brain and heart: 3% saline dose; CO2 30 to 35 mmHg in herniation; systolic limits by age in head injury; alteplase 10% bolus and 100 mg over 2 h in lung clot; aspirin 162 to 325 mg; atropine 1 mg up to 3 mg; epinephrine 2 to 10 mcg/min; dopamine 5 to 20; pulsus paradoxus above 10 mmHg; magnesium 2 g for torsades; potassium above 4 in long QT; heparin 80 then 18 units/kg; milrinone.
Lungs: phenylephrine 100 mcg; fentanyl 25 to 100 mcg/h; dexamethasone 20/10 mg in ARDS; albuterol, ipratropium and steroid doses in asthma and COPD; betamethasone 12 mg twice.
Vessels: hydrocortisone timing rule; LDL and Lp(a) goals; colchicine 0.5 mg; ezetimibe effect; tenecteplase 30 to 50 mg by weight with half dose from 75; fentanyl; prednisone taper in giant cell arteritis; argatroban 0.5 to 1.2 in liver disease.
Kidney: albuterol 10 to 20 mg; furosemide stress test; diuretic equivalents; ketorolac 15 to 30 mg; dialysis potassium bath and fluid removal 13 mL/kg/h; 3% saline 100 to 150 mL; steroid schemes in nephrotic syndrome and vasculitis; tolvaptan 45/15; bicarbonate in tubular acidosis; fludrocortisone.
Blood: PCC doses; caplacizumab; vitamin B12; iron doses and Ganzoni formula; rasburicase; opioid doses in sickle cell crisis; tranexamic acid 2 g; ATRA 45 mg/m2; HLH drugs; factor VIIa 90 mcg/kg; potassium replacement rates.
Digestive: carvedilol; acetaminophen limits and two-bag plan; steroid doses in colitis; azathioprine.
Hormones: methimazole, propranolol, hydrocortisone stress doses, pheochromocytoma blockers, vitamin D, octreotide LAR, pegvisomant, dextrose.
Nerves: IVIG 2 g/kg; pyridostigmine; prednisone 1,250 mg; nitroglycerin paste, captopril; gabapentin and pregabalin ranges; amitriptyline, duloxetine.
Bones: diclofenac gel, naproxen; vancomycin 15 to 20 mg/kg; colchicine 1.8 mg; prednisone thresholds.
Reproductive: folic acid 400 mcg; phenylephrine; methylergonovine 0.2 mg and carboprost 0.25 mg schedules; hydralazine 5 to 10 mg; nifedipine 10 to 20 mg; betamethasone; tadalafil 48 h; letrozole 2.5 to 7.5 mg; IUD and implant durations.
Also not checked: lab normal ranges and percentages that are not trial results.

Not reachable from here: NIH Bookshelf (StatPearls), ahajournals.org, professional.heart.org.
