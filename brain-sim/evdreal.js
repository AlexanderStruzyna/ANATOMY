/* ===== evdreal.js: 🚰 Drains tab in the Neuro ICU tools window. Makes the external ventricular drain fail and get fixed like a real one.
   1. Find the cause: the drain stops (or reads wrong) and you work it out the way it is done at the bedside: patient first, then the
      system from the scalp to the bag, then the fix. Causes: blood clot or debris in the catheter, kinked tubing, stopcock left off,
      wet air filter, air in the transducer line, ventricle collapsed around the catheter, catheter pulled back, line disconnected,
      track bleed, ventriculitis, or nothing wrong at all (ICP below the chamber). Each cause changes the drip, the waveform, the
      reading and the ICP through the same model as evd.js (e.blocked, level, extra ICP), so the brain responds.
      "Show me" plays a named problem; "Test me" hides the cause and scores the work-up. In cases with a drain, problems can also
      appear on their own (localStorage evd:auto, on unless '0').
   2. Tip position: where the tip ended up (ideal, third ventricle, opposite side, short in white matter, too lateral, too deep),
      what you see, whether it is acceptable, and placements that are done on purpose (left side, two drains, clot catheter,
      posterior approach). The catheter is redrawn on the 3D brain.
   3. Watch it go in: landmarks and aim lines drawn on the skull, the catheter advancing with a depth count, CSF return, tunnel,
      level and zero, CT check.
   4. Other drains: lumbar drain, subdural drain, ICP bolt, air in the head.
   State lives on SC.dev.evd: pr (active problem), place (tip position), auto (planned spontaneous problems).
   Loaded after nt.js and evd.js. Teaching tool: follow local protocols. ===== */
