// Heart sounds and murmurs. Web Audio synthesis driven by the same beats as the ECG and the 3D heart,
// so S1 follows the QRS and S2 comes as the aortic valve shuts at the end of the T wave.
// Every case has a sound profile; the five listening areas weight each sound the way they do on a real chest.
// Teaching model: shapes, timing and the effect of breathing and manoeuvres are right; the timbre is synthetic.

export const SITES = {
  aortic:{short:'A', sn:'Aortic', name:'Aortic area', where:'2nd intercostal space, right sternal border', pos:[-3.7, 4.5, 7.3]},
  pulm:{short:'P', sn:'Pulmonic', name:'Pulmonic area', where:'2nd intercostal space, left sternal border', pos:[-0.1, 4.5, 7.4]},
  erb:{short:'E', sn:"Erb's", name:"Erb's point", where:'3rd intercostal space, left sternal border', pos:[0, 2.1, 7.6]},
  tric:{short:'T', sn:'Tricuspid', name:'Tricuspid area', where:'4th to 5th intercostal space, left lower sternal border', pos:[-0.5, -1.5, 7.6]},
  mitral:{short:'M', sn:'Mitral', name:'Mitral area (apex)', where:'5th intercostal space, mid-clavicular line', pos:[5.3, -3.5, 6.5]},
};
const XY = {aortic:[0, 0], pulm:[2, 0], erb:[2, 1.2], tric:[2, 2.6], mitral:[4.6, 3.3]};
const W = {s1:{aortic:.5, pulm:.55, erb:.8, tric:1, mitral:1}, a2:{aortic:1, pulm:.85, erb:.85, tric:.5, mitral:.5}, p2:{aortic:.12, pulm:1, erb:.6, tric:.28, mitral:.06},
  lv:{aortic:.08, pulm:.1, erb:.3, tric:.4, mitral:1}, rv:{aortic:.08, pulm:.2, erb:.6, tric:1, mitral:.25}, rub:{aortic:.4, pulm:.6, erb:.9, tric:1, mitral:.55},
  os:{aortic:.35, pulm:.5, erb:.75, tric:.9, mitral:.9}, ec:{aortic:1, pulm:.6, erb:.6, tric:.5, mitral:.85}, mc:{aortic:.2, pulm:.25, erb:.45, tric:.6, mitral:1},
  pv:{aortic:.8, pulm:.6, erb:.7, tric:.6, mitral:1}, hum:{aortic:.75, pulm:.75, erb:.85, tric:.9, mitral:1}};
