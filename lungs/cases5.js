// More lung cases (2026-12-21, round 5): tracheostomy emergencies, a gap in the airway problems group. A fresh
// tracheostomy that falls out, a blocked tracheostomy, and the bleed from a tracheostomy that can kill in minutes.
// Same format as cases.js (see the comment there); added to CASES by cases.js.
// US English and US units throughout. Guidance used: National Tracheostomy Safety Project emergency algorithms
// (McGrath et al., Anaesthesia 2012, updated resources 2023), AAO-HNS clinical consensus statement on tracheostomy care
// (2013), Grant et al. on tracheo-innominate artery fistula (review, 2019).
const RUL = 0, RML = 1, RLL = 2, LUL = 3, LLL = 4;
export const MORE5 = [

{id:'trach-disp', grp:'Airway and ventilator problems (DOPE)', t:'Day 4 tracheostomy: the tube has come out', view:'front',
  sum:'A 67-year-old retired electrician had a percutaneous tracheostomy 4 days ago, after 12 days on the ventilator for pneumonia. He has COPD and a BMI of 36. During a turn for a bed bath, the ventilator starts alarming and his saturation drops.',
  exam:['Ventilator: pressure support 10, PEEP 5, FiO2 40%. Exhaled volume alarm, almost no returned volume', 'No capnography waveform. SpO2 84% and falling, HR 128, BP 152/88', 'The flange sits lifted off the neck; the neck around the stoma is swelling and crackles under the fingers (air in the tissues)', 'A suction catheter will not pass down the tube. He is mouthing words and his chest barely moves'],
  cxr:'Not needed and not safe to wait for: no capnography waveform means the tube is not in the trachea until proven otherwise.',
  labs:'Last ABG (before the turn): pH 7.38, PaCO2 52, PaO2 78 on FiO2 40%.',
  pat:{age:67, sex:'M', ht:175, wt:110, sedation:0.2, C:0.05, R:10, anxiety:0.7, HR0:66, VCO2:220, MAP0:106, PP:52},
  start:{intubated:true, trach:true, ett:{pos:'out', size:8}, vent:{VT:450, RR:14, PEEP:5, FiO2:40}}, vs:{posture:'semi', dev:{trach:true}, emph:0.4},
  dx:{displaced:true, trachOut:true, copd:true}, img:'dope',
  key:['bvm', 'reintubate'],
  harm:{suction:'The catheter will not pass because the tube is in the neck tissues, not the trachea. Stop and treat it as displaced.',
    sedate:'More sedation without a working airway stops the breathing he still has.',
    paralyse:'Paralysis without a secured airway removes his own breathing: a cannot-oxygenate emergency.',
    advance:'Pushing a displaced tube further in a fresh tract makes a false passage in front of the trachea.'},
  pearls:['Fresh tracheostomy (under about 7 days): the tract between skin and trachea has not formed. A tube that slips out usually lies in the tissues in front of the trachea (a false passage): air goes into the neck, not the lungs. Do NOT blindly push it back in.',
    'Emergency steps (National Tracheostomy Safety Project): call for help; high-flow oxygen to BOTH the face and the stoma; check for a capnography waveform; remove any speaking valve or inner cannula; try to pass a suction catheter. If it will not pass, deflate the cuff. If still not better, remove the tube.',
    'Then oxygenate: bag-mask from above with the stoma covered, or a small face mask or pediatric mask over the stoma. Secure the airway by oral intubation with an uncut tube advanced past the stoma (if the upper airway is normal), or a small tube or bougie through the stoma by someone experienced.',
    'Prevention: a bed-head sign saying when and how the trach was placed, whether the upper airway can be intubated, and the tube size; two people for every turn; check flange ties (one finger under them); keep spare tubes (same size and one smaller), obturator and suction at the bedside.',
    'Laryngectomy patients are different: the stoma is the only airway (the trachea is sewn to the skin). Oxygen to the face does nothing; everything goes through the neck.']},

{id:'trach-block', grp:'Airway and ventilator problems (DOPE)', t:'Blocked tracheostomy: thick secretions, rising pressures', view:'front',
  sum:'A 72-year-old woman with Guillain-Barré syndrome has had a tracheostomy for 3 weeks and rests on the ventilator at night. Her humidifier was turned off during transport to a scan. Over the last hour her secretions have become thick and she is restless.',
  exam:['Ventilator: volume control, VT 400, RR 16, PEEP 5, FiO2 35%. Peak 46 cmH2O, plateau 17 cmH2O (big gap)', 'SpO2 87%, HR 118, RR 30 (fighting the ventilator), BP 160/90', 'Coarse noise over the trachea; the suction catheter stops at 12 cm', 'Tube in place: flange flat against the neck, capnography waveform present but small and shark-fin shaped'],
  cxr:'Unchanged lungs: the problem is inside the tube.',
  labs:'ABG: pH 7.29, PaCO2 58, PaO2 62. Hemoglobin 10.8 g/dL.',
  pat:{age:72, sex:'F', ht:160, wt:64, sedation:0.3, C:0.05, secretions:0.85, anxiety:0.6, nm:0.6, HR0:110, shunt:0.35, MAP0:119, PP:55},
  start:{intubated:true, trach:true, ett:{obst:0.7, size:7}, vent:{VT:400, RR:16, PEEP:5, FiO2:35, Plim:50}}, vs:{posture:'semi', dev:{trach:true}, muc:[0, 0, 0, 0, 0, 0.7, 0.6, 0.9]},
  dx:{obst:true, secretions:true, trachBlock:true}, img:'dope',
  key:['bvm', 'suction'],
  harm:{paralyse:'Treats the pressure alarm, not the plug, and removes her own effort to breathe around it.',
    ctubeR:'Plateau is normal: this is resistance in the tube, not a pneumothorax.',
    alb:'This is not bronchospasm: the wheeze-like noise is in the tube.'},
  pearls:['High peak with a normal plateau means resistance: in a tracheostomy that is usually a plug of dried secretions in the inner cannula.',
    'Order of moves: remove the inner cannula first (most blocks are in it and come out with it); then pass a suction catheter. If it still will not pass, deflate the cuff; if still blocked, change the whole tube (in a mature tract over about 7 days this is usually straightforward).',
    'Humidification is part of the airway: the nose and throat normally warm and wet the air, and a tracheostomy bypasses them. Heated humidifier or a heat and moisture exchanger every time, including transport.',
    'A shark-fin capnography trace means the expiratory flow is obstructed; a flat trace means no ventilation at all (tube out or completely blocked).']},

{id:'trach-bleed', grp:'Airway and ventilator problems (DOPE)', t:'Bleeding tracheostomy: tracheo-innominate artery fistula', view:'front',
  sum:'A 54-year-old woman (school bus driver) had a surgical tracheostomy 9 days ago after a stroke. Yesterday the nurse noted a teaspoon of bright red blood on suctioning that stopped by itself. Now bright red blood is pulsing out around the tube and up the tube.',
  exam:['SpO2 86% on trach mask 50%, HR 136, BP 84/50, RR 32', 'Pulsatile bright red bleeding around the stoma and from the tube; the tube pulses in time with the heartbeat', 'Blood suctioned from both main bronchi', 'The tube sits low on the neck, close to the top of the sternum'],
  cxr:'Not needed before acting. Later: patchy opacities in both lower lobes from aspirated blood.',
  labs:'Hemoglobin 7.4 g/dL (was 10.9 yesterday). Platelets 210 ×10³/µL, INR 1.1. Type and crossmatch sent; massive transfusion protocol activated.',
  pat:{age:54, sex:'F', ht:166, wt:72, shunt:0.31, Hb:7.4, MAP0:60, HR0:125, preload:0.2, secretions:0.85, drive:1.6, anxiety:0.7, sedation:0.2, PP:50, RR0:20, co2set:36, now:[32,0.4]},
  start:{intubated:true, trach:true, ett:{cuff:0.6, size:8}, vent:{VT:420, RR:18, PEEP:5, FiO2:50}},
  vs:{posture:'semi', dev:{trach:true}, les:[{lobe:RLL, dir:[-0.4, -0.2, -0.8], r:4, ty:2}, {lobe:LLL, dir:[0.4, -0.2, -0.8], r:3.4, ty:2}], muc:[0, 0, 0.5, 0, 0.5, 0.7, 0.6, 0.6]},
  dx:{hemoptysis:{side:0}, tif:true}, img:'hemoptysis',
  key:['cuff', 'blood', 'reintubate', 'bronch'],
  harm:{heparin:'Anticoagulation during an arterial bleed.', niv:'The airway is already a tube full of blood: a mask does nothing here.',
    txa:'Tranexamic acid does not stop a hole in an artery. It is not wrong to give, but it is not the treatment.'},
  pearls:['Tracheo-innominate artery fistula: the tube tip or cuff erodes through the front wall of the trachea into the innominate (brachiocephalic) artery, which crosses in front of the trachea at about the 9th to 12th ring. It occurs in under 1% of tracheostomies, most often 1 to 3 weeks after placement, and is fatal in most cases without surgery.',
    'A "sentinel bleed" (a small bleed that stops by itself) comes before the massive bleed in about half of patients: any bright red bleed after day 3 needs urgent bronchoscopy by someone ready to act.',
    'Risk: a low tracheostomy (below the 3rd or 4th ring), high cuff pressure, a long tube that angles its tip into the front wall, neck extension, steroids and infection.',
    'Immediate steps: overinflate the cuff (often up to 50 mL) to press on the artery: this controls about 85% of bleeds. If it fails, intubate from above with the cuff below the bleeding point, remove the tracheostomy tube and press the artery against the back of the sternum with a finger through the stoma (Utley maneuver). Then emergency sternotomy or endovascular stent; massive transfusion meanwhile.']}
];