(function(){
'use strict';
if(typeof massNow!=='function'||typeof intervene!=='function'||!window.EVDX||!window.NT)return;
const NT=window.NT,E=NT.E,cl=NT.cl,safe=NT.safe;
const q=s=>document.querySelector(s);
const evd=()=>{const S=SC;const e=S&&S.dev&&S.dev.evd;return e&&S.t>=e.t?e:null};
const tick=min=>{const S=SC;if(S&&min>0)setT(Math.min(S.tmax,S.t+min/S.unitMin))};
const bloody=()=>{const S=SC;if(!S)return false;const m=safe(()=>massNow(),{})||{};return S.kind==='sah'||S.kind==='tbi'||(S.kind==='ich'&&(m.ivh||S.ivh||/thal|caud/.test(S.site||'')))};
const unsecured=()=>{const S=SC;return !!S&&(S.kind==='sah'||S.kind==='aneu')&&safe(()=>evT('secure'),1e9)>S.t};
const ST={sec:'fix',ins:0,demo:false};

/* ---------- 1. problems ---------- */
/* stop: no CSF leaves. wave: flat | damp | crisp. find: what each check shows (others show the normal finding). fix: actions that solve it. */
const P={
clot:{n:'Blood clot or debris blocking the catheter',ic:'🩸',stop:1,wave:'flat',
 alert:'Nothing has dripped for a while and the waveform has gone flat. Check the patient, then find out why.',
 why:'The catheter is only about 1.5 mm wide inside, with small side holes at the tip. Blood from a ventricular or subarachnoid bleed clots inside it or over the holes. This is the most common reason a drain stops, and the more blood in the ventricles, the more often it happens. Slow flow (a high chamber, long clamps) gives blood time to settle and clot. Later on, strings of fibrin, protein, pus or bits of brain and choroid plexus do the same.',
 see:'No drip. The fluid in the tubing no longer moves with the pulse. The waveform is damped, then flat, and the number cannot be trusted. ICP climbs underneath it: headache, vomiting, a drowsier patient, then pupil changes.',
 todo:['Patient first: level of consciousness, pupils, vital signs. A blocked drain in a patient who depends on it is an emergency.','Rule out the simple causes outside the head: clamps and stopcocks, kinks, the chamber height, the air filter.','Lower the chamber for a few seconds: no drip and no movement in the tubing means a true blockage.','Call the neurosurgery team. Many units let a trained nurse flush the tubing AWAY from the patient (toward the bag).','Toward the patient, only the neurosurgeon or trained provider flushes: sterile, gentle pull back first, then 1 to 2 mL of preservative-free saline, slowly, never against resistance.','Still blocked: intraventricular alteplase 1 mg (the CLEAR III dose), drain clamped for 1 hour and then reopened, but only when the bleeding source is secured and a CT shows a stable clot.','Last step: a new catheter. Each new pass carries a small risk of a track bleed and infection, so it is not the first move.'],
 dont:'Never push fluid hard toward the brain, and do not squeeze ("milk" or strip) the tubing: the suction can pull brain or choroid plexus into the catheter holes.',
 find:{tube:'The fluid column is still: no movement with the heartbeat or breathing. A dark red string of clot sits in the tubing near the head.',low:'Nothing drips even with the chamber lowered. This is a true blockage.',xd:'The trace is almost flat. No bubbles in the transducer line.',ct:'The catheter tip is in the frontal horn, surrounded by blood. The ventricles are larger than on the last scan.'}},
kink:{n:'Kinked or trapped tubing',ic:'〰️',stop:1,wave:'crisp',
 alert:'Nothing has dripped since the patient was turned. Check the patient, then find out why.',
 why:'The tubing gets folded under a shoulder or pillow, caught in a bed rail, or pinched by a slide clamp after turning, bathing or transport.',
 see:'No drip, but the patient and the waveform at the transducer may look fine at first, because the kink sits between the transducer and the chamber.',
 todo:['Patient first.','Follow the whole line with your hand and eyes from the scalp to the bag.','Free the tubing, check that every clamp is open, re-level, and confirm that CSF drips again.'],
 dont:'Do not flush for a problem that is outside the head.',
 find:{trace:'Found it: the tubing is folded flat under the patient\'s right shoulder.',tube:'The fluid moves a little with the pulse near the head, but not beyond the shoulder.',low:'Nothing drips, even with the chamber lowered.'}},
stop:{n:'Stopcock left turned off',ic:'🚫',stop:1,wave:'crisp',
 alert:'Back from the CT scanner and nothing has dripped for 40 minutes. Check the patient, then find out why.',
 why:'The drain is clamped for transport, turning and ICP readings, and then not reopened. It is the most common avoidable cause of a drain that "stopped working".',
 see:'No drip, with a sharp, clear waveform: this is what a clamped drain looks like. ICP climbs slowly while CSF builds up.',
 todo:['Patient first.','Check every stopcock: at the patient line, at the transducer and under the drip chamber. The "off" arm points to the side that is closed.','Open to drain, re-level to the tragus, and watch for the first drops.'],
 dont:'After a long clamp do not drop the chamber to "catch up": a sudden large drainage is dangerous.',
 find:{trace:'Found it: the stopcock next to the transducer is turned OFF toward the drip chamber. It was closed for the trip to CT.',tube:'The fluid column moves with every heartbeat: the catheter itself is open.',low:'Nothing drips, even with the chamber lowered.',xd:'Sharp, tall waveform with clear P1, P2, P3: the transducer sees the ventricle well.'}},
filter:{n:'Wet air filter on the drip chamber',ic:'💧',stop:1,wave:'crisp',
 alert:'After transport the drip chamber is not filling. Check the patient, then find out why.',
 why:'The drip chamber vents through a small air filter at the top. If the system is laid flat or tipped without being clamped, or the chamber overfills, CSF wets the filter. A wet filter cannot let air out, so the chamber air-locks and CSF stops entering it.',
 see:'No drip into the chamber although the line is open and the catheter moves with the pulse.',
 todo:['Patient first.','Look at the filter: wet or stained means it is the cause.','Clamp, and have the drainage set changed with sterile technique (unit policy says who does it).','Prevention: always clamp before laying the system down, keep it upright, empty the chamber into the bag regularly.'],
 dont:'Do not flush the patient line: the catheter is not the problem.',
 find:{filter:'Found it: the filter at the top of the chamber is wet and stained yellow. The chamber was laid on the bed during transport without being clamped.',tube:'The fluid column moves with the pulse: the catheter is open.',low:'Nothing drips, even with the chamber lowered.'}},
air:{n:'Air in the transducer line',ic:'🫧',stop:0,wave:'damp',low:5,
 alert:'The ICP trace has gone soft and rounded and the number reads lower than before, although the drain still drips. Do not trust the number until you know why.',
 why:'The transducer needs an unbroken column of fluid between it and the ventricle. Air is squashy: a bubble soaks up the pulse, so the waveform flattens and the number reads falsely low. Bubbles get in during set-up, sampling or a loose connection. Air in the drainage tubing itself can also slow the flow (air lock).',
 see:'A damped, rounded waveform and an ICP that looks reassuringly low while the patient does not look better. Output is unchanged.',
 todo:['Patient first: treat the patient, not the number.','Look along the transducer line for bubbles and loose connections.','Turn the stopcock OFF to the patient, flush the transducer side away from the patient until the bubbles are gone, then re-zero at the tragus.','Read the ICP again with the drain clamped to the transducer.'],
 dont:'Never flush air or fluid toward the patient to clear the line.',
 find:{xd:'Found it: a chain of small air bubbles sits in the transducer line. The waveform is rounded with no clear peaks.',tube:'The fluid column moves with the pulse and CSF is dripping.',low:'CSF drips briskly: the catheter is open.'}},
slit:{n:'Ventricle collapsed around the catheter',ic:'🫥',stop:1,wave:'damp',
 alert:'Output was high and has now stopped. The trace is damped. Check the patient, then find out why.',
 why:'When too much CSF is drained (chamber too low, bed raised without re-leveling), the ventricle empties and its walls close onto the catheter, plugging the side holes with ependyma or choroid plexus. The same happens when swelling squeezes the ventricles to slits.',
 see:'High output that then stops, a damped trace, and a low-pressure headache. The CT shows slit ventricles hugging the catheter.',
 todo:['Patient first: look for over-drainage (headache worse sitting up, drowsiness; a new subdural collection is the feared result).','Check the chamber level and the zero against the tragus.','Raise the chamber or clamp for 15 to 30 minutes so the ventricle can refill, then reopen at a higher level.','If it keeps happening, the team may drain by volume (a set number of mL each hour) or change the level order.'],
 dont:'Do not lower the chamber to "get it going": that collapses the ventricle further.',
 find:{tube:'The column barely moves.',low:'A few drops, then it stops again.',xd:'Rounded, damped trace that comes and goes.',ct:'Slit-like ventricles wrapped around the catheter. A thin new subdural collection over the convexity.',pt:'Headache that is worse when the head of the bed goes up.'}},
migr:{n:'Catheter pulled back out of the ventricle',ic:'↩️',stop:1,wave:'flat',
 alert:'After the patient pulled at the dressing, nothing has dripped. Check the patient, then find out why.',
 why:'A restless patient, a snagged line during a transfer or a loose stitch pulls the catheter back. Once the side holes leave the ventricle they sit in brain tissue and CSF can no longer enter. CSF may leak around the catheter at the scalp instead.',
 see:'No drip, a flat trace, a wet dressing and a depth mark at the skin that has moved.',
 todo:['Patient first.','Compare the depth mark at the scalp with the number charted at insertion.','Clamp, cover the site with a sterile dressing and call neurosurgery: the catheter is replaced through a clean track.','A leak at the site raises the infection risk: it needs a stitch or a new catheter, not just a thicker dressing.'],
 dont:'Never push a catheter back in: the part that slid out is no longer sterile.',
 find:{site:'Found it: the mark at the skin has moved out by about 2 cm and the dressing is wet with CSF.',tube:'No movement in the tubing.',low:'Nothing drips.',ct:'The catheter tip has pulled back into the frontal white matter, outside the ventricle.'}},
disc:{n:'Line disconnected (open to air)',ic:'🔓',stop:0,od:1,wave:'damp',
 alert:'The sheets are wet and the drip chamber is empty. Something is badly wrong with the line. Check the patient now.',
 why:'A connection comes apart during turning or when a confused patient pulls on the line. The catheter is then open to the room: CSF runs out freely as if the chamber were on the floor, air can be drawn into the head, and bacteria have a direct path to the ventricle.',
 see:'CSF on the bed, an empty chamber, and signs of over-drainage: sudden headache, drowsiness. Air in the frontal horns on CT.',
 todo:['Clamp the catheter between the patient and the break at once.','Cover the open end with sterile gauze. Call neurosurgery.','A new sterile drainage set is connected with full sterile technique. CSF is usually sent for culture, and many teams give antibiotics or change the catheter.','Lay the patient flat if over-drained and watch closely: neuro checks, CT if anything changes.'],
 dont:'Do not just push the two ends back together: they are contaminated.',
 find:{trace:'Found it: the tubing has come apart at the connector near the head. CSF is dripping onto the pillow.',pt:'Sudden headache and nausea. More drowsy than an hour ago.',site:'Dressing intact, depth mark unchanged.',ct:'Small ventricles and a pocket of air in the frontal horns (pneumocephalus).'}},
bleed:{n:'Bleeding along the catheter track',ic:'🔴',stop:0,icp:5,
 alert:'The CSF had been clearing and is now bright red again. ICP is higher. Check the patient now.',
 why:'The catheter passes through about 4 to 5 cm of brain. A small bleed along the track shows on CT after roughly 1 in 14 insertions (more with routine scans), but only about 1 in 100 causes symptoms. The risk goes up with blood thinners, antiplatelet drugs, a low platelet count, several passes, and when the catheter is taken out.',
 see:'Fresh red CSF, a rising ICP, sometimes a new deficit. A CT shows a clot along the track or new blood in the ventricle.',
 todo:['Patient first.','Urgent CT head.','Hold heparin and antiplatelets, reverse any anticoagulant, correct platelets, and control the blood pressure.','Repeat the CT in about 6 hours. A large clot with mass effect needs surgery.'],
 dont:'Do not flush: it does not help and can restart bleeding.',
 find:{csf:'Bright red again, after two days of clearing.',ct:'A new clot about 2 cm across along the catheter track in the right frontal lobe, with a little fresh blood in the frontal horn.',pt:'A new mild drift of the left arm.'}},
infect:{n:'Drain infection (ventriculitis)',ic:'🦠',stop:0,
 alert:'New fever and the CSF in the tubing looks cloudy. Check the patient.',
 why:'The catheter joins the skin to the ventricle. Infection happens in roughly 5 to 10 of every 100 drains. The risk rises with days in place, blood in the CSF, a leak at the site, and every time the system is opened to sample or flush. Skin bacteria (coagulase-negative staphylococci, Staph aureus) and hospital Gram-negative rods are the usual causes.',
 see:'Fever, a drowsier patient, neck stiffness, cloudy CSF. In the CSF: rising white cells, glucose under about 40 mg/dL (or less than 40% of the blood glucose), high protein and lactate, bacteria on Gram stain or culture.',
 todo:['Patient first.','Send CSF from the port nearest the patient with sterile technique: cell count, glucose, protein, Gram stain, culture. Blood glucose at the same time.','Start vancomycin plus an antipseudomonal beta-lactam (cefepime, ceftazidime or meropenem) and narrow by culture. Intraventricular antibiotics are added if the response is poor.','The infected catheter is removed and replaced at a new site.','Prevention: an insertion and care bundle, antibiotic-impregnated catheters, tunneling, a dry closed dressing, as little sampling and flushing as possible, and taking the drain out as soon as it is not needed. Routine catheter changes do not help.'],
 dont:'Do not sample every day "just in case": each entry into the system adds risk.',
 find:{pt:'Temperature 102.0 °F (38.9 °C). More drowsy, with a stiff neck.',csf:'Cloudy, straw colored.',site:'A little redness at the exit site and a damp dressing.',cx:'CSF: white cells 850 per µL (85% neutrophils), glucose 22 mg/dL with blood glucose 140, protein 180 mg/dL, lactate 6.1 mmol/L. Gram stain: Gram-positive cocci in clusters.'}},
none:{n:'Nothing is wrong: ICP is below the chamber level',ic:'✅',stop:0,
 alert:'No CSF is dripping. Is the drain blocked, or is this normal? Find out before you act.',
 why:'CSF only leaves when the pressure in the head is higher than the height of the chamber. A drain set at 15 cmH2O (11 mmHg) does not drip while ICP is 8 mmHg. That is the drain working as ordered, and it is what a successful wean looks like.',
 see:'No drip, but the fluid in the tubing rises and falls with every heartbeat and breath, the waveform is sharp, and the patient is well.',
 todo:['Patient first: unchanged and comfortable.','Watch the fluid in the tubing: movement with the pulse means the catheter is open.','If still unsure, lower the chamber for a few seconds: brisk drops prove it is patent. Put it straight back.','Chart "patent, not draining at the ordered level" and keep watching.'],
 dont:'Do not flush or lower the level to make a working drain drip.',
 find:{tube:'The fluid column rises and falls with every heartbeat and breath: the catheter is open to the ventricle.',low:'CSF drips briskly as soon as the chamber is lowered: the catheter is patent. It was not dripping only because the ICP is below the chamber level.'}}
};
const ORDER=['clot','kink','stop','filter','air','slit','migr','disc','bleed','infect','none'];

/* checks: n, min (minutes they take), base (normal finding) */
const C={
pt:{n:'🧍 Check the patient',min:2,base:()=>ptLine()},
trace:{n:'🔎 Follow the line from scalp to bag',min:2,base:'No kinks, every clamp and stopcock open, connections tight.'},
site:{n:'🩹 Scalp site and depth mark',min:1,base:'Dressing dry and intact. The depth mark at the skin is where it was charted.'},
tube:{n:'💓 Watch the fluid in the tubing',min:1,base:'The fluid column moves with each heartbeat and breath.'},
low:{n:'⬇ Lower the chamber for a few seconds',min:1,base:'CSF drips briskly while the chamber is low. Chamber put straight back.'},
filter:{n:'🌬 Drip chamber and air filter',min:1,base:'The chamber is upright and not overfilled. The air filter is dry.'},
xd:{n:'📈 Transducer line and waveform',min:1,base:'No bubbles. Zero is at the tragus. The trace is clear when clamped to the transducer.'},
csf:{n:'🧪 Look at the CSF',min:1,base:()=>'CSF is '+csfWord()+', as expected at this stage.'},
ct:{n:'🖥 CT head (30 min)',min:30,base:()=>'Catheter tip in the frontal horn. No new bleeding.'},
cx:{n:'🧫 Send CSF (sterile, nearest port)',min:20,base:'CSF: white cells and glucose in keeping with the bleed, Gram stain negative. (Each sample opens the system, so send one only with a reason.)'}};
const CORD=['pt','trace','site','tube','low','filter','xd','csf','ct','cx'];
function csfWord(){const S=SC,e=evd();if(!S||!e)return'clear';const d=(S.t-e.t)*S.unitMin/1440;if(!bloody())return'clear and colorless';return d<2?'bloody':d<6?'blood-tinged':'yellow (xanthochromic)'}
function ptLine(){const S=SC;if(!S)return'';const m=safe(()=>massNow(),{icp:10})||{icp:10};const g=safe(()=>gcsNow(),15);const pu=safe(()=>pupils(),[3,3,'reactive','reactive']);
 const un=Math.abs(pu[0]-pu[1])>=1;const w=m.icp>=30?'Much drowsier, vomiting. This is rising pressure.':m.icp>=22?'Drowsier than before, with a worse headache.':'No change from the last check.';
 return `GCS ${g}. Pupils ${pu[0]} and ${pu[1]} mm, ${un?'unequal':'equal'}, ${pu[2]===pu[3]?pu[2]:pu[2]+' / '+pu[3]}. ${w}`}

/* actions: n, min, who (rn | md), ok: problems it fixes, miss: what happens when it is not the answer, bad: harmful */
const A={
open:{n:'Turn the stopcock back on to drain',min:1,ok:['stop'],miss:'Every stopcock was already open. Nothing changes.'},
unkink:{n:'Free and straighten the tubing',min:2,ok:['kink'],miss:'The tubing was already running free. Nothing changes.'},
raise:{n:'Raise the chamber or clamp 20 min, reopen higher',min:20,ok:['slit'],miss:'No better. The pressure builds a little more while it is clamped.'},
xflush:{n:'Flush the transducer line away from the patient, re-zero',min:4,ok:['air'],miss:'The transducer line was already free of air. The trace is unchanged.'},
newset:{n:'Change the drainage set (sterile)',min:15,ok:['filter'],miss:'New tubing and chamber, same problem: the fault is not in the drainage set.'},
dflush:{n:'Flush the tubing toward the bag (away from the patient)',min:5,ok:[],miss:'The tubing toward the bag runs freely. Still nothing comes from the patient.'},
nsx:{n:'Neurosurgeon: gentle 1 to 2 mL saline flush toward the catheter',min:15,md:1,ok:[],miss:'The flush runs in easily, but nothing changes. The system was opened for no gain, and every opening adds infection risk.'},
tpa:{n:'Neurosurgeon: intraventricular alteplase 1 mg, clamp 1 h',min:75,md:1,ok:[],miss:'Alteplase does nothing for this problem and adds bleeding risk.',bad:1},
replace:{n:'Neurosurgeon: replace the catheter',min:45,md:1,ok:['migr'],miss:'A new catheter is in, but the cause was elsewhere. A new pass through the brain was not needed.',bad:1},
clampcov:{n:'Clamp at the head, sterile cover, new sterile set',min:15,ok:['disc'],miss:'Clamped and covered. Nothing was open, and now nothing is draining: reopen it.'},
rev:{n:'Hold blood thinners, reverse, control BP, repeat CT',min:60,md:1,ok:['bleed'],miss:'There is no new bleeding to treat.'},
abx:{n:'Start vancomycin plus cefepime',min:30,md:1,ok:[],miss:'There is no sign of infection. Antibiotics "just in case" are not recommended for a drain.'},
leave:{n:'No fault found: leave it and keep watching',min:30,ok:['none'],miss:''},
reconnect:{n:'Push the two ends of the line back together',min:1,ok:[],miss:'There is nothing to reconnect.',bad:1},
pushin:{n:'Slide the catheter back in to its mark',min:1,ok:[],miss:'Never: the catheter is not advanced at the bedside.',bad:1},
hardflush:{n:'Push 10 mL of saline firmly toward the brain',min:1,ok:[],miss:'',bad:1},
milk:{n:'Squeeze and strip ("milk") the tubing',min:1,ok:[],miss:'',bad:1}};
const AORD=['open','unkink','raise','xflush','newset','dflush','clampcov','leave','nsx','tpa','replace','rev','abx','reconnect','pushin','hardflush','milk'];

function note(t){const S=SC;if(S&&S.log)S.log.push([S.t,t])}
function refresh(){try{if(evd()){EVDX.uiSync&&EVDX.uiSync();simulate();if(typeof applyMass==='function')applyMass(false);CLDIRTY=true;if(typeof devSync==='function')devSync()}DIRTY=true}catch(err){console.warn(err)}if(NT.cur==='drain'&&NT.open)NT.render()}
const placeStops=e=>e.place==='short'||e.place==='lat';
function syncBlock(e){const pr=e.pr;const want=!!((pr&&!pr.fixed&&P[pr.k].stop)||placeStops(e)||e.userBlk);if(want!==!!e.blocked){EVDX.mark();e.blocked=want}}
function begin(k,o){const e=evd();if(!e)return;o=o||{};if(e.pr&&!e.pr.fixed)finish(e,true);const S=SC;
 e.pr={k,t0:S.t,hidden:!!o.hidden,auto:!!o.auto,found:[],acts:[],bad:0,first:null,peak:safe(()=>massNow().icp,0),v:k==='clot'?Math.floor(Math.random()*3):0,cx:false,fixed:false};
 if(P[k].od){EVDX.mark();e.pr.lv=e.level;e.pr.op=e.open;e.level=0;e.open=true}
 syncBlock(e);note(o.hidden?'EVD: '+P[k].alert:'EVD problem: '+P[k].n+'.');
 if(o.auto)safe(()=>{if(typeof PLAY!=='undefined'&&PLAY)q('#play').click()});refresh()}
function finish(e,quiet){const pr=e.pr;if(!pr)return;if(P[pr.k].od&&pr.lv!=null){EVDX.mark();e.level=Math.max(10,pr.lv);e.open=pr.op!==false;pr.lv=null}pr.fixed=true;pr.hidden=false;pr.t1=SC.t;syncBlock(e);if(!quiet)note('EVD problem solved: '+P[pr.k].n+'.')}
function clear(){const e=evd();if(!e)return;if(e.pr&&!e.pr.fixed)finish(e,true);e.pr=null;e.userBlk=false;syncBlock(e);refresh()}
function check(c){const e=evd();if(!e||!e.pr||e.pr.fixed)return;const pr=e.pr,K=P[pr.k];let f=K.find&&K.find[c];if(c==='cx'&&pr.k==='infect')pr.cx=true;
 if(!f){f=C[c].base;if(typeof f==='function')f=f()}else if(c==='pt')f=ptLine().replace(/No change from the last check\.$/,'')+' '+f;
 if(!pr.first)pr.first='check:'+c;if(!pr.found.some(x=>x[0]===c))pr.found.push([c,f,!!(K.find&&K.find[c]&&/^Found it/.test(K.find[c]))]);tick(C[c].min);peak(e);refresh()}
function peak(e){const m=safe(()=>massNow(),null);if(m&&e.pr)e.pr.peak=Math.max(e.pr.peak||0,m.icp)}
function doAct(a){const e=evd();if(!e||!e.pr||e.pr.fixed)return;const pr=e.pr,k=pr.k,X=A[a];let msg='',cls='',fixed=false;if(!pr.first)pr.first='act:'+a;
 if(X.ok.includes(k))fixed=true;
 if(k==='clot'){ /* v 0: soft clot in the tubing, 1: soft clot at the tip, 2: firm clot */
  if(a==='dflush'){if(pr.v===0){fixed=true;msg='A string of clot washes into the chamber and CSF starts to drip.'}else msg='The tubing toward the bag is clear. The blockage is on the patient side: this needs the neurosurgeon.'}
  if(a==='nsx'){if(pr.v<2){fixed=true;msg='With sterile technique the neurosurgeon draws back gently, then eases in 1 mL of saline. It gives, a small clot comes back, and CSF flows.'}else msg='The saline will not go in without force, so the neurosurgeon stops. A firm clot fills the catheter: the next steps are alteplase (if the bleeding source is secured) or a new catheter.'}
  if(a==='tpa'){if(unsecured()){msg='Not given: the aneurysm is not secured yet, and alteplase in the ventricle could make it bleed again. Secure the aneurysm first, or replace the catheter.';cls='warn';pr.acts.push([a,msg,cls]);refresh();return}
   fixed=true;msg='Alteplase 1 mg is given through the catheter, the drain is clamped for an hour, then reopened: old dark blood drains and the waveform returns.'}
  if(a==='replace'){fixed=true;msg='A new catheter is passed through a fresh track into the frontal horn and CSF flows. This was the last resort: each new pass carries a small risk of a track bleed and of infection.'}}
 if(k==='infect'){if(a==='abx'){fixed=true;msg=(pr.cx?'':'CSF should be sent first when that causes no delay. ')+'Vancomycin plus cefepime started. The infected catheter is taken out and a new one placed at a fresh site. The fever settles over the next two days; antibiotics are narrowed once the culture grows coagulase-negative staphylococci.'}
  if(a==='replace'){msg='A new catheter at a fresh site is part of the treatment, but without antibiotics the infection carries on.';cls='warn'}}
 if(k==='disc'&&a==='reconnect'){msg='The ends were lying on the sheets, so the inside of the line is now contaminated: the risk of ventriculitis is high. The right move is to clamp at the head, cover the end and connect a new sterile set.';cls='bad';pr.bad++;plan(e);e.auto.list.push({t:SC.t+(2+Math.random()*2)*1440/SC.unitMin,k:'infect'})}
 if(k==='migr'&&a==='pushin'){msg='The part that slid out has been on the skin and the dressing. Pushing it back carries bacteria into the brain, and the tip may not find the ventricle again. It must be replaced through a clean track.';cls='bad';pr.bad++}
 if(a==='hardflush'){e.spike=SC.t;msg='The plunger resists, then gives. ICP spikes, the patient grimaces and the heart rate drops for a moment. A forced flush can drive clot and bacteria into the ventricle, tear its lining and start a bleed. It is never done.';cls='bad';pr.bad++}
 if(a==='milk'){msg='Stripping the tubing makes strong suction at the catheter tip, which can pull choroid plexus or brain into the holes and cause bleeding. Most units forbid it.';cls='bad';pr.bad++}
 if(a==='leave'&&k!=='none'){msg='Thirty minutes pass with the problem still there.'+(P[k].stop?' CSF keeps building up and the ICP is higher.':'');cls='warn'}
 if(fixed){if(!msg)msg=({stop:'Stopcock opened and the system re-leveled: CSF drips at once.',kink:'Tubing freed: the first drops fall within seconds.',slit:'After 20 minutes clamped the ventricle has refilled. Reopened 5 cmH2O higher, it drains steadily.',air:'Bubbles flushed out toward the bag side, transducer re-zeroed at the tragus: the waveform is sharp again and the number is back up to the true value.',filter:'New sterile drainage set connected, leveled and opened: CSF drips into the chamber.',disc:'Clamped at the head within seconds, the open end covered, and a new sterile set connected by the team. CSF sent for culture. The level is set back and the patient is watched closely for infection and for the effects of over-drainage.',bleed:'Heparin held, the anticoagulant reversed, platelets checked, systolic pressure kept under 140 to 160. The 6-hour CT shows the clot is stable.',migr:'The old catheter is removed and a new one placed through a clean track. CSF flows and the waveform returns.',none:'Correct: the catheter is open and the ICP is simply below the chamber level. Charted as patent, not draining at the ordered level.'})[k]||'Fixed.';cls='ok';
  if(k==='slit'){EVDX.mark();e.level=Math.min(25,Math.max(e.level,5)+5);e.bedErr=false}
  if(k==='migr'||(k==='clot'&&a==='replace')||k==='infect')e.place='ok';
  pr.acts.push([a,msg,cls]);tick(X.min);peak(e);finish(e);
  if((a==='replace'||k==='migr')&&Math.random()<0.07)setTimeout(()=>{const e2=evd();if(e2&&(!e2.pr||e2.pr.fixed))begin('bleed',{hidden:false})},400);
  placeDraw();refresh();return}
 if(!msg)msg=X.miss||'No change.';if(X.bad&&!cls){cls='bad';pr.bad++}
 pr.acts.push([a,msg,cls||'note']);tick(X.min);peak(e);refresh()}

/* planned problems that appear on their own */
const autoOn=()=>safe(()=>localStorage.getItem('evd:auto')!=='0',true);
function plan(e){if(e.auto)return;e.auto={list:[]};if(!autoOn())return;const S=SC;const h=x=>e.t+x*60/S.unitMin;const r=Math.random();
 if(bloody()&&r<0.6)e.auto.list.push({t:h(3+Math.random()*14),k:'clot'});
 else if(r<0.45){const ks=['kink','stop','filter','air','migr'];e.auto.list.push({t:h(2+Math.random()*10),k:ks[Math.floor(Math.random()*ks.length)]})}
 if(Math.random()<0.12)e.auto.list.push({t:e.t+(6+Math.random()*5)*1440/S.unitMin,k:'infect'})}
function autoTick(){const e=evd();if(!e)return;plan(e);if(!autoOn()||(e.pr&&!e.pr.fixed))return;const S=SC;
 for(const a of e.auto.list){if(!a.done&&S.t>=a.t){a.done=true;if(S.t-a.t<2*1440/S.unitMin||a.k==='infect'){begin(a.k,{hidden:true,auto:true});return}}}
 /* a drain left too low collapses the ventricle around the catheter */
 const m=safe(()=>massNow(),null);if(m&&(m.overdrain||0)>0.85&&!e.slitDone&&e.open&&!e.blocked){e.odT=e.odT==null?S.t:e.odT;if((S.t-e.odT)*S.unitMin>90){e.slitDone=true;begin('slit',{hidden:true,auto:true})}}else e.odT=null}

/* ---------- physics and read-outs ---------- */
{const _mn=massNow;massNow=function(){const o=_mn.apply(this,arguments);const S=SC;const e=S&&S.dev&&S.dev.evd;if(!e||!o||S.t<e.t)return o;
 const pr=e.pr;if(pr&&!pr.fixed&&P[pr.k].icp)o.icp+=P[pr.k].icp*cl((S.t-pr.t0)*S.unitMin/30,0.3,1);
 if(e.spike!=null){const d=(S.t-e.spike)*S.unitMin;if(d>=0&&d<40)o.icp+=12*Math.exp(-d/8)}
 return o}}
if(typeof evdStatus==='function'){const _st=evdStatus;evdStatus=function(m){const e=SC.dev.evd;const pr=e&&e.pr;
 if(pr&&!pr.fixed){const K=P[pr.k];if(pr.hidden)return[K.alert+' Open 🔧 Find the cause.',pr.k==='none'?'mid':'bad'];return[K.n+'. '+K.see,pr.k==='none'?'ok':'bad']}
 if(e&&placeStops(e)&&e.blocked)return['No CSF comes back: the catheter tip is in brain tissue, not in the ventricle ('+PL[e.place].n.charAt(0).toLowerCase()+PL[e.place].n.slice(1)+'). It cannot drain and the pressure reading is unreliable. It needs to be repositioned by the neurosurgeon.','bad'];
 return _st(m)}}
const WCAP={flat:'Flat trace: the transducer cannot see the ventricle',damp:'Damped, rounded trace: reading not reliable',crisp:'Sharp trace with clear peaks'};
function waveHTML(e,m){const pr=e.pr;if(!pr||pr.fixed||!P[pr.k].wave)return null;const w=P[pr.k].wave;const svg=EVDX.wave(m.icp,w==='flat'?'blocked':w==='damp'?'open':'closed');return svg.replace(/<div[^>]*>[^<]*<\/div>$/,`<div style="font-size:11px;color:#8fa0b0;margin-top:2px">${WCAP[w]}</div>`)}
const shown=(e,m)=>{const pr=e.pr;const lo=pr&&!pr.fixed&&P[pr.k].low||0;return Math.max(1,m.icp-lo)};
if(typeof devSync==='function'){const _ds=devSync;devSync=function(){_ds();try{autoTick();const e=evd();const al=q('#evdal');if(!e){if(al)al.style.display='none';return}
 if(e.blocked!==!!((e.pr&&!e.pr.fixed&&P[e.pr.k].stop)||placeStops(e)||e.userBlk)){ /* blocked from the tour buttons or an older control */
  if(e.blocked&&!(e.pr&&!e.pr.fixed)){e.userBlk=true;e.pr={k:'clot',t0:SC.t,hidden:false,found:[],acts:[],bad:0,first:null,peak:0,v:1,fixed:false}}else if(!e.blocked){e.userBlk=false;if(e.pr&&!e.pr.fixed&&P[e.pr.k].stop)e.pr=null}}
 const m=massNow();peak(e);const pr=e.pr&&!e.pr.fixed?e.pr:null;
 const wv=q('#evdwv');const wh=waveHTML(e,m);if(wv&&wh)wv.innerHTML=wh;
 const ro=q('#evdro');if(ro&&pr&&P[pr.k].low)ro.innerHTML=ro.innerHTML.replace(/^ICP \d+ mmHg \(\d+ cmH2O\)/,`ICP ${shown(e,m).toFixed(0)} mmHg <span style="color:#ffc56b">(damped: reads low)</span>`);
 if(ro&&pr&&pr.k==='infect')ro.innerHTML=ro.innerHTML.replace(/CSF [a-z\- ()]+/,'CSF cloudy');
 if(ro&&pr&&pr.k==='bleed')ro.innerHTML=ro.innerHTML.replace(/CSF [a-z\- ()]+/,'CSF bright red');
 if(al){al.style.display=pr?'block':'none';if(pr)al.firstChild.textContent=pr.hidden?'⚠ '+P[pr.k].alert:P[pr.k].ic+' '+P[pr.k].n}
 if(DEV.chLab&&pr&&pr.hidden&&P[pr.k].stop){const c=DEV.chLab.material.map.image.getContext('2d');c.clearRect(0,0,512,80);c.font='600 34px "Source Sans 3",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=8;c.strokeStyle='rgba(8,10,14,.85)';DEV.chLab.userData.tx='NO DRIP · why?';c.strokeText('NO DRIP · why?',256,40);c.fillStyle='#ffc56b';c.fillText('NO DRIP · why?',256,40);DEV.chLab.material.map.needsUpdate=true}
 if(DEV.drops&&e.blocked)for(const d of DEV.drops)d.m.visible=false;
 if(DEV.evd&&DEV.evd.userData.place!==(e.place||'ok'))placeDraw()}catch(err){console.warn(err)}}}

/* EVD box: alert line and buttons; the old "blocked" tick box is replaced by the problem list */
{const box=q('#evdbox'),ro=q('#evdro');if(box&&ro){const lb=q('#evdblk');if(lb&&lb.parentNode)lb.parentNode.style.display='none';
 const st=document.createElement('style');st.textContent='#evdrx{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}#evdrx .vb{flex:1 1 auto;min-height:30px;font-size:12.5px;padding:4px 7px}#evdal{display:none;margin-top:6px;padding:6px 8px;border-radius:8px;background:#3a1d14;border:1px solid #c8553a;color:#ffd9c8;font-size:12.5px;line-height:1.35}#evdal button{display:block;margin-top:5px;width:100%;min-height:30px}';document.head.appendChild(st);
 const al=document.createElement('div');al.id='evdal';al.innerHTML='<span></span><button class="vb" type="button">🔧 Find the cause</button>';ro.parentNode.insertBefore(al,ro);al.querySelector('button').onclick=()=>open('fix');
 const rx=document.createElement('div');rx.id='evdrx';rx.innerHTML='<button class="vb" type="button" data-s="fix">🔧 Problems</button><button class="vb" type="button" data-s="tip">📍 Tip position</button><button class="vb" type="button" data-s="ins">▶ Watch it go in</button>';ro.parentNode.insertBefore(rx,al);rx.querySelectorAll('button').forEach(b=>b.onclick=()=>open(b.dataset.s))}}
function open(sec){ST.sec=sec||ST.sec;NT.show('drain')}

/* ---------- 2. tip position ---------- */
const PL={
ok:{n:'Right frontal horn, tip at the foramen of Monro',tag:'Ideal',c:'ok',col:0x5fe08a,
 x:'This is the target (Kakarla grade 1). The side holes sit in CSF in front of the foramen of Monro, clear of the choroid plexus, which starts at the foramen and runs backward. The right side is used because the right frontal lobe is non-dominant in most people.',
 bed:'CSF returns as soon as the stylet comes out, the waveform is sharp, and the fluid in the tubing moves with the pulse.',
 act:'Nothing to change. Freehand placement at the bedside reaches this spot in roughly 3 of 4 attempts; image guidance raises that to over 9 of 10.'},
third:{n:'Through the foramen of Monro into the third ventricle',tag:'Works',c:'ok',col:0x5fe08a,
 x:'The catheter went about 1 to 2 cm too deep and slipped through the foramen into the third ventricle. It still sits in CSF and is counted as a good placement (Kakarla grade 1).',
 bed:'Drains and reads normally.',
 act:'Usually left alone. The fornix arches over the foramen and the hypothalamus forms the walls of the third ventricle, so some teams pull it back 1 to 2 cm if it lies deep. Watch memory, sodium and temperature.'},
contra:{n:'Across the midline into the opposite frontal horn',tag:'Works, not ideal',c:'warn',col:0xffc56b,
 x:'Aimed too far toward the midline, the catheter crossed the septum pellucidum into the left frontal horn (Kakarla grade 2).',
 bed:'It drains and reads ICP, because the two lateral ventricles normally connect through the foramina of Monro.',
 act:'Usually accepted and watched. It matters if the foramina are blocked by clot or a mass (a trapped ventricle): then the right side is not being drained and a second catheter may be needed. Crossing the septum can also nick a septal vein or the fornix.'},
short:{n:'Short: tip still in the frontal white matter',tag:'Does not drain',c:'bad',col:0xff7d6e,stop:1,
 x:'The catheter stopped before the ventricle, or missed a small or shifted ventricle and ended in brain tissue (Kakarla grade 2).',
 bed:'No CSF comes back, or only a few drops. The trace is damped and the number is unreliable. Nothing collects in the chamber.',
 act:'Not acceptable when drainage is needed: it is repositioned, ideally with image guidance. No more than about three passes at the bedside. An ICP bolt, by contrast, is placed in the white matter on purpose, but it only measures and cannot drain.'},
lat:{n:'Too far out: head of the caudate and internal capsule',tag:'Harmful',c:'bad',col:0xff5a4a,stop:1,
 x:'Aimed too far to the side, the catheter passed lateral to the frontal horn into the caudate head and the anterior limb of the internal capsule (Kakarla grade 3: tip in eloquent tissue).',
 bed:'No CSF. There may be a new weakness of the opposite face and arm if the internal capsule is bruised or bleeds.',
 act:'Removed and replaced along a corrected track. CT to look for a bleed. This is why the aim is checked against two landmarks, not one.'},
deep:{n:'Too deep: through the floor toward the hypothalamus and basal cisterns',tag:'Harmful',c:'bad',col:0xff5a4a,
 x:'Pushed in more than about 7 cm, the catheter crossed the frontal horn and went on through its floor, toward the hypothalamus, the optic pathways and the cisterns in front of the brainstem (Kakarla grade 3).',
 bed:'It may still drain, because the cisterns hold CSF, so drip alone does not prove a good position. Warning signs: very brisk clear CSF at great depth, new sodium or temperature swings, visual loss, or blood from a perforating artery.',
 act:'Withdrawn to the frontal horn or replaced, with a CT. The safe rule: CSF should come at about 4 to 5 cm, the catheter is then advanced soft (without the stylet) to about 5 to 6.5 cm at the skull, and never beyond 7 cm.'},
left:{n:'Left side instead of right',tag:'On purpose',c:'pur',col:0x7fb8ff,
 x:'The left frontal horn is chosen on purpose when the right side is a bad road: a right frontal hematoma, contusion, skull fracture or scalp wound in the way, a right ventricle squeezed shut by swelling, or a left ventricle that is the one trapped and enlarged.',
 bed:'Works the same. The track crosses the dominant frontal lobe, so a track bleed there has more to harm.',
 act:'Correct when planned. If you find a drain on the left, read the operative note before assuming a mistake.'},
both:{n:'Two drains, one in each frontal horn',tag:'On purpose',c:'pur',col:0x7fb8ff,
 x:'Two catheters are placed on purpose when one cannot do the job: both ventricles packed with clot, a foramen of Monro blocked so each side is trapped, or when alteplase is being given for a large ventricular bleed and the worse side needs its own catheter.',
 bed:'Each drain is leveled, charted and checked separately. Their outputs differ.',
 act:'More hardware means more infection and bleeding risk, so the second drain comes out as soon as it is not needed.'},
clotc:{n:'Catheter placed into the hematoma itself',tag:'On purpose',c:'pur',col:0x7fb8ff,text:1,
 x:'In minimally invasive clot removal (the MISTIE approach) a catheter is steered with image guidance into the middle of a brain hemorrhage, not into the ventricle. Alteplase is given down it every 8 hours and the liquefied clot drains out over days.',
 bed:'It drains dark old blood, not CSF, and it is not used to measure ICP. Output falls as the clot shrinks.',
 act:'Correct when planned. MISTIE III showed it is safe; the benefit depends on getting the clot down to about 15 mL or less.'},
post:{n:'From the back or side (Frazier, Keen or Dandy point)',tag:'On purpose',c:'pur',col:0x7fb8ff,text:1,
 x:'Other entry points are chosen in the operating room: Frazier point (parieto-occipital, used during posterior fossa surgery and for shunts), Keen point (above and behind the ear, into the trigone) and Dandy point (occipital).',
 bed:'Same care and leveling. A posterior catheter runs the length of the ventricle next to the choroid plexus, so it blocks more easily.',
 act:'Correct when planned.'}};
const PORD=['ok','third','contra','short','lat','deep','left','both','clotc','post'];
function geo(side){const top=surfAt(2.7*side,2.3,side<0?'R':'L');const eb=V(2.7*side,top,2.3);const dir=eb.clone().sub(SKC).normalize();const es=skullPt(dir,0.95);return{dir,es,out:es.clone().addScaledVector(dir,0.35)}}
function tipOf(k){const T=(DEV.evdTip||V(-1.27,-0.09,2.17)).clone(),g=geo(-1);
 if(k==='third')return V(-0.05,-0.6,1.45);if(k==='contra')return V(-T.x*0.95,T.y,T.z);if(k==='short')return g.out.clone().lerp(T,0.58);
 if(k==='lat')return T.clone().add(V(-1.55,-0.45,-0.1));if(k==='deep')return T.clone().add(T.clone().sub(g.out).normalize().multiplyScalar(2.4));return T}
function rxGroup(){const g=DEV.evd;if(!g)return null;let r=g.userData.rx;if(!r){r=new THREE.Group();g.add(r);g.userData.rx=r}while(r.children.length){const c=r.children.pop();if(c.geometry)c.geometry.dispose()}return r}
function origVis(g,on,tubing){for(const c of g.children){const nm=c.userData&&c.userData.name;if(nm==='External ventricular drain (catheter)'||(c.geometry&&c.geometry.type==='TorusGeometry'&&!c.userData.rx))c.visible=on;if(nm==='EVD tubing'||nm==='Burr hole')c.visible=tubing}}
function cathMesh(a,b,r){return new THREE.Mesh(vtube([b,b.clone().lerp(a,0.5),a],r||0.1,{n:30,r:10}),DM.sil)}
function placeDraw(frac){const g=DEV.evd;if(!g)return;const e=evd();const k=(e&&e.place)||ST.place||'ok';g.userData.place=k;const r=rxGroup();const K=PL[k]||PL.ok;
 if(k==='ok'&&frac==null){origVis(g,true,true);return}
 const R=geo(-1),L=geo(1);const tip=tipOf(K.text?'ok':k);const mk=(pos,col)=>{const s=new THREE.Mesh(new THREE.SphereGeometry(0.17,14,10),new THREE.MeshBasicMaterial({color:col,depthTest:false,transparent:true,opacity:0.95}));s.position.copy(pos);s.renderOrder=20;r.add(s)};
 if(frac!=null){origVis(g,false,true);const end=R.out.clone().lerp(tip,cl(frac,0.02,1));r.add(cathMesh(R.out,end,0.1));mk(end,0xffe27a);return}
 if(k==='left'||k==='both'){const tl=V(-tip.x,tip.y,tip.z);origVis(g,k==='both',k==='both');r.add(cathMesh(L.out,tl));mk(tl,K.col);{const bh=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.9,24),DM.hole);bh.position.copy(L.es);bh.quaternion.setFromUnitVectors(V(0,1,0),L.dir);r.add(bh)}
  const back=skullPt(V(-0.55,0.55,-0.2).normalize(),1.25);r.add(new THREE.Mesh(vtube([L.out,skullPt(V(0.3,0.9,0.15).normalize(),1.25),skullPt(V(-0.1,0.85,-0.2).normalize(),1.28),back,back.clone().add(V(-2,-0.5,0)),V(-8.5,TRAGUS_Y+9,0.4),V(-11.5,TRAGUS_Y+12,0.5)],0.08,{n:60,r:8}),DM.drain));
  if(k==='both')mk(tip,K.col);return}
 origVis(g,false,true);r.add(cathMesh(R.out,tip));mk(tip,K.col)}
function placeSet(k){const K=PL[k];ST.place=k;clearMarks();ensure3D();const e=evd();if(e){e.place=K.text?'ok':k;syncBlock(e);note('EVD tip position: '+K.n+'.')}placeDraw();placeView(k);refresh()}
function placeView(k){safe(()=>{const K=PL[k];if(K.text)return;setOpacity(0.12);setLayer('vent',true);setLayer('dev',true);setLayer('deep',k==='lat'||k==='deep'||k==='third');setLayer('art',false);setLayer('vein',false);if(typeof cortVessels==='function')cortVessels(false);
 const t=tipOf(k),o=geo(-1).out;if(k==='left'||k==='both')fly(0,1.2,20,V(0,1.4,2.2));else fly(-0.1,1.3,18,t.clone().lerp(o,0.35))})}
function ensure3D(){if(DEV.evd)return;buildEVD();DEV.chamber.position.set(-11.5,TRAGUS_Y+10,0.5);ST.demo=true;setLayer('dev',true);setLayer('skull',true)}
function dropDemo(){if(ST.demo&&!evd()){safe(()=>{clearDev('evd');LASTSIG='?'});}ST.demo=false;clearMarks()}

/* ---------- 3. watch it go in ---------- */
let MK=null,ANIM=0;
function clearMarks(){if(MK){G.dev.remove(MK);MK.traverse(o=>{if(o.geometry)o.geometry.dispose()});MK=null}if(ANIM){cancelAnimationFrame(ANIM);ANIM=0}}
function arc(a,b,off,n){const p=[];for(let i=0;i<=n;i++)p.push(skullPt(a.clone().lerp(b,i/n).normalize(),off));return p}
function line(pts,col,r){const m=new THREE.Mesh(vtube(pts,r||0.055,{n:Math.max(20,pts.length*3),r:6}),new THREE.MeshBasicMaterial({color:col,depthTest:false,transparent:true,opacity:0.95}));m.renderOrder=18;MK.add(m);return m}
function dot(p,col,s){const m=new THREE.Mesh(new THREE.SphereGeometry(s||0.2,14,10),new THREE.MeshBasicMaterial({color:col,depthTest:false}));m.position.copy(p);m.renderOrder=19;MK.add(m)}
function marks(aim){clearMarks();MK=new THREE.Group();G.dev.add(MK);const R=geo(-1);const N=V(0,-0.3,1).normalize(),M=V(0,R.dir.y,R.dir.z).normalize();
 const a1=arc(N,M,1.05,24),a2=arc(M,R.dir,1.05,10);line(a1,0xffe27a);line(a2,0x7fe0ff);dot(a1[0],0xffe27a);dot(a2[a2.length-1],0xff5a4a,0.26);
 MK.add(txt('Nasion',a1[0].clone().add(V(0,-0.9,0.5)),3.6,'#ffe27a'));MK.add(txt('11 cm back',a1[14].clone().add(V(2.4,0.6,0)),4.2,'#ffe27a'));MK.add(txt('3 cm out',a2[5].clone().add(V(-0.6,1.1,-1.2)),3.8,'#7fe0ff'));MK.add(txt('Kocher point',R.es.clone().add(V(-3.2,0.9,0.6)),4.6,'#ff9b8a'));
 if(aim){const can=V(-1.6,-4.4,7.3),tr=V(-7.6,TRAGUS_Y,0.6);const tip=tipOf('ok');line([R.out,R.out.clone().lerp(can,0.5),can],0xb8ffb0,0.04);line([R.out,R.out.clone().lerp(tr,0.5),tr],0xffb8f0,0.04);dot(can,0xb8ffb0);dot(tr,0xffb8f0);
  MK.add(txt('Inner corner of the eye',can.clone().add(V(0,-0.9,0)),5.4,'#b8ffb0'));MK.add(txt('Tragus',tr.clone().add(V(-0.4,-0.9,0)),3.2,'#ffb8f0'));line([R.out,tip],0xffffff,0.03)}}
function grow(done){if(ANIM)cancelAnimationFrame(ANIM);const T0=performance.now(),D=5200;const R=geo(-1),tip=tipOf('ok');const len=R.es.distanceTo(tip);
 const step=now=>{const u=cl((now-T0)/D,0,1);const f=u<0.75?u/0.75*0.82:0.82+(u-0.75)/0.25*0.18;placeDraw(f);const el=q('#dr-depth');if(el){const cm=Math.max(0,(len+0.35)*f-0.35);el.innerHTML=`Depth from the skull: <b>${cm.toFixed(1)} cm</b> ${f>=0.8?'<span class="ok">· the "give": CSF returns, stylet out, advance soft</span>':cm>1.2?'· through the frontal white matter':'· cortex'}`}
  DIRTY=true;if(u<1)ANIM=requestAnimationFrame(step);else{ANIM=0;placeDraw();if(done)done()}};ANIM=requestAnimationFrame(step)}
const INS=[
{t:'Before the drill',x:'Consent or an emergency decision, a recent CT on the screen, and the clotting checked: many units want an INR under about 1.4 and platelets over 100,000, with blood thinners reversed. Head of the bed about 30 degrees, head straight, hair clipped, wide chlorhexidine prep, full drapes, gown and mask. One dose of antibiotic before the cut; antibiotics are not continued for as long as the drain stays in.',go(){marks(false);pv(1);fly(-0.75,1.2,34,V(-0.5,0.5,1.5))}},
{t:'Landmarks: Kocher point',x:'From the nasion, measure 11 cm back along the midline (about 1 cm in front of the coronal suture), then 3 cm out to the right, in line with the middle of the pupil. Staying 3 cm off the midline keeps clear of the superior sagittal sinus and the veins that enter it. Staying in front of the coronal suture keeps clear of the motor strip.',go(){marks(false);pv(1);fly(-0.5,1.05,29,V(-0.8,1.2,3.6))}},
{t:'Aim with two landmarks',x:'The catheter is held at right angles to the skull. From the front it points at the inner corner of the eye on the same side; from the side it points at the tragus of the ear (some aim about 1 cm in front of it). Where those two planes meet is the foramen of Monro. Aiming with only one landmark is how catheters end up too far out or across the midline.',go(){marks(true);pv(0.5);fly(-0.75,1.2,30,V(-2.5,0.5,3))}},
{t:'Skin, twist drill, dura',x:'A short cut down to bone, then a hand twist drill held along the planned track. The drill gives way as it goes through the inner table: stop at once. The dura is opened with a needle or blade. Bleeding here can track into the epidural or subdural space.',go(){marks(false);pv(1);const R=geo(-1);fly(-0.5,0.75,13,R.es)}},
{t:'Advance the catheter',x:'The catheter, stiffened by a stylet, is advanced along the track. At about 4 to 5 cm there is a soft "give" as the tip enters the frontal horn. The stylet comes out and CSF should drip. The soft catheter is then slid in to about 5 to 6.5 cm at the skull, and never beyond 7 cm. No CSF by 7 cm means stop, pull out and re-aim; no more than about three passes.',anim:1,go(){clearMarks();pv(0.12);setLayer('vent',true);fly(-0.18,1.22,15,V(-1.2,1.6,2.3));grow()}},
{t:'CSF returns: what it tells you',x:'Clear CSF under pressure confirms the ventricle and shows how high the pressure is; let it out slowly, never in a rush. Bloody CSF is expected with a ventricular bleed. No CSF: the tip is in brain tissue, the ventricle is collapsed or shifted, or the catheter is plugged with tissue.',go(){clearMarks();placeDraw();pv(0.12);setLayer('vent',true);fly(-0.18,1.22,13,tipOf('ok'))}},
{t:'Tunnel, secure, connect',x:'The catheter is tunneled about 5 cm under the scalp and brought out through a separate small cut, so skin bacteria have a long way to travel. It is stitched in, the depth mark at the skin is charted, and a closed dressing goes on. Then the drainage set is connected with sterile technique.',go(){clearMarks();placeDraw();pv(1);fly(-0.9,0.8,22,V(-2,3,0))}},
{t:'Level, zero, set the height',x:'The transducer and the zero of the drip chamber are leveled at the tragus, which marks the foramen of Monro, and the transducer is zeroed to air. The chamber is set at the ordered height (often 10 to 20 cmH2O). CSF drains only when ICP is higher than that. Every time the bed or the head moves: clamp, re-level, reopen.',go(){clearMarks();placeDraw();pv(0.25);setLayer('vent',true);fly(-1.35,1.45,34,V(-5,-1,0.5))}},
{t:'Check the position',x:'A CT confirms where the tip is and looks for a track bleed. The position is graded (Kakarla): grade 1 is the frontal horn on the same side or the third ventricle; grade 2 is the opposite ventricle or non-eloquent brain; grade 3 is eloquent brain or a CSF space that was not the target. See the Tip position page for each of these.',go(){clearMarks();placeDraw();pv(0.12);setLayer('vent',true);setLayer('dev',true);safe(()=>sliceAt('cor',tipOf('ok')));fly(-0.3,1.2,18,V(-0.9,0.4,1.4))}}];
function pv(op){safe(()=>{if(typeof setSlice==='function')setSlice('off');setOpacity(op);setLayer('dev',true);setLayer('skull',true);setLayer('vein',false);setLayer('art',false);setLayer('flow',false);if(typeof cortVessels==='function')cortVessels(false)})}
function insGo(i){ST.ins=cl(i,0,INS.length-1);ensure3D();safe(()=>INS[ST.ins].go());DIRTY=true;NT.render()}

/* ---------- 4. the tab ---------- */
const css=document.createElement('style');css.textContent=`
#ntw .drs{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 8px}#ntw .drs button{flex:1 1 auto;background:#16222c;border:1px solid #2d4152;color:#c6d4df;border-radius:8px;padding:6px 8px;cursor:pointer;font-size:12.5px}
#ntw .drs button.on{background:#1d5568;border-color:#2bc4e0;color:#fff}
#ntw .drc{background:#121c25;border:1px solid #27394a;border-radius:10px;padding:8px 10px;margin:7px 0}#ntw .drc h4{margin:0 0 4px}
#ntw .drc ol,#ntw .drc ul{margin:4px 0 4px 18px;padding:0}#ntw .drc li{margin:3px 0}
#ntw .drb{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0}#ntw .drb button{background:#1b2c39;border:1px solid #35506a;color:#e3edf4;border-radius:8px;padding:6px 9px;cursor:pointer;font-size:12.5px;text-align:left;white-space:normal;flex:1 1 150px;min-height:34px}
#ntw .drb button.done{opacity:.55}#ntw .drb button.md{border-color:#7a62b8}#ntw .drb button.go{background:#17503a;border-color:#2fb36b}
#ntw .drf{border-left:3px solid #3a5a72;padding:3px 0 3px 8px;margin:5px 0}#ntw .drf.hit{border-color:#6fe39a}#ntw .drf.bad{border-color:#ff7d6e}#ntw .drf.ok{border-color:#6fe39a}#ntw .drf.warn{border-color:#f0b04a}#ntw .drf small{color:#8fa3b4;display:block}
#ntw .drtag{display:inline-block;font-size:11px;border-radius:20px;padding:1px 8px;margin-left:6px;border:1px solid}#ntw .drtag.ok{color:#6fe39a;border-color:#2f7d4e}#ntw .drtag.warn{color:#f0b04a;border-color:#8a6420}#ntw .drtag.bad{color:#ff7d6e;border-color:#8a3a30}#ntw .drtag.pur{color:#8fc4ff;border-color:#34628f}
#ntw .drp{display:block;width:100%;text-align:left;background:#15212b;border:1px solid #2a3d4d;color:#dfe9f1;border-radius:9px;padding:7px 9px;margin:4px 0;cursor:pointer;font-size:13px}#ntw .drp.on{border-color:#2bc4e0;background:#143644}
#ntw .dral{background:#3a1d14;border:1px solid #c8553a;color:#ffd9c8;border-radius:10px;padding:8px 10px;margin:6px 0;font-weight:600}
#ntw details.drd{margin:7px 0;background:#101922;border:1px solid #243544;border-radius:10px;padding:6px 10px}#ntw details.drd summary{cursor:pointer;font-weight:600;color:#cfe3ef}
#ntw .drnav{display:flex;gap:6px;align-items:center;margin:6px 0}#ntw .drnav button{background:#1b2c39;border:1px solid #35506a;color:#e3edf4;border-radius:8px;padding:6px 12px;cursor:pointer;min-height:34px}#ntw .drnav span{flex:1;text-align:center;color:#9fb3c3;font-size:12.5px}`;document.head.appendChild(css);
const SECS=[['fix','🔧 Find the cause'],['tip','📍 Tip position'],['ins','▶ Watch it go in'],['oth','🧵 Other drains, air']];
const WHY=`<details class="drd"><summary>Why do these drains stop working so often?</summary>
<p>In published series, between about 1 in 5 and nearly half of all drains block at least once. Most are cleared at the bedside; a smaller share need a new catheter.</p>
<ul style="margin:4px 0 4px 18px;padding:0"><li><b>Blood.</b> The catheter is about 1.5 mm wide inside with small side holes. Blood in the ventricles (ventricular or subarachnoid bleed, trauma) clots in it or over the holes. The more blood, the more blockages.</li>
<li><b>Tissue.</b> Bits of brain from the pass, or choroid plexus and the ventricle wall pulled against the holes when the ventricle is small or over-drained.</li>
<li><b>Slow flow.</b> A high chamber, long clamps or a kink let blood sit still and clot.</li>
<li><b>Debris.</b> Fibrin, protein and pus later in the stay, especially with infection.</li>
<li><b>Outside the head.</b> Closed stopcocks, kinks, a wet air filter and air locks. These are the quick fixes, and they are most common right after a turn or a trip to the scanner, so they are checked first.</li></ul>
<p><b>What lowers the risk:</b> a wider catheter when the CSF is bloody, tubing kept free and the chamber upright, clamping before the system is moved, hourly checks that the fluid still moves with the pulse, and, for large ventricular bleeds, scheduled alteplase through the drain (CLEAR III) in selected patients. Drains that rinse themselves with fluid are being studied.</p>
<p class="note">Not dripping does not always mean blocked: if the ICP is below the chamber height, a healthy drain does not drip.</p></details>`;
function head(b){return `<div class="drs">${SECS.map(s=>`<button data-sec="${s[0]}" class="${ST.sec===s[0]?'on':''}">${s[1]}</button>`).join('')}</div>`}
function noEvd(){const ok=NT.offers('evd');const list=[['sah','Ruptured aneurysm (bloody CSF)'],['ehyd','Acute hydrocephalus'],['ichcd','Bleed into the ventricle']].filter(x=>q('.chip[data-p="'+x[0]+'"]'));
 return `<div class="drc"><h4>No drain in place</h4><p>${ok?'This patient can have an external ventricular drain. Place one, then come back to make it fail and fix it.':'Open a case that uses a drain to practice on a live patient.'}</p>${ok?'<div class="drb"><button class="go" data-give="evd">💧 Place the drain now</button></div>':''}${list.length?NT.caseBtns(list):''}</div>`}
function live(e){const m=safe(()=>massNow(),{icp:10});const r=safe(()=>evdRate(m),0);const pr=e.pr&&!e.pr.fixed?e.pr:null;const lo=pr&&P[pr.k].low;
 const w=waveHTML(e,m)||EVDX.wave(m.icp,e.blocked?'blocked':e.open?'open':'closed');
 return `<div class="nums"><div><small>ICP on the monitor</small><strong class="${m.icp>22&&!lo?'bad':''}">${shown(e,m).toFixed(0)}</strong> mmHg${lo||e.blocked?' <span class="warn">?</span>':''}</div><div><small>Dripping now</small><strong>${r.toFixed(0)}</strong> mL/h</div><div><small>Chamber</small><strong>${e.open?e.level:'✕'}</strong> ${e.open?'cmH2O':'clamped'}</div><div><small>CSF</small><strong style="font-size:14px">${pr&&pr.k==='infect'?'cloudy':pr&&pr.k==='bleed'?'bright red':csfWord().replace(' (xanthochromic)','')}</strong></div></div>${w}`}
function card(k,full){const K=P[k];return `<div class="drc"><h4>${K.ic} ${E(K.n)}</h4><p><b>What you see.</b> ${E(K.see)}</p><p><b>Why it happens.</b> ${E(K.why)}</p><p><b>What to do.</b></p><ol>${K.todo.map(x=>`<li>${E(x)}</li>`).join('')}</ol><p class="bad"><b>Do not.</b> ${E(K.dont)}</p></div>`}
function fixHTML(){const e=evd();if(!e)return noEvd()+`<h4>The problems, one by one</h4>${ORDER.map(k=>`<details class="drd"><summary>${P[k].ic} ${E(P[k].n)}</summary>${card(k)}</details>`).join('')}`+WHY;
 const pr=e.pr;let h=live(e);
 if(!pr){h+=`<div class="drc"><h4>Make it go wrong</h4><p>The drain is working. Pick a problem to watch it happen and learn the fix, or let one happen without being told which.</p><div class="drb"><button class="go" data-test="1">🎲 Test me: something goes wrong</button></div><div class="drb">${ORDER.map(k=>`<button data-show="${k}">${P[k].ic} ${E(P[k].n)}</button>`).join('')}</div>
  <label style="display:flex;gap:7px;align-items:flex-start;margin-top:6px"><input type="checkbox" id="dr-auto" ${autoOn()?'checked':''}><span>Real-life mode: in cases with a drain, problems can appear on their own as time passes (clots are common when the CSF is bloody).</span></label></div>`+WHY;return h}
 const K=P[pr.k];
 if(pr.fixed){const mn=Math.round((pr.t1-pr.t0)*SC.unitMin);const ptFirst=pr.first==='check:pt';
  h+=`<div class="drc"><h4 class="ok">✔ Solved: ${E(K.n)}</h4>${pr.acts.length?`<div class="drf ok">${E(pr.acts[pr.acts.length-1][1])}</div>`:''}
  <p>${ptFirst?'<span class="ok">✔ You checked the patient first.</span>':'<span class="warn">Next time check the patient before the equipment.</span>'} Time to fix: <b>${mn} min</b>. Highest ICP on the way: <b>${Math.round(pr.peak||0)} mmHg</b>. ${pr.bad?`<span class="bad">Harmful or unneeded steps: ${pr.bad}.</span>`:'<span class="ok">No harmful steps.</span>'}</p>
  <div class="drb"><button class="go" data-test="1">🎲 Another one</button><button data-clear="1">Done</button></div></div>`+card(pr.k)+WHY;return h}
 h+=`<div class="dral">${pr.hidden?'⚠ '+E(K.alert):K.ic+' '+E(K.n)}</div>`;
 if(!pr.hidden)h+=card(pr.k);
 if(pr.found.length)h+=`<h4>What you found</h4>${pr.found.map(f=>`<div class="drf ${f[2]?'hit':''}"><small>${E(C[f[0]].n)}</small>${E(f[1])}</div>`).join('')}`;
 if(pr.acts.length)h+=`<h4>What you did</h4>${pr.acts.map(a=>`<div class="drf ${a[2]}"><small>${E(A[a[0]].n)}</small>${E(a[1])}</div>`).join('')}`;
 h+=`<h4>Check</h4><div class="drb">${CORD.map(c=>`<button data-chk="${c}" class="${pr.found.some(f=>f[0]===c)?'done':''}">${E(C[c].n)}</button>`).join('')}</div>
 <h4>Act</h4><p class="note">Purple borders need the neurosurgeon or a trained provider. Some of these choices are wrong on purpose.</p><div class="drb">${AORD.map(a=>`<button data-act="${a}" class="${A[a].md?'md':''}">${E(A[a].n)}</button>`).join('')}</div>
 <div class="drb">${pr.hidden?'<button data-reveal="1">Show me the answer</button>':''}<button data-clear="1">${pr.hidden?'Stop the test':'Put the drain back to normal'}</button></div>`;return h}
function tipHTML(){const e=evd();const cur=(e&&e.place&&e.place!=='ok'?e.place:ST.place)||'ok';const K=PL[cur];
 let h=`<p class="note">Tap a position to see it on the brain. The colored dot marks the catheter tip. ${e?'The drain in this patient responds: a tip in brain tissue cannot drain.':''}</p>`;
 h+=PORD.map(k=>`<button class="drp ${k===cur?'on':''}" data-pl="${k}">${E(PL[k].n)}<span class="drtag ${PL[k].c}">${PL[k].tag}</span></button>${k===cur?`<div class="drc"><p><b>What happened.</b> ${E(K.x)}</p><p><b>At the bedside.</b> ${E(K.bed)}</p><p><b>What is done.</b> ${E(K.act)}</p></div>`:''}`).join('');
 h+=`<details class="drd"><summary>How do you know the tip is in the wrong place?</summary><ul style="margin:4px 0 4px 18px;padding:0"><li>No CSF, or only a few drops, when the stylet comes out.</li><li>A damped trace from the start, and no movement of the fluid with the pulse.</li><li>CSF only at a depth beyond 7 cm.</li><li>A new deficit, or fresh blood from the catheter.</li><li>The CT after insertion is the proof: it is graded 1 (frontal horn on the same side, or third ventricle), 2 (opposite ventricle or non-eloquent brain) or 3 (eloquent brain or the wrong CSF space).</li></ul><p>Misplacement is more likely with small or shifted ventricles, trauma, and an entry point or angle that is off by only a few degrees.</p></details>`;return h}
function insHTML(){const s=INS[ST.ins];return `<div class="drnav"><button data-ins="${ST.ins-1}" ${ST.ins?'':'disabled'}>◀ Back</button><span>Step ${ST.ins+1} of ${INS.length}</span><button data-ins="${ST.ins+1}" ${ST.ins<INS.length-1?'':'disabled'}>Next ▶</button></div>
 <div class="drc"><h4>${ST.ins+1}. ${E(s.t)}</h4><p>${E(s.x)}</p>${s.anim?'<p id="dr-depth" class="note">Depth from the skull: 0.0 cm</p><div class="drb"><button data-ins="'+ST.ins+'">↻ Play it again</button></div>':''}</div>
 <div class="drb">${INS.map((x,i)=>`<button data-ins="${i}" class="${i===ST.ins?'go':''}" style="flex:1 1 120px">${i+1}. ${E(x.t)}</button>`).join('')}</div>
 <div class="drb"><button data-cut="evd">🔍 Layer by layer: insertion cutaway</button><button data-sec="tip">📍 What if it ends up in the wrong place?</button></div>
 <p class="note">The lines are drawn on this model's skull: yellow is the midline measurement from the nasion, blue is the 3 cm step to the right, green and pink are the two aiming lines.</p>`}
const OTH=`<div class="drc"><h4>🫧 Air: normal, dangerous, or a mistake?</h4>
<p><b>Air in the head after surgery is expected.</b> After a burr hole, craniotomy or drain placement a little air sits under the skull in front (it rises to the highest point) and is absorbed over 1 to 3 weeks. After a chronic subdural is washed out, air fills the space where the fluid was until the brain re-expands.</p>
<p><b>Air under tension is an emergency.</b> If air keeps entering and cannot leave, it squeezes the frontal lobes: worsening headache, drowsiness, new weakness. On CT the frontal poles are pushed apart and pointed (the "Mount Fuji" sign). It needs urgent release.</p>
<p><b>New air with a drain in place means the system is pulling it in:</b> a line that came apart, a chamber or bag left far too low (siphoning), or a skull base leak. Clamp, level, call.</p>
<p><b>Air in the tubing</b> is a set-up problem: in the transducer line it flattens the waveform and makes the ICP read falsely low; in the drainage line it can stop the flow (air lock). It is flushed out away from the patient, never toward the brain.</p>
<p class="note">Air is not put into a drain on purpose in modern practice.</p></div>
<div class="drc"><h4>🧵 Lumbar drain</h4>
<p><b>What it is for.</b> CSF leaks, spinal cord protection in aortic surgery, a drainage trial in normal pressure hydrocephalus. It drains from below, so it is never used with a mass, a shift or blocked ventricles: the brain would be pulled down through the foramen magnum.</p>
<p><b>Not draining.</b> Check the patient, then clamps, kinks, the level and whether the catheter has slid out at the back (wet dressing). The thin catheter blocks and kinks easily; it is not flushed at the bedside.</p>
<p><b>Too much.</b> Over-drainage is the main danger: headache that is worse upright, then drowsiness, a dilating pupil or new weakness. Clamp, lay the patient flat and call. Many orders cap the volume (for example 10 to 15 mL an hour).</p>
<p><b>Also watch.</b> Leg pain or weakness (nerve root or a spinal hematoma), fever and neck stiffness (meningitis), a snapped catheter on removal.</p></div>
<div class="drc"><h4>🩸 Subdural drain (after burr holes)</h4>
<p><b>Where it sits, on purpose.</b> In the subdural space over the brain surface, or just outside the skull under the scalp (subgaleal). It is not meant to be in the brain or the ventricle. It drains by gravity with the bag below head level, usually for 24 to 48 hours.</p>
<p><b>Normal.</b> Dark "motor oil" fluid at first, clearing to straw. Output falls as the brain re-expands.</p>
<p><b>Not normal.</b> Bright red blood (fresh bleeding), clear watery fluid in volume (it may be draining CSF), no output with a worse patient (blocked, with fluid building up again), a seizure, or a drain that has slipped into the brain. Each needs a neuro check, a call and usually a CT.</p>
<p><b>Do not</b> put it on suction unless ordered, lift the bag above the head, or sit the patient up early against the order.</p></div>
<div class="drc"><h4>📈 ICP bolt (probe in brain tissue)</h4>
<p><b>On purpose in the brain.</b> The sensor sits about 2 cm into the frontal white matter. It measures only; it cannot drain.</p>
<p><b>Numbers that do not fit the patient.</b> It is zeroed once before insertion and cannot be re-zeroed, so it can drift by a few mmHg over days. A sudden step, a flat line or a negative number is a device fault until proven otherwise: check the patient, then the cable and connection, then call. A broken fiber or a probe that has backed out needs replacing.</p>
<p><b>One site, one pressure.</b> With a mass on the other side or in the temporal lobe, the true pressure there can be higher than the number shown.</p></div>`;
NT.reg('drain','🚰 Drains',{order:2.5,
 render(b){let body=ST.sec==='fix'?fixHTML():ST.sec==='tip'?tipHTML():ST.sec==='ins'?insHTML():OTH+`<div class="drb"><button data-dev="ld">Lumbar drain card</button><button data-dev="sdd">Subdural drain card</button><button data-dev="icp">ICP bolt card</button><button data-dev="evd">Ventricular drain card</button></div>`;
  b.innerHTML=head()+body;
  const on=(sel,fn)=>b.querySelectorAll(sel).forEach(x=>x.onclick=()=>fn(x.dataset,x));
  on('[data-sec]',d=>{if(ST.sec==='ins'&&d.sec!=='ins')clearMarks();ST.sec=d.sec;if(d.sec==='ins'){insGo(ST.ins);return}NT.render()});
  on('[data-give]',d=>{NT.give(d.give);setTimeout(()=>NT.render(),500)});on('[data-case]',d=>NT.startCase(d.case));
  on('[data-show]',d=>begin(d.show,{hidden:false}));
  on('[data-test]',()=>{const e=evd();if(!e)return;const m=safe(()=>massNow(),{icp:10});const dry=safe(()=>evdRate(m),1)<0.5&&!e.blocked;let pool=bloody()?['clot','clot','clot','kink','stop','filter','air','slit','migr','disc','bleed','infect']:['clot','kink','stop','filter','air','slit','migr','disc','infect','kink','stop'];if(dry)pool=pool.concat(['none','none','none']);
   const last=e.pr&&e.pr.k;pool=pool.filter(k=>k!==last);begin(pool[Math.floor(Math.random()*pool.length)],{hidden:true})});
  on('[data-chk]',d=>check(d.chk));on('[data-act]',d=>doAct(d.act));on('[data-clear]',()=>clear());
  on('[data-reveal]',()=>{const e=evd();if(e&&e.pr){e.pr.hidden=false;refresh()}});
  on('[data-pl]',d=>placeSet(d.pl));on('[data-ins]',d=>insGo(+d.ins));
  on('[data-cut]',d=>{if(window.__cut&&window.__cut.open)window.__cut.open(d.cut)});
  on('[data-dev]',d=>{if(window.DEVINFO&&window.DEVINFO.open)window.DEVINFO.open(d.dev)});
  const au=b.querySelector('#dr-auto');if(au)au.onchange=()=>{safe(()=>localStorage.setItem('evd:auto',au.checked?'1':'0'));const e=evd();if(e)e.auto=null};
 },
 hide(){dropDemo()}});
/* a new case or a removed drain clears the demo device and the guide lines */
if(typeof start==='function'){const _s=start;start=function(){ST.place=null;ST.demo=false;clearMarks();return _s.apply(this,arguments)}}
window.EVDREAL={P,PL,begin,clear,check,act:doAct,placeSet,insGo,open,state:ST};
})();