const near = (at, site) => { const a = XY[at], b = XY[site]; return Math.exp(-((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / (2 * 1.6 * 1.6)); };

// lesions: shape, pitch, loudest area, radiation and how manoeuvres change them (+1 louder, -1 softer)
export const LES = {
  as:{k:'sem', p:'harsh', at:'aortic', name:'Aortic stenosis', shape:'harsh crescendo-decrescendo (diamond) systolic ejection murmur', rad:'radiates to both carotids', man:{valsalva:-1, stand:-1, squat:1, handgrip:-1}},
  hcm:{k:'sem', p:'harsh', at:'erb', name:'HCM (LVOT obstruction)', shape:'harsh crescendo-decrescendo systolic murmur', rad:'does not radiate to the carotids', man:{valsalva:1, stand:1, squat:-1, handgrip:-1}},
  mr:{k:'holo', p:'blow', at:'mitral', name:'Mitral regurgitation', shape:'blowing holosystolic murmur that runs from S1 into S2', rad:'radiates to the left axilla', man:{handgrip:1, squat:1, valsalva:-1, stand:-1}},
  amr:{k:'acute', p:'blow', at:'mitral', name:'Acute mitral regurgitation', shape:'early systolic decrescendo murmur, often soft because the LA pressure rises fast', rad:'radiates to the axilla or the back', man:{handgrip:1, valsalva:-1}},
  tr:{k:'holo', p:'blow', at:'tric', insp:1, name:'Tricuspid regurgitation', shape:'blowing holosystolic murmur that gets louder when breathing in (Carvallo sign)', rad:'heard at the lower left sternal border', man:{valsalva:-1, squat:1}},
  vsd:{k:'holo', p:'harsh', at:'tric', name:'Ventricular septal defect / rupture', shape:'harsh, loud holosystolic murmur, often with a thrill', rad:'radiates across the chest to the right', man:{handgrip:1, squat:1, valsalva:-1}},
  ar:{k:'early', p:'high', at:'erb', name:'Aortic regurgitation', shape:'high-pitched blowing early diastolic decrescendo murmur', rad:'best sitting up, leaning forward, breath held out', man:{handgrip:1, squat:1, lean:1, valsalva:-1, stand:-1}},
  ms:{k:'mdr', p:'low', at:'mitral', name:'Mitral stenosis', shape:'opening snap, then a low-pitched mid-diastolic rumble with presystolic accentuation (if in sinus rhythm)', rad:'very localized: use the bell, patient rolled onto the left side', man:{lld:1, squat:1, valsalva:-1}},
  mvp:{k:'late', p:'blow', at:'mitral', name:'Mitral valve prolapse', shape:'mid-systolic click, then a late systolic murmur', rad:'apex', man:{valsalva:1, stand:1, squat:-1, handgrip:1}},
  flow:{k:'sem', p:'soft', at:'pulm', name:'Flow murmur', shape:'soft, short early-to-mid systolic ejection murmur from high flow', rad:'no radiation; S2 normal', man:{valsalva:-1, squat:1}},
  pr:{k:'early', p:'high', at:'pulm', insp:1, name:'Pulmonary regurgitation (Graham Steell)', shape:'high-pitched early diastolic murmur after a loud P2', rad:'left upper sternal border, louder breathing in', man:{}},
};
export const MAN = {
  none:{name:'Normal breathing', txt:''},
  valsalva:{name:'Valsalva (strain)', txt:'Straining cuts venous return, so the heart fills less. Most murmurs get softer. HCM gets louder (a smaller LV pulls the mitral leaflet into the outflow tract) and the MVP click comes earlier.'},
  stand:{name:'Stand up', txt:'Standing pools blood in the legs: less preload. Like Valsalva, HCM and MVP get louder or longer; most others soften.'},
  squat:{name:'Squat', txt:'Squatting squeezes blood back to the heart and raises afterload. Most murmurs get louder; HCM softens and the MVP click moves later.'},
  handgrip:{name:'Handgrip', txt:'Sustained handgrip raises afterload. Backward-leaking murmurs (MR, VSD, AR) get louder; AS and HCM get softer.'},
  lean:{name:'Sit up, lean forward', txt:'Brings the heart base closer to the chest wall: aortic regurgitation and a pericardial rub are louder. Listen with the breath held out.'},
  lld:{name:'Roll onto left side', txt:'Brings the apex to the chest wall: mitral stenosis rumble, S3 and S4 are louder. Use the bell, lightly.'},
};
// case profiles. s1/a2/p2 loudness, split mode, gallops (s3 s4, rv = right-sided), rub, muffled, LVAD hum, clicks, murmurs
const D = {s1:1, a2:1, p2:1, split:'phys', s3:0, s4:0, rv:false, rub:0, muff:0, hum:0, ec:0, mc:0, os:0, pv:0, none:false, m:[], txt:''};
const P = o => Object.assign({}, D, o);
export const PROF = {
  htnnew:P({s4:0.5, a2:1.35, txt:'Loud A2: the aortic valve snaps shut against a high pressure. A soft S4 means the left ventricle is getting stiff.'}),
  orthohypo:P({s1:0.95, txt:'Normal, rather soft sounds: the heart is healthy but half empty while standing. No murmur.'}),
  pots:P({s1:1.2, txt:'Fast and crisp, otherwise normal. A new murmur would point to another cause.'}),
  carsinus:P({txt:'Normal sounds, then silence during the pause. Listen over both carotid arteries for a bruit BEFORE any massage: a bruit means do not massage.'}),
  bav:P({ec:0.8, m:[{l:'as', g:2, pk:0.35}, {l:'ar', g:2}], txt:'Early ejection click just after S1, best at the apex and not changed by breathing. Then a short systolic murmur, and a soft early diastolic murmur from the leak: sit him up, lean forward, breath held out.'}),
  arf:P({s1:0.75, s3:0.6, m:[{l:'mr', g:3}], txt:'Soft S1 and a blowing holosystolic murmur at the apex: a leaking mitral valve. A short mid-diastolic rumble at the apex (Carey Coombs murmur) can come and go during the attack.'}),
  cpvt:P({txt:'At rest everything is normal: no murmur, no click. That is typical and is why the exercise test matters.'}),
  hlhs:P({s1:0.9, a2:0.2, p2:1.5, split:'none', s3:0.7, rv:true, txt:'Single loud S2, because only the pulmonary valve closes. A gallop and no or a very soft murmur. A quiet chest does NOT rule out serious heart disease in a newborn.'}),
  triatresia:P({p2:0.3, split:'none', m:[{l:'vsd', g:2}], txt:'Single S2 (the lung valve is too quiet to hear) and the murmur of the small ventricular hole. If the murmur disappears and the baby turns bluer, the hole is closing.'}),
  ebstein:P({split:'wide', s3:0.6, s4:0.5, rv:true, m:[{l:'tr', g:2}], txt:'Many sounds at once: widely split S1 (the big front leaflet closes late, "sail sound") and S2, gallops and a tricuspid leak that is louder on breathing in.'}),
  truncus:P({p2:0.2, a2:1.5, split:'none', ec:0.8, s3:0.5, m:[{l:'vsd', g:3}], txt:'Single loud S2 because there is only one valve, a click just before a systolic murmur, and sometimes an early diastolic murmur if the shared valve leaks.'}),
  tapvr:P({p2:1.7, s3:0.5, rv:true, txt:'Loud P2 and often no murmur at all in the blocked type. In the open type: fixed, wide split S2 and a soft flow murmur, like an atrial septal defect in a blue baby.'}),
  avcanal:P({split:'fixed', p2:1.7, s3:0.5, m:[{l:'mr', g:3}], txt:'Holosystolic murmur from the leaking shared valve and the ventricular hole, fixed split S2 and a loud P2 from high lung pressure.'}),
  pvstenosis:P({ec:0.8, p2:0.4, split:'wide', m:[{l:'flow', g:4, at:'pulm', pk:0.62, name:'Pulmonary valve stenosis', shape:'harsh, late-peaking diamond murmur, louder on breathing in'}], txt:'Click at the left upper border that gets SOFTER when breathing in: the only right-sided sound that does. Then a harsh diamond murmur, wide split S2, soft P2. Later peak and earlier click mean a tighter valve.'}),
  normal:P({txt:'Normal "lub-dub". S1 is the mitral and tricuspid valves shutting (loudest at the apex); S2 is the aortic then pulmonary valve shutting (loudest at the base). Breathing in splits S2 into A2 then P2.'}),
  antstemi:P({s1:0.75, s4:0.7, txt:'S4 gallop: the atria push against a stiff, ischemic LV. S1 is soft. A NEW murmur after MI means papillary muscle rupture (MR) or septal rupture (VSD): get an echo.'}),
  infstemi:P({s4:0.6, rv:true, txt:'Right-sided S4 from the infarcted RV, best at the lower left sternal border and louder breathing in. Clear lungs, raised JVP.'}),
  latstemi:P({s4:0.6, s1:0.85, txt:'S4 gallop from the ischemic lateral wall. A new apical holosystolic murmur would suggest papillary muscle dysfunction.'}),
  nstemi:P({s4:0.5, txt:'During ischemia an S4 may appear and disappear as the pain comes and goes.'}),
  cshock:P({s1:0.55, a2:0.6, s3:0.9, s4:0.4, m:[{l:'mr', g:2}], txt:'Soft heart sounds (weak contraction), S3 gallop (high filling pressure into a failing LV) and functional MR from the dilated, ischemic ventricle.'}),
  hypovol:P({s1:1.1, txt:'Fast, crisp sounds with no gallop: the heart is empty, not failing. Flat neck veins.'}),
  septic:P({s1:1.15, m:[{l:'flow', g:2}], txt:'Hyperdynamic heart: loud S1 and a soft systolic flow murmur from high output. No gallop early on.'}),
  tamponade:P({muff:0.8, txt:'Muffled, distant heart sounds: part of Beck\'s triad (low BP, raised JVP, muffled sounds). Check for pulsus paradoxus.'}),
  pe:P({p2:1.9, split:'wide', s4:0.5, rv:true, m:[{l:'tr', g:2}], txt:'Loud P2 and a widely split S2 (high pulmonary pressure, RV slow to empty), right-sided S4 and a soft TR murmur.'}),
  hfref:P({s1:0.7, s3:1, m:[{l:'mr', g:3}], txt:'S3 gallop ("Ken-tuck-y") at the apex from rapid filling of a dilated LV, and functional MR (the annulus is stretched). Displaced apex beat.'}),
  hcm:P({s4:0.9, m:[{l:'hcm', g:3, pk:0.55}, {l:'mr', g:1}], txt:'Harsh systolic murmur at the left sternal border that gets LOUDER with Valsalva or standing and softer with squatting or handgrip: the opposite of AS. S4 from the thick LV.'}),
  as:P({a2:0.2, split:'para', s4:0.8, ec:0.6, m:[{l:'as', g:4, pk:0.65}], txt:'Severe AS: harsh, late-peaking diamond murmur at the right upper sternal border radiating to the carotids; soft or single S2 (the stiff valve barely closes), S4. The later the peak and the softer A2, the tighter the stenosis.'}),
  ms:P({s1:1.45, os:1, p2:1.5, m:[{l:'ms', g:3}], txt:'Loud S1 (the valve is held wide open until the ventricle slams it shut), an opening snap just after S2, then a low rumble. In AF there is no presystolic accentuation (no atrial kick). Loud P2 from pulmonary hypertension.'}),
  ar:P({a2:0.7, s3:0.35, m:[{l:'ar', g:3}, {l:'flow', g:2, at:'aortic', name:'Systolic flow murmur', shape:'ejection murmur from the huge stroke volume, not stenosis'}, {l:'ms', g:1, name:'Austin Flint rumble', shape:'low mid-diastolic rumble at the apex: the regurgitant jet shakes the anterior mitral leaflet. No opening snap'}], txt:'High-pitched early diastolic decrescendo murmur down the left sternal border, best sitting forward with the breath held out; a systolic flow murmur and an apical Austin Flint rumble.'}),
  aoendo:P({s1:0.55, a2:0.6, s3:0.7, m:[{l:'ar', g:2, len:0.32, name:'Acute aortic regurgitation', shape:'SHORT, soft early diastolic murmur: the LV and aortic diastolic pressures meet quickly'}], txt:'Soft S1 (the high LV pressure shuts the mitral valve early), a short soft diastolic murmur and an S3. The quieter and shorter the murmur in acute AR, the sicker the patient.'}),
  mvp:P({m:[{l:'mvp', g:2}], txt:'Mid-systolic click, then a late systolic murmur at the apex. Stand the patient up or ask them to strain: the click moves earlier and the murmur lengthens. Squat: the click moves later.'}),
  pvt:P({pv:0.22, p2:1.5, m:[{l:'ms', g:2, name:'Obstructed prosthesis', shape:'diastolic rumble across the jammed valve'}], txt:'The crisp metallic clicks of the mechanical valve are muffled: a leaflet is stuck. New murmur, pulmonary edema.'}),
  pericarditis:P({rub:1, txt:'Pericardial friction rub: a scratchy, leathery sound with up to three parts per beat (atrial systole, ventricular systole, early diastole). Loudest at the left lower sternal border, sitting forward, breath held out. It comes and goes.'}),
  afrvr:P({s4:0, txt:'Irregularly irregular rhythm with a varying S1 (each beat fills a different amount). There is never an S4 in AF: no atrial kick.'}),
  svt:P({txt:'Very fast, regular sounds with a constant S1. Diastole is so short that S1 and S2 almost alternate evenly ("tic-tac").'}),
  vtpulse:P({s1:0.6, a2:0.6, txt:'Soft sounds with a varying S1: the atria and ventricles beat independently (AV dissociation), so sometimes the valves are wide open at contraction (loud S1, cannon A waves in the neck).'}),
  vf:P({none:true, txt:'Silence. VF produces no heart sounds and no pulse.'}),
  pea:P({none:true, txt:'Silence, even though the monitor shows an organized rhythm. That is PEA: start CPR and look for the Hs and Ts.'}),
  chb:P({s4:0.3, txt:'Slow, regular beats with an S1 that varies from beat to beat: when a P wave happens to fall just before the QRS the valves are wide open and S1 is loud ("bruit de canon").'}),
  pacefail:P({txt:'Pauses with no sounds where the pacemaker spike fails to capture: no QRS, no contraction, no S1 or S2.'}),
  hyperk:P({s1:0.9, txt:'Slow, often soft sounds. The danger is on the ECG, not at the stethoscope.'}),
  tdp:P({none:true, txt:'Almost nothing: torsades usually gives no effective output. Defibrillate if pulseless; give magnesium.'}),
  postopbleed:P({muff:0.55, s1:1.1, txt:'Fast and increasingly muffled sounds as blood collects around the heart. Falling drain output with rising CVP and falling BP means the drains are clotted: tamponade.'}),
  postopaf:P({rub:0.5, txt:'Irregular rhythm plus a soft pericardial rub: normal after the pericardium was opened at surgery.'}),
  dissection:P({m:[{l:'ar', g:3, at:'aortic'}], txt:'A new early diastolic murmur of aortic regurgitation from the torn aortic root, here loudest at the RIGHT sternal border (root dilation). Check both arm pressures.'}),
  mrpap:P({s3:0.7, s4:0.5, m:[{l:'amr', g:3}], txt:'Acute MR: an early systolic, decrescendo murmur that may be surprisingly soft (the small LA pressure rises so fast that flow stops early), with S3 and S4. Flash pulmonary edema, 3 to 5 days after an inferior MI.'}),
  vsr:P({s3:0.6, m:[{l:'vsd', g:4}], txt:'New loud, harsh holosystolic murmur at the left lower sternal border with a thrill, 3 to 5 days after MI: ventricular septal rupture. Step-up in oxygen saturation from RA to PA.'}),
  vsd:P({s3:0.5, p2:1.3, m:[{l:'vsd', g:4}], txt:'Harsh holosystolic murmur with a thrill at the lower left sternal border. The smaller the hole, the louder the jet. A murmur that fades over the years while P2 gets louder is a bad sign: lung pressure is rising toward Eisenmenger syndrome.'}),
  tr:P({s4:0, rv:true, s3:0.5, m:[{l:'tr', g:3}], txt:'Blowing holosystolic murmur at the lower left sternal border that gets louder on breathing in (Carvallo sign), plus a right-sided S3. If the leak is torrential the murmur can almost disappear because the atrium and ventricle act as one chamber.'}),
  devinfect:P({rv:true, m:[{l:'tr', g:2}], txt:'Soft murmur of tricuspid regurgitation: the lead vegetation involves the valve.'}),
  mediastinitis:P({rub:0.4, s1:1.1, txt:'Fast sounds, sometimes with a rub or a crunch in time with the heartbeat (Hamman sign: air in the mediastinum). The click with coughing is the bone, not a valve.'}),
  vasoplegia:P({s1:1.15, rub:0.25, m:[{l:'flow', g:1}], txt:'Fast, crisp sounds from a high-output, wide-open circulation. Muffled sounds would point to tamponade instead.'}),
  last:P({s1:0.55, a2:0.6, txt:'Slow, soft sounds: the drug weakens the squeeze as well as slowing conduction.'}),
  takotsubo:P({s3:0.5, s4:0.4, m:[{l:'hcm', g:2, name:'Dynamic LVOT obstruction'}], txt:'Soft S3 and S4. The hyper-contracting base can obstruct the outflow tract (a systolic murmur louder with Valsalva): avoid inotropes, give fluids.'}),
  lvad:P({s1:0.25, a2:0.15, p2:0.6, hum:1, a2why:'Soft or absent A2: the pump empties the LV, so the aortic valve barely opens', txt:'A continuous mechanical hum over the pump, loudest at the apex. Native heart sounds are faint and there is often no palpable pulse; use a Doppler MAP. A harsh, grinding or changing hum suggests pump thrombosis; silence means the pump has stopped.'}),
  ecmo:P({s1:0.4, a2:0.15, a2why:'Soft A2: the stunned LV barely opens the aortic valve against the ECMO flow', txt:'Faint native heart sounds: the stunned LV barely ejects and the aortic valve may stay shut (watch for a flat arterial line and LV distension).'}),
  aflutter:P({txt:'Fast, regular sounds at about 150 a minute (2:1 block). A heart rate stuck at 150 should make you think flutter.'}),
  wpwaf:P({s1:1.1, txt:'Very fast, irregular and varying sounds. AF down an accessory pathway; avoid AV nodal blockers.'}),
  mob2:P({txt:'Regular beats with sudden pauses where a QRS is dropped: no S1 or S2 for that beat.'}),
  wenck:P({txt:'S1 gets softer beat by beat as the PR lengthens (the valves drift closed before contraction), then a pause: a dropped beat. Group beating.'}),
  endocarditis:P({m:[{l:'tr', g:3}], rv:true, s3:0.3, txt:'Tricuspid regurgitation from the vegetation: a holosystolic murmur at the left lower sternal border that gets louder breathing in (Carvallo sign). Septic emboli go to the lungs.'}),
  hypothermia:P({s1:0.65, a2:0.7, txt:'Slow, soft, distant sounds. Handle gently: rough movement can trigger VF.'}),
  digoxin:P({txt:'Usually normal sounds with irregular beats from ectopy and block.'}),
  pah:P({p2:2.0, split:'wide', s4:0.6, rv:true, ec:0, m:[{l:'tr', g:3}, {l:'pr', g:2}], txt:'Very loud P2 (palpable), right-sided S4, TR murmur louder on inspiration and the high-pitched Graham Steell murmur of pulmonary regurgitation.'}),
  cpb:P({none:true, txt:'On full bypass the heart is arrested and empty: no heart sounds. The pump does the work.'}),
  cabg:P({rub:0.35, txt:'Normal heart sounds with a faint pericardial rub in the first days after surgery.'}),
  asystole:P({none:true, txt:'Silence. No electrical or mechanical activity.'}),
  bbccb:P({s1:0.7, a2:0.7, txt:'Slow, soft sounds: poor contraction and slow conduction.'}),
  anaphylaxis:P({s1:1.15, m:[{l:'flow', g:1}], txt:'Fast, crisp sounds from an empty, vasodilated circulation.'}),
  flash:P({a2:1.6, s3:0.7, s4:0.9, txt:'Loud A2 from the high aortic pressure, S4 from the stiff hypertensive LV and an S3 from fluid overload. Crackles throughout.'}),
  myocarditis:P({s1:0.6, s3:0.8, rub:0.3, txt:'Soft S1, S3 gallop from the failing LV, and sometimes a rub when the pericardium is inflamed too (myopericarditis).'}),
  hypok:P({txt:'Normal sounds interrupted by early ectopic beats with soft S1 and S2.'}),
  rupture:P({muff:0.7, txt:'Sudden muffled sounds as blood fills the pericardium, then electromechanical dissociation (PEA).'}),
  tca:P({s1:1.1, txt:'Fast sounds; the problem is the wide QRS and the sodium channel block.'}),
  wellens:P({txt:'Usually a normal examination: the patient is pain-free and the LV is working. That is why Wellens is so easy to miss. The diagnosis is on the ECG.'}),
  dewinter:P({s1:0.75, s4:0.7, txt:'S4 gallop and a soft S1 from the ischemic anterior wall, exactly as in an anterior STEMI, even though the ECG shows no classic ST elevation.'}),
  aivr:P({s4:0.3, txt:'Regular sounds with an S1 that varies: sinus P waves drift in and out of step with the ventricular focus, so the mitral valve is sometimes wide open when the ventricle contracts (loud S1).'}),
  mat:P({muff:0.45, p2:1.3, txt:'Irregular, fast and distant sounds: the hyperinflated lungs muffle the heart. Listen at the subxiphoid area in COPD. P2 may be loud from pulmonary hypertension.'}),
  sss:P({txt:'Listen to the pattern: a fast irregular run (AF), then silence for several seconds (the sinus pause), then slow regular beats.'}),
  brugada:P({txt:'A normal heart examination: Brugada is an electrical disease in a structurally normal heart.'}),
  constrict:P({knock:1, s4:0, muff:0.2, txt:'Pericardial knock: an early, high-pitched diastolic sound (earlier and sharper than an S3) as filling stops abruptly against the rigid pericardium. Irregular rhythm (AF is common). Look at the neck: JVP rises on inspiration (Kussmaul).'}),
  amyloid:P({s1:0.75, a2:0.8, s3:0.5, s4:0, m:[{l:'mr', g:1}, {l:'tr', g:1}], txt:'Soft sounds, often an S3 and soft AV valve regurgitation. No S4: the atria are infiltrated too and are usually fibrillating.'}),
  peripartum:P({s1:0.7, s3:1, m:[{l:'mr', g:3}], txt:'S3 gallop and functional mitral regurgitation from the dilated LV, just as in any dilated cardiomyopathy. (A soft flow murmur and an S3 can be normal in pregnancy, which is why it is missed.)'}),
  contusion:P({s1:0.85, rub:0.4, split:'wide', txt:'Tachycardia with occasional early beats (PVCs), widely split S2 from the new RBBB, and sometimes a soft rub from the bruised pericardium. A new murmur suggests valve or septal rupture.'}),
  cocaine:P({s4:0.6, a2:1.3, txt:'Fast, loud sounds (catecholamine surge), loud A2 from the high blood pressure and an S4 during ischemia.'}),
  rosc:P({s1:0.75, s3:0.4, s4:0.5, txt:'Soft S1 and gallops from the stunned ventricle. Sounds firm up as the stunning recovers.'}),
  transplant:P({split:'wide', txt:'Fast, regular sounds that hardly change with breathing or position (no autonomic input). Widely split S2 from RBBB.'}),
  asd:P({split:'fixed', p2:1.3, m:[{l:'flow', g:2, at:'pulm', name:'Pulmonary flow murmur', shape:'soft ejection murmur from extra flow through a normal pulmonary valve'}], txt:'The classic finding is a FIXED, wide split of S2: the shunt keeps right-sided filling high whether breathing in or out. The murmur is not from the hole itself (the pressure difference is small) but from extra flow across the pulmonary valve.'}),
  pmvt:P({none:true, txt:'No effective heart sounds and no pulse: polymorphic VT pumps almost nothing. Defibrillate.'}),
};
export const profileOf = id => PROF[id] || PROF.normal;
// what treatment changes at the stethoscope (matched against the treatment's label)
const TXFIX = {
  as:[[/TAVR|replace/i, {a2:0.9, split:'phys', ec:0, s4:0.3, m:[{l:'flow', g:1, at:'aortic', name:'Soft flow murmur across the new valve'}], txt:'After TAVR: the harsh AS murmur is gone, A2 is back and S2 splits normally again. A soft flow murmur across the new valve is common.'}]],
  tamponade:[[/pericardiocentesis/i, {muff:0, txt:'After pericardiocentesis the heart sounds are crisp again and the pulsus paradoxus settles.'}]],
  postopbleed:[[/evacuate|operating room/i, {muff:0, txt:'Clot evacuated: the sounds are no longer muffled.'}]],
  rupture:[[/surg|pericardiocentesis/i, {muff:0.2}]],
  pe:[[/thromboly/i, {p2:1.2, split:'phys', s4:0, m:[], txt:'After thrombolysis the RV unloads: P2 softens and the TR murmur fades.'}]],
  hfref:[[/diures/i, {s3:0.35, m:[{l:'mr', g:2}], txt:'After diuresis and afterload reduction: the S3 is fainter and the functional MR quieter as the LV shrinks.'}]],
  hcm:[[/phenylephrine|esmolol/i, {m:[{l:'hcm', g:2, pk:0.5}], txt:'Fluids, phenylephrine and a beta-blocker fill the LV and slow it: the obstruction and the murmur shrink.'}]],
  bav:[[/surgery/i, {ec:0, m:[], txt:'New valve: the click and both murmurs are gone.'}]],
  arf:[[/diuretic/i, {s3:0, m:[{l:'mr', g:2}]}], [/injection every/i, {s1:0.95, s3:0, m:[{l:'mr', g:1}], txt:'The murmur has faded. With no new attacks about half of mild leaks disappear.'}]],
  ebstein:[[/cone/i, {s3:0, s4:0, m:[], txt:'The leak and the gallop are gone. Wide splitting stays because of the right bundle branch block.'}]],
  truncus:[[/repair|nitric/i, {split:'wide', p2:1, ec:0, s3:0, m:[], txt:'Two valves again, so S2 has two parts.'}]],
  tapvr:[[/repair/i, {s3:0, p2:1.3}], [/nitric/i, {s3:0, p2:1}]],
  avcanal:[[/patches|follow/i, {split:'phys', p2:1.1, s3:0, m:[{l:'mr', g:1}], txt:'After repair: S2 splits normally. A faint murmur from the left valve is common. A growing one needs an echo.'}]],
  pvstenosis:[[/balloon|muscle/i, {p2:0.8, m:[{l:'flow', g:2, at:'pulm'}, {l:'pr', g:1}], txt:'Shorter and softer murmur. A faint early diastolic murmur is the leak that often follows a balloon.'}], [/follow/i, {ec:0, p2:0.9, split:'phys', m:[{l:'pr', g:1}], txt:'Only a faint leak is left.'}]],
  vsd:[[/patch|surg/i, {m:[], s3:0, p2:1, txt:'After patch closure the harsh murmur is gone.'}]],
  tr:[[/clip|repair/i, {m:[{l:'tr', g:1}], s3:0.2, txt:'The leak is much smaller and the murmur soft.'}]],
  vsr:[[/patch|surg/i, {m:[], s3:0.2, txt:'After surgical patch closure the harsh murmur is gone.'}], [/balloon|IABP/i, {m:[{l:'vsd', g:3}], txt:'The IABP lowers afterload so less blood crosses the defect: the murmur is a little softer.'}]],
  mrpap:[[/surg/i, {m:[{l:'amr', g:1}], s3:0.3, txt:'After urgent surgery the regurgitation is (mostly) fixed.'}]],
  dissection:[[/surg/i, {m:[], txt:'After surgical repair of the root the AR murmur is gone.'}]],
  cshock:[[/balloon|Impella/i, {s3:0.6}]],
  ms:[[/valvuloplasty/i, {s1:1.15, os:0.5, p2:1.15, m:[{l:'ms', g:1}], txt:'After valvuloplasty: the rumble is short and soft and the opening snap fainter.'}], [/replacement/i, {s1:0.6, os:0, p2:1.1, pv:1, m:[], txt:'Crisp metallic clicks of the mechanical mitral valve: closing with S1, opening just after S2. Muffled clicks would mean thrombosis.'}]],
  ar:[[/replacement/i, {a2:0.9, s3:0, m:[{l:'flow', g:1, at:'aortic'}], txt:'After valve replacement: the diastolic murmur has gone.'}]],
  aoendo:[[/replacement/i, {s1:1, a2:0.9, s3:0, m:[], txt:'After valve replacement: no diastolic murmur.'}]],
  mvp:[[/repair/i, {m:[], txt:'After repair: no click and no murmur.'}]],
  pvt:[[/thromboly/i, {pv:1, p2:1.1, m:[], txt:'Thrombus dissolved: the valve clicks are crisp again.'}]],
  pah:[[/nitric/i, {p2:1.5}]],
  constrict:[[/pericardiectomy/i, {knock:0, muff:0, txt:'After pericardiectomy the knock is gone and sinus rhythm has returned.'}]],
  asd:[[/closure/i, {split:'phys', p2:1, m:[], txt:'After closure: S2 splits normally with breathing again.'}]],
  contusion:[[/Telemetry/i, {rub:0.2}]],
  rosc:[[/Angiography/i, {s1:0.95, s3:0, s4:0.2}]],
  brugada:[[/VF at night/i, {none:true, txt:'Silence: VF.'}], [/Defibrillate/i, {}]],
  pmvt:[[/Defibrillate/i, {none:false, s4:0.5, s1:0.8, txt:'Heart sounds return with ROSC: soft S1 and an S4 from the ischemic LV.'}], [/PCI/i, {none:false, s4:0.3, txt:'Sounds back to near normal after reperfusion.'}]],
  dewinter:[[/PCI/i, {s4:0.3, s1:0.9}]],
  mat:[[/Bronchodilators|Recovery/i, {muff:0.35}]],
  antstemi:[[/PCI|stent/i, {s4:0.2, s1:0.9}]], infstemi:[[/PCI|stent/i, {s4:0.2}]], latstemi:[[/PCI|stent/i, {s4:0.2}]],
};

// ---------------------------------------------------------------- audio
let ctx = null, master = null, lp = null, comp = null, noise = null, hum = null, on = false, vol = 0.8;
let site = 'mitral', man = 'none', prof = PROF.normal, profId = 'normal';
const done = new WeakSet(), EV = [];
function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = vol; lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5000;
  comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  master.connect(lp); lp.connect(comp); comp.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  unlock();
  return true;
}
// iPhone/iPad: Web Audio is silenced by the ring/silent switch and stays suspended unless resumed inside a tap.
// Ask for the 'playback' audio session (Safari 16.4+), and on older Safari play a silent looping <audio> element,
// which moves the page into the media channel so the heart sounds play even with the phone on silent.
let tag = null;
function silentWav() {
  const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], {type:'audio/wav'}));
}
function unlock() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try { if (!tag && !navigator.audioSession) { tag = document.createElement('audio'); tag.src = silentWav(); tag.loop = true; tag.setAttribute('playsinline', ''); tag.setAttribute('x-webkit-airplay', 'deny'); }
    if (tag && on) tag.play().catch(() => {}); } catch (e) {}
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
}
// any tap or key while listening re-wakes the audio (iOS only lets a tap resume it, e.g. after the screen locked or the tab was hidden)
for (const ev of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(ev, () => { if (on && ctx) unlock(); }, {capture:true, passive:true});
function burst(T, f, q, dur, g, attack = 0.005) {
  const n = ctx.createBufferSource(); n.buffer = noise; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const gg = ctx.createGain();
  n.connect(bp); bp.connect(gg); gg.connect(master); gg.gain.setValueAtTime(0.0001, T); gg.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), T + attack); gg.gain.exponentialRampToValueAtTime(0.0001, T + dur);
  n.start(T, Math.random() * 1.6); n.stop(T + dur + 0.02);
}
function thump(T, f, dur, g, bright) {        // a heart sound: a damped low tone plus a band of noise so small speakers can play it
  if (g < 0.008) return;
  // a sine for the body of the sound plus filtered harmonics, so phone speakers (which cannot play below ~150 Hz) still carry it
  const o = ctx.createOscillator(), s = ctx.createOscillator(), lo = ctx.createBiquadFilter(), sg = ctx.createGain(), og = ctx.createGain();
  s.type = 'sawtooth'; lo.type = 'lowpass'; lo.frequency.value = 480; sg.gain.value = 0.45;
  for (const x of [o, s]) { x.frequency.setValueAtTime(f * 1.3, T); x.frequency.exponentialRampToValueAtTime(f, T + dur); }
  o.connect(og); s.connect(sg); sg.connect(lo); lo.connect(og); og.connect(master);
  og.gain.setValueAtTime(0.0001, T); og.gain.exponentialRampToValueAtTime(g, T + 0.008); og.gain.exponentialRampToValueAtTime(0.0001, T + dur);
  o.start(T); s.start(T); o.stop(T + dur + 0.02); s.stop(T + dur + 0.02);
  burst(T, bright || f * 2.4, 1.1, dur * 0.85, g * 4, 0.004);
}
const PITCH = {harsh:[220, 0.8, 7], blow:[460, 0.9, 6], high:[680, 1.0, 5], low:[110, 1.6, 13], soft:[260, 1.0, 5]};
function murmur(T0, T1, shape, pitch, g, pk) {
  if (g < 0.008 || T1 <= T0 + 0.02) return;
  const [f, q, k] = PITCH[pitch] || PITCH.harsh, A = g * k;
  const n = ctx.createBufferSource(); n.buffer = noise; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const gg = ctx.createGain();
  n.connect(bp); bp.connect(gg); gg.connect(master); const G = gg.gain, L = T1 - T0; G.setValueAtTime(0, T0);
  if (shape === 'sem') { G.linearRampToValueAtTime(A, T0 + L * (pk ?? 0.4)); G.linearRampToValueAtTime(0, T1); }
  else if (shape === 'holo') { G.linearRampToValueAtTime(A, T0 + 0.025); G.setValueAtTime(A, T1 - 0.025); G.linearRampToValueAtTime(0, T1); }
  else if (shape === 'dec') { G.linearRampToValueAtTime(A, T0 + 0.02); G.linearRampToValueAtTime(A * 0.06, T1); G.linearRampToValueAtTime(0, T1 + 0.01); }
  else if (shape === 'late') { G.linearRampToValueAtTime(A * 0.45, T0 + 0.02); G.linearRampToValueAtTime(A, T1 - 0.02); G.linearRampToValueAtTime(0, T1); }
  else if (shape === 'cresc') { G.linearRampToValueAtTime(A, T1 - 0.01); G.linearRampToValueAtTime(0, T1 + 0.01); }
  n.start(T0, Math.random() * 1.6); n.stop(T1 + 0.05);
}
function rub(T, g) { for (let i = 0; i < 4; i++) { burst(T + i * 0.018, 900 + Math.random() * 500, 0.8, 0.03, g * (0.6 + Math.random() * 0.6)); burst(T + i * 0.018 + 0.006, 380, 1.2, 0.025, g * 0.8); } }
function click(T, f, g, dur = 0.022) { burst(T, f, 2.2, dur, g * 3, 0.002); }
function startHum() {
  if (hum) return; const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.value = 158; o2.type = 'sine'; o2.frequency.value = 316; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0;
  lfo.frequency.value = 0.7; lg.gain.value = 3; lfo.connect(lg); lg.connect(o.frequency);
  o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(); o2.start(); lfo.start(); hum = {o, o2, lfo, g};
}
function stopHum() { if (!hum) return; try { hum.o.stop(); hum.o2.stop(); hum.lfo.stop(); } catch (e) {} hum.g.disconnect(); hum = null; }
const manF = (L) => { const k = L.man?.[man] ?? 0; return k > 0 ? 1 + 0.75 * k : 1 + 0.5 * k; };

// every audible event is also logged (in engine time) for the phonocardiogram strip
function log(t0, t1, kind, amp, lbl, shape, pk) { if (amp > 0.01) EV.push({t0, t1, kind, amp, lbl, shape, pk}); }
function beat(b, eng, at) {
  const pf = prof; if (pf.none || b.q == null || (b.stroke ?? 1) < 0.03) return;
  const rr = 60 / Math.max(eng.hr, 30), sd = Math.min(0.36, 0.3 * Math.sqrt(rr) + 0.05);
  const tS1 = b.q + 0.05, tA2 = b.q + 0.03 + sd, insp = Math.max(0, Math.sin(2 * Math.PI * tA2 * (eng.vit.rr || 16) / 60));
  const dia = Math.max(0.12, rr - sd - 0.05), muf = 1 - 0.65 * pf.muff, sf = (0.45 + 0.55 * Math.min(1, b.stroke ?? 1)) * muf;
  // S1 loudness follows how far open the AV valves are when the ventricle contracts: short PR loud, long PR soft
  let pr = b.p != null ? b.q - b.p : null;
  if (pr == null) { let lp = null; for (const x of eng.beats) if (x.p != null && x.p < b.q && b.q - x.p < 0.7 && (lp == null || x.p > lp)) lp = x.p; if (lp != null) pr = b.q - lp; }
  const r = eng.rhythm, irr = ['af', 'wpwaf', 'mat'].includes(r) || !!b.afib;
  const f1 = irr ? 0.55 + Math.random() * 0.8 : pr == null ? 1 : pr < 0.1 ? 1.55 : pr < 0.13 ? 1.2 : pr > 0.26 ? 0.55 : pr > 0.2 ? 0.8 : 1;
  const g1 = 0.5 * pf.s1 * f1 * W.s1[site] * sf; thump(at(tS1), 72, 0.1, g1, 170); log(tS1, tS1 + 0.1, 'th', g1, 'S1');
  // S2: A2 then P2; the gap widens breathing in (more blood returns to the right heart); wide QRS or severe AS reverse it
  const mode = b.wide && !b.biv ? 'para' : pf.split;
  const gap = mode === 'fixed' ? 0.06 : mode === 'wide' ? 0.045 + 0.03 * insp : mode === 'para' ? -(0.055 - 0.045 * insp) : 0.012 + 0.045 * insp;
  const tP2 = tA2 + gap, ga = 0.45 * pf.a2 * W.a2[site] * sf, gp = 0.36 * pf.p2 * W.p2[site] * sf;
  thump(at(tA2), 96, 0.06, ga, 260); thump(at(tP2), 90, 0.055, gp, 240);
  log(tA2, tA2 + 0.06, 'th', ga, Math.abs(gap) > 0.03 && ga > 0.05 && gp > 0.05 ? 'A2' : 'S2'); log(tP2, tP2 + 0.055, 'th', gp, Math.abs(gap) > 0.03 && ga > 0.05 && gp > 0.05 ? 'P2' : '');
  const wSide = pf.rv ? W.rv[site] * (1 + 0.6 * insp) : W.lv[site], lld = man === 'lld' ? 1.6 : 1;
  if (pf.s3 && dia > 0.28) { const t = tA2 + 0.14, g = 0.32 * pf.s3 * wSide * lld * muf; thump(at(t), 52, 0.08, g, 105); log(t, t + 0.08, 'th', g, 'S3'); }
  if (pf.s4 && b.p != null && pr > 0.12 && !irr) { const t = b.p + 0.1, g = 0.3 * pf.s4 * wSide * lld * muf; thump(at(t), 48, 0.065, g, 98); log(t, t + 0.065, 'th', g, 'S4'); }
  if (pf.knock) { const t = tA2 + 0.09, g = 0.36 * pf.knock * wSide * muf; thump(at(t), 120, 0.06, g, 300); log(t, t + 0.06, 'th', g, 'knock'); }   // pericardial knock: filling stops dead against the rigid shell
  if (pf.ec) { const t = tS1 + 0.07, g = 0.25 * pf.ec * W.ec[site] * muf; click(at(t), 900, g); log(t, t + 0.02, 'cl', g, 'click'); }
  if (pf.os) { const t = tA2 + 0.075, g = 0.3 * pf.os * W.os[site] * lld * muf; click(at(t), 520, g, 0.03); log(t, t + 0.03, 'cl', g, 'OS'); }
  if (pf.pv) { const g = 0.35 * pf.pv * W.pv[site] * muf, to = tA2 + 0.07; click(at(tS1 - 0.005), 2600, g * 1.1, 0.016); click(at(to), 2900, g * 0.8, 0.016); log(tS1 - 0.005, tS1 + 0.01, 'cl', g * 1.1, 'MC'); log(to, to + 0.016, 'cl', g * 0.8, 'MO'); }
  if (pf.rub) { const g = 0.16 * pf.rub * W.rub[site] * (man === 'lean' ? 1.6 : 1) * muf;
    for (const t of [b.p != null ? b.p + 0.08 : null, b.q + 0.13, tA2 + 0.12]) if (t != null) { rub(at(t), g); log(t, t + 0.07, 'rb', g, 'rub'); } }
  for (const m of pf.m) {
    const L = LES[m.l], at0 = m.at || L.at, g = 0.5 * (m.g / 6) * near(at0, site) * manF(L) * (L.insp ? 1 + 0.7 * insp : 1) * muf * (0.5 + 0.5 * Math.min(1, b.stroke ?? 1)); if (g < 0.01) continue;
    const k = L.k; let t0, t1, shape = k, pk = m.pk;
    if (k === 'sem') { t0 = tS1 + 0.06; t1 = tA2 - 0.012; }
    else if (k === 'holo') { t0 = tS1 - 0.005; t1 = tA2 + 0.02; }
    else if (k === 'acute') { t0 = tS1; t1 = tS1 + (tA2 - tS1) * 0.72; shape = 'dec'; }
    else if (k === 'early') { const s2 = m.l === 'pr' ? tP2 : tA2; t0 = s2 + 0.006; t1 = s2 + Math.min(0.55, dia * (m.len || 0.7)); shape = 'dec'; }
    else if (k === 'mdr') { t0 = tA2 + 0.09; t1 = t0 + Math.min(0.38, dia * 0.5); shape = 'dec';
      if (b.p != null && !irr) { const p0 = b.p + 0.02; murmur(at(p0), at(tS1), 'cresc', 'low', g * 0.9); log(p0, tS1, 'mu', g * 0.9, '', 'cresc'); } }
    else if (k === 'late') { const cp = {valsalva:0.28, stand:0.32, squat:0.66, handgrip:0.62}[man] ?? 0.5, tc = tS1 + (tA2 - tS1) * cp;
      const gc = 0.28 * W.mc[site] * muf; click(at(tc), 1100, gc); log(tc, tc + 0.02, 'cl', gc, 'click'); t0 = tc + 0.015; t1 = tA2 - 0.005; }
    murmur(at(t0), at(t1), shape, L.p, g, pk); log(t0, t1, 'mu', g, '', shape, pk);
  }
}
export function tick(eng, ok, rate = 1) {
  if (!on || !ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  rate = Math.max(0.1, rate || 1);
  const now = eng.t; while (EV.length && EV[0].t1 < now - 4) EV.shift();
  if (hum) hum.g.gain.setTargetAtTime(ok && prof.hum ? 0.05 * prof.hum * W.hum[site] : 0, ctx.currentTime, 0.08);
  if (!ok) return;
  const base = ctx.currentTime + 0.05, at = t => base + Math.max(0, t - now) / rate;   // slowed playback stretches the gaps between sounds
  for (const b of eng.beats) {
    if (done.has(b)) continue; const t0 = b.q ?? b.p; if (t0 == null) { done.add(b); continue; }
    if (t0 < now - 0.15) { done.add(b); continue; }
    if (t0 - (b.p != null && b.q != null ? b.q - b.p : 0) > now + 0.35) continue;   // schedule ~0.35 s ahead (from the P wave for an S4)
    done.add(b); beat(b, eng, at);
  }
}
export function setOn(v) { if (v && !ensure()) return false; on = v; if (!v && tag) tag.pause(); if (ctx) { if (v) { unlock(); master.gain.setTargetAtTime(vol, ctx.currentTime, 0.05); if (prof.hum) startHum(); } else { master.gain.setTargetAtTime(0, ctx.currentTime, 0.03); stopHum(); } } return true; }
export const isOn = () => on;
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
export function setVol(v) { vol = v; if (ctx && on) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05); }
export function setSite(k) { site = k; }
export const getSite = () => site;
export function setMan(k) { man = k; }
export const getMan = () => man;
let profKey = '';
export function setCase(id, tx) { const key = id + '|' + (tx || ''); if (key === profKey) return; profKey = key; profId = PROF[id] ? id : 'normal'; prof = PROF[profId];
  if (tx) for (const [re, o] of TXFIX[profId] || []) if (re.test(tx)) { prof = Object.assign({}, prof, o); break; }
  EV.length = 0;
  if (ctx) { lp.frequency.setTargetAtTime(prof.muff ? 5000 - 4300 * prof.muff : 5000, ctx.currentTime, 0.05); if (on && prof.hum) startHum(); else stopHum(); } }
export const getProf = () => prof;

// ---------------------------------------------------------------- phonocardiogram (with lead II above it for timing)
function env(e, t) {
  const L = e.t1 - e.t0, x = (t - e.t0) / L; if (x < 0 || x > 1) return 0;
  if (e.kind !== 'mu') return Math.exp(-x * 3.2) * Math.min(1, x * 8 + 0.2);
  if (e.shape === 'sem') { const p = e.pk ?? 0.4; return x < p ? x / p : (1 - x) / (1 - p); }
  if (e.shape === 'holo') return Math.min(1, x * 12, (1 - x) * 12);
  if (e.shape === 'dec') return 1 - x * 0.94;
  if (e.shape === 'late') return 0.45 + 0.55 * x;
  if (e.shape === 'cresc') return x;
  return 1;
}
export function drawPhono(cv, eng, sec = 3) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#05080b'; c.fillRect(0, 0, w, h);
  const t1 = eng.t, t0 = t1 - sec, X = t => (t - t0) / sec * w, eh = h * 0.34, py = eh + (h - eh) * 0.52, ph = (h - eh) * 0.4;
  c.strokeStyle = '#123'; c.lineWidth = 1; for (let s = Math.ceil(t0 * 5) / 5; s < t1; s += 0.2) { c.beginPath(); c.moveTo(X(s), 0); c.lineTo(X(s), h); c.stroke(); }
  c.strokeStyle = '#38e07b'; c.lineWidth = 1.4; c.beginPath();
  for (let x = 0; x <= w; x += 1.5) { const v = eng.ecg(t0 + x / w * sec, 'II'); const y = eh * 0.62 - v * eh * 0.42; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.fillStyle = '#9fb3c8'; c.font = '600 10px system-ui'; c.fillText('II', 4, 11); c.fillText('Phono', 4, eh + 12);
  c.strokeStyle = '#1d2b36'; c.beginPath(); c.moveTo(0, py); c.lineTo(w, py); c.stroke();
  const ev = EV.filter(e => e.t1 > t0 && e.t0 < t1); let seed = Math.floor(t0 * 400);
  for (let x = 0; x < w; x++) { const t = t0 + x / w * sec; let a = 0, th = 0;
    for (const e of ev) { const v = env(e, t) * e.amp; if (!v) continue; if (e.kind === 'mu') a += v * 1.1; else th += v * 1.9; }
    if (a + th < 0.006) continue; seed = (seed * 16807 + 7) % 2147483647; const n = 0.55 + 0.45 * (seed / 2147483647);
    const A = Math.min(1, th + a * n) * ph; c.strokeStyle = th > a ? '#f2f6fa' : '#ffb35c'; c.beginPath(); c.moveTo(x + 0.5, py - A); c.lineTo(x + 0.5, py + A * (th > a ? 1 : 0.8)); c.stroke(); }
  c.font = '700 11px system-ui'; c.textAlign = 'center';
  const rows = [[], []], pri = l => ({S1:0, S2:0, A2:1, P2:1, S3:2, S4:2, OS:2}[l] ?? 3);
  for (const e of ev.filter(e => e.lbl && e.amp > 0.03).sort((a, b) => pri(a.lbl) - pri(b.lbl))) { const x = X(e.t0) + 3; if (x < 10 || x > w - 10) continue;
    const wd = c.measureText(e.lbl).width / 2 + 3, r = rows.findIndex(R => R.every(([a, b]) => x + wd < a || x - wd > b)); if (r < 0) continue; rows[r].push([x - wd, x + wd]);
    c.fillStyle = e.kind === 'th' ? '#e8eef4' : e.kind === 'rb' ? '#ff8fa3' : '#9ad1ff'; c.fillText(e.lbl, x, py - ph - 4 - r * 12); }
  c.textAlign = 'left';
  const insp = Math.sin(2 * Math.PI * t1 * (eng.vit.rr || 16) / 60) > 0; c.fillStyle = insp ? '#7cc4ff' : '#6b7b8b'; c.font = '600 11px system-ui';
  const lab = insp ? '▲ breathing in' : '▼ breathing out'; c.fillText(lab, w - c.measureText(lab).width - 6, 12);
}
// words for the panel: what is heard at the chosen area
const GR = g => g + '/6';
export function describe() {
  const pf = prof, s = SITES[site], L = [];
  if (pf.none) return {head:s.name + ' (' + s.where + ')', items:['No heart sounds.'], txt:pf.txt};
  const w1 = W.s1[site] * pf.s1, wa = W.a2[site] * pf.a2, wp = W.p2[site] * pf.p2;
  L.push('S1 ' + (w1 > 0.8 ? 'loud here (apex and lower sternal border)' : w1 > 0.45 ? 'clear' : 'softer here'));
  L.push(pf.split === 'fixed' ? 'S2 widely split and FIXED: it does not change with breathing (ASD)' : pf.split === 'para' ? 'S2 paradoxically split: A2 comes after P2, so the split narrows breathing in' : pf.split === 'wide' ? 'S2 widely split, wider breathing in' : wp > 0.5 ? 'S2 splits into A2 then P2 when breathing in (best heard here)' : 'S2 single here (P2 is only heard near the pulmonic area)');
  if (pf.p2 > 1.4 && wp > 0.4) L.push('Loud P2: pulmonary hypertension');
  if (pf.a2 < 0.4) L.push(pf.a2why || 'Soft A2: the stiff aortic valve barely closes');
  if (pf.s3) L.push('S3 (early diastole, "Ken-tuck-y"): ' + (pf.rv ? 'right-sided, lower left sternal border, louder breathing in' : 'best at the apex with the bell, patient on the left side'));
  if (pf.s4) L.push('S4 (just before S1, "Ten-nes-see"): a stiff ventricle; never in AF');
  if (pf.knock) L.push('Pericardial knock about 0.1 s after S2: higher pitched and earlier than an S3 (constrictive pericarditis)');
  if (pf.ec) L.push('Ejection click just after S1');
  if (pf.os) L.push('Opening snap just after S2: the stiff mitral valve snaps open. The shorter the S2 to OS gap, the worse the stenosis');
  if (pf.pv) L.push(pf.pv < 0.5 ? 'Muffled prosthetic valve clicks: a leaflet is not moving (thrombosis or pannus)' : 'Crisp metallic clicks of the mechanical mitral valve: closing click (MC) with S1, opening click (MO) just after S2');
  if (pf.rub) L.push('Pericardial friction rub: scratchy, up to three parts per beat');
  if (pf.muff) L.push('Muffled, distant sounds');
  if (pf.hum) L.push('Continuous LVAD hum');
  for (const m of pf.m) { const Le = LES[m.l], at0 = m.at || Le.at, here = near(at0, site);
    L.push((m.name || Le.name) + ' ' + GR(m.g) + ': ' + (m.shape || Le.shape) + '. Loudest at the ' + SITES[at0].name.toLowerCase() + (here < 0.35 ? ' (faint here)' : '') + '; ' + Le.rad + '.'); }
  const mt = MAN[man]; return {head:s.name + ' (' + s.where + ')', items:L, txt:pf.txt, man:man !== 'none' ? mt.name + ': ' + mt.txt : ''};
}
