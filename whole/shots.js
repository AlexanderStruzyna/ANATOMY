// Whole-patient simulator: what the 3D body shows at each step of a case.
// Every treatment and test has its own shot: where the camera stands, which layers are solid, see-through or off, which
// parts are hidden, and what the labels point at. A step that would repeat an earlier picture is turned to a new angle.
// ui.js then makes see-through whatever still stands between the camera and the things the labels point at.
const IVL = [21, 105, 10], IVR = [-21, 105, 10], WRIST = [-26, 84, 10.5];
const KID = ['bowel', 'colon', 'stomach', 'liver', 'pancreas', 'spleen', 'gb'], GUT = ['bowel', 'colon'];
const heart = (d, lb, x) => ({c: [2, 123.5, 12], w: 19, h: 19, d, lb, ...x});
const brain = (d, lb, x) => ({c: [0, 157, 9], w: 19, h: 18, d, lb, ...x});
const kidney = (d, lb, x) => ({c: [0, 105, 8], w: 28, h: 24, d, lb, hide: d[2] > 0 ? KID : [], ...x});
const vessels = (d, lb, x) => ({c: [0, 96, 10], w: 62, h: 130, d, L: {skin: 1, muscle: 0, bone: 0, organ: 0, vessel: 2}, lb, ...x});
const arm = (at, d, lb, x) => ({c: [at[0] * .95, at[1] + 4, at[2]], w: 20, h: 30, d, L: {skin: 1, muscle: 0, vessel: 2}, lb: [[lb, at]], ...x});
const whole = (d, lb, x) => ({c: [0, 84, 9], w: 72, h: 172, d, lb, ...x});
export const SHOT = {
  // ---- air
  o2: {c: [0, 150, 12], w: 24, h: 26, d: [.25, .1, 1], L: {skin: 2}, lb: [['Oxygen at the nose and mouth', [0, 150.5, 20.5]]]},
  o2t: {c: [0, 136, 12], w: 34, h: 44, d: [-.4, .1, 1], lb: [['Enough oxygen, not more', 'trachea'], ['Lungs', 'rul']]},
  nrb: {c: [0, 150, 12], w: 24, h: 26, d: [-.7, .1, 1], L: {skin: 2}, lb: [['Mask with a reservoir bag: the most oxygen a mask can give', [0, 149.5, 20.5]]]},
  hfnc: {c: [0, 142, 12], w: 30, h: 40, d: [.9, .05, .5], lb: [['Warm fast flow through the nose', [0, 151.5, 20.5]], ['Washes out the dead space of the throat', 'trachea']]},
  niv: {c: [0, 132, 11], w: 40, h: 56, d: [.5, .15, 1], L: {bone: 1}, lb: [['Tight mask: pressure pushes air in', [0, 150, 20.5]], ['Pressure holds the lungs open', 'lul']]},
  bvm: {c: [0, 148, 12], w: 26, h: 30, d: [1, .25, .2], L: {skin: 2}, lb: [['Mask sealed on the face, jaw lifted', [0, 149, 20.5]]]},
  suction: {c: [0, 147, 12], w: 20, h: 22, d: [.8, -.1, .8], lb: [['Mouth and throat cleared', [0, 147.5, 17]], ['Airway', 'larynx']]},
  ramp: {c: [0, 134, 9], w: 44, h: 64, d: [1, .05, .08], L: {skin: 2}, lb: [['Ear level with the breastbone', [0, 152, 9]], ['Shoulders raised', [0, 136, 4]]]},
  situp: {c: [0, 120, 9], w: 44, h: 84, d: [-1, .08, .15], L: {skin: 1, bone: 1}, lb: [['Diaphragm drops, lungs get room', 'diaphragm'], ['Less blood returns from the legs', [0, 92, 8]]]},
  lpv: {c: [0, 122, 10], w: 34, h: 34, d: [.1, .05, 1], L: {bone: 0}, lb: [['Small breaths: 6 mL/kg', 'lul'], ['Stiff, wet lung tears if overstretched', 'rll']]},
  peep: {c: [0, 119, 10], w: 34, h: 30, d: [-.55, -.2, 1], L: {bone: 1}, lb: [['Pressure left in at the end of the breath holds the bases open', 'rll'], ['Left base', 'lll']]},
  prone: {c: [0, 121, 7], w: 36, h: 36, d: [.25, .2, -1], L: {bone: 1}, hide: ['scapR', 'scapL'], lb: [['Back of the lungs: most of the lung, and now on top', 'rll'], ['Left lower lobe', 'lll']]},
  nebs: {c: [0, 128, 9], w: 30, h: 30, d: [-.2, .1, 1], L: {bone: 0}, see: ['rul', 'rml', 'rll', 'lul', 'lll'], hide: ['heart', 'coronary'], lb: [['Mist reaches the small airways', 'bronchiR'], ['Tight airways open', 'bronchiL']]},
  // ---- fluid and blood
  ns: arm(IVL, [.6, .1, 1], 'Salt water into the arm vein'), lr: arm(IVR, [-.6, .1, 1], 'Balanced fluid into the arm vein'),
  smallbolus: {c: [4, 118, 11], w: 40, h: 44, d: [.5, .2, 1], L: {skin: 1, bone: 0, vessel: 2, organ: 1}, see: [], lb: [['250 to 500 mL, then look again', IVL], ['The heart decides if it wanted it', 'heart']]},
  sepfl: vessels([.3, .1, 1], [['Leaking, widened vessels', [9, 60, 9]], ['30 mL/kg refills the space', [0, 112, 12]]]),
  burnfl: whole([.35, .2, 1], [['Burned skin leaks plasma for 24 hours', [0, 112, 19]]], {L: {skin: 2}}),
  rhabdofl: kidney([.2, .1, -1], [['Fluid flushes muscle pigment through the kidneys', 'kidR'], ['Left kidney', 'kidL']]),
  dkafl: kidney([.15, .25, 1], [['Kidneys lost liters of water with the glucose', 'kidL'], ['Right kidney', 'kidR']]),
  warmfl: arm(IVR, [-.3, .3, 1], 'Fluid warmed to body temperature'), albumin: {c: [0, 106, 11], w: 34, h: 34, d: [-.3, .15, 1], lb: [['Albumin stays in the vessels and holds water there', 'liver']]},
  hts3: brain([.3, .9, .5], [['Salt pulls water out of swollen brain cells', 'cerebL']], {see: ['cranium']}), d10: arm(IVR, [-.8, .15, .7], 'Steady glucose by vein'),
  prbc: {c: [8, 118, 11], w: 40, h: 46, d: [.7, .1, 1], L: {skin: 1, bone: 0, organ: 1, vessel: 2}, lb: [['Red cells carry the oxygen', IVL], ['To the heart and out', 'heart']]},
  hb8: {c: [-8, 118, 11], w: 40, h: 46, d: [-.7, .1, 1], L: {skin: 1, bone: 0, organ: 1, vessel: 2}, lb: [['One unit, then measure again', IVR], ['Heart', 'heart']]},
  washed: arm(IVL, [.9, .2, .6], 'Washed cells: less potassium'), wb: {c: [0, 112, 11], w: 46, h: 62, d: [-.25, .1, 1], L: {skin: 1, bone: 0, organ: 1, vessel: 2}, lb: [['Whole blood: cells, plasma and platelets together', IVR], ['Heart', 'heart']]},
  ffp: {c: [-3, 111, 12], w: 26, h: 24, d: [-.6, .2, 1], hide: ['ribsR', 'ribsL', 'sternum'], lb: [['Plasma: the clotting factors the liver makes', 'liver']]},
  plt1: {c: [6, 110, 10], w: 22, h: 20, d: [1, .15, .5], hide: ['ribsL'], lb: [['Platelets plug the hole first', 'spleen']]},
  cryo: {c: [-3, 111, 12], w: 26, h: 24, d: [.2, .5, 1], hide: ['ribsR', 'ribsL', 'sternum'], lb: [['Fibrinogen: the mesh of the clot', 'liver']]},
  mtp: vessels([-.3, .12, 1], [['Red cells, plasma and platelets 1:1:1', [0, 112, 12]], ['Large lines', IVR]], {c: [0, 104, 10], w: 60, h: 100}),
  // ---- circulation drugs
  norepi: vessels([.25, .1, 1], [['Small arteries tighten: pressure rises', [9, 60, 9]], ['Given into a central vein', [3, 132, 12]]]),
  vaso: vessels([-.6, .15, 1], [['A second way to tighten the vessels', [-9, 60, 9]], ['Gut and skin vessels tighten most', [0, 100, 12]]]),
  phenyl: vessels([.9, .1, .5], [['Pure squeeze of the arteries', [9, 60, 9]]], {c: [0, 70, 9], h: 110}),
  epi: {c: [2, 124, 11], w: 30, h: 32, d: [-.3, .1, 1], L: {bone: 0, vessel: 2}, lb: [['Faster, stronger beat', 'heart'], ['Vessels tighten', [3, 132, 12]], ['Airways open', 'trachea']]},
  dobut: heart([-.7, .15, 1], [['Stronger squeeze of the ventricle', 'heart']]), calcium: heart([.95, .25, .45], [['Calcium lets the heart muscle and vessels contract', 'heart']]),
  esmolol: heart([.55, -.35, 1], [['Slower rate, less force: less stress on the wall', 'heart']]), ratectl: heart([-.3, .6, 1], [['Slower rate: the ventricle has time to fill', 'heart']]),
  amio: heart([-.95, .3, .35], [['Slows conduction through the scar', 'heart']]), digifab: heart([.1, .7, .8], [['Antibody binds digoxin: the pump in the cells restarts', 'heart']]),
  mag: heart([.35, .1, -1], [['Magnesium steadies the cell membrane', 'heart']], {hide: ['tspine', 'ribsL', 'ribsR']}),
  nitro: {c: [2, 118, 11], w: 34, h: 40, d: [.4, .1, 1], L: {bone: 0, vessel: 2}, lb: [['Veins widen: less blood returns to the heart', [-1.5, 112, 10]], ['Filling pressure falls', 'heart']]},
  lasix: kidney([.2, .1, -1], [['Kidneys pass more salt and water', 'kidL'], ['Right kidney', 'kidR']]),
  lasixhi: kidney([-.35, .25, 1], [['A dose large enough to reach the tubule', 'kidR'], ['Second drug blocks the next segment', 'kidL']]),
  hydrocort: {c: [0, 109, 8], w: 20, h: 16, d: [.1, .3, 1], hide: KID, lb: [['Adrenal glands cannot make enough cortisol', 'adrenal']]},
  // ---- metabolic
  insulin: {c: [0, 108, 12], w: 28, h: 24, d: [.1, .35, 1], hide: ['stomach', 'bowel', 'colon', 'ribsL', 'ribsR', 'sternum'], lb: [['Insulin moves glucose and potassium into cells', 'pancreas'], ['Liver stops making glucose and ketones', 'liver']]},
  kcl: heart([.2, .75, .7], [['Potassium between 4 and 5 keeps the rhythm steady', 'heart']]),
  dextrose: brain([0, 1, .25], [['Fuel reaches the brain within a minute', 'cerebR']], {see: ['cranium']}),
  glucchk: {c: [-27, 74, 15], w: 16, h: 20, d: [-.4, .1, 1], L: {skin: 2}, lb: [['One drop of blood from a fingertip', [-27, 69, 16]]]},
  hyperk: heart([0, -.55, 1], [['Calcium shields the heart; insulin and albuterol hide potassium in cells', 'heart']]),
  bicarb: {c: [0, 114, 9], w: 34, h: 40, d: [-.5, .1, -1], L: {bone: 1}, lb: [['Lungs must blow off the carbon dioxide it makes', 'rll'], ['Kidneys make the lasting bicarbonate', 'kidR']]},
  thiamine: brain([.2, .2, -1], [['Thiamine protects the deep brain before any glucose', 'stem']], {see: ['cranium', 'cbl']}),
  // ---- brain drugs
  naloxone: brain([.35, .15, -1], [['Breathing center wakes up', 'stem']], {c: [0, 152, 8], w: 14, h: 14, see: ['cranium', 'cbl', 'cspine']}),
  benzo: brain([0, 1, .3], [['Quiets the firing cortex', 'cerebL']], {see: ['cranium']}), aed: brain([-.85, .45, .5], [['Keeps the seizure from returning', 'cerebR']], {see: ['cranium']}),
  seizppx: brain([.85, .45, .5], [['One week of seizure prevention', 'cerebL']], {see: ['cranium']}),
  osm: brain([.3, .95, .55], [['Water drawn out of the brain into the blood', 'cerebR'], ['Pressure in the skull falls for a few hours', 'vent']], {see: ['cranium']}),
  sedate: brain([-.5, .2, 1], [['Pain and fear switched down', 'cerebR']], {see: ['cranium']}),
  permbp: {c: [0, 150, 9], w: 26, h: 34, d: [.9, .15, .6], L: {bone: 1, vessel: 2}, lb: [['Pressure pushes blood through the narrowed arteries', [3.2, 154.2, 11]]]},
  analg: {c: [0, 140, 7], w: 26, h: 50, d: [.6, .15, -1], L: {bone: 1}, lb: [['Pain signals blocked in the cord and brain', 'stem'], ['Less pain: deeper breaths, less epinephrine', [0, 132, 6]]]},
  // ---- infection, clotting and others
  cultures: arm(IVR, [-.9, .1, .5], 'Two sets of blood cultures, two sites'), tetanus: {c: [19, 128, 9], w: 20, h: 24, d: [.9, .15, .6], L: {skin: 1, muscle: 2}, lb: [['Injection into the shoulder muscle', [20, 129, 10]]]},
  ppi: {c: [4, 111, 13], w: 22, h: 20, d: [.4, .1, 1], hide: ['ribsL', 'ribsR', 'sternum', 'liver'], lb: [['Acid switched off: the clot on the ulcer holds', 'stomach']]},
  octreo: {c: [0, 108, 12], w: 30, h: 26, d: [-.4, .25, 1], hide: ['ribsL', 'ribsR', 'sternum', 'bowel', 'colon'], lb: [['Less blood flows into the gut veins', 'pancreas'], ['Portal vein pressure falls', 'liver']]},
  pcc: {c: [-3, 111, 12], w: 26, h: 24, d: [-.9, .1, .5], hide: ['ribsR'], lb: [['Concentrated clotting factors: reverses warfarin in minutes', 'liver']]},
  vitk: {c: [-3, 111, 12], w: 26, h: 24, d: [.1, -.5, 1], hide: ['ribsR', 'ribsL', 'bowel', 'colon', 'stomach'], lb: [['The liver makes new clotting factors over 12 hours', 'liver']]},
  ddavp: vessels([.5, .2, 1], [['Vessel walls release stored clotting protein', [9, 60, 9]]], {c: [0, 70, 9], h: 100}),
  rhig: {c: [0, 86, 10], w: 26, h: 24, d: [.5, .2, 1], lb: [['Protects future pregnancies when the mother is Rh negative', 'uterus']]},
  cyanokit: {c: [0, 124, 11], w: 36, h: 40, d: [.3, .2, 1], L: {bone: 0}, lb: [['Binds cyanide so cells can use oxygen again', 'heart'], ['Turns the skin and urine red', [0, 132, 18]]]},
  // ---- positioning and care
  hob: {c: [0, 138, 9], w: 44, h: 60, d: [1, .06, .1], L: {skin: 1, bone: 1, vessel: 2}, lb: [['Neck veins drain the head', [3.5, 142, 11]], ['Head up 30 degrees, neck straight', [0, 156, 9]]]},
  warm: whole([.45, .2, 1], [['Warm air blanket, warm room, warm fluids', [0, 112, 19]]], {L: {skin: 2}}), cool: whole([-.45, .2, 1], [['Ice water or mist and fans, to 102.2 °F (39 °C) within 30 minutes', [0, 112, 19]]], {L: {skin: 2}}),
  gentle: {c: [0, 120, 11], w: 44, h: 60, d: [.2, .5, 1], L: {skin: 1, bone: 1}, lb: [['A cold heart fibrillates if jolted', 'heart']]},
  tilt: {c: [0, 96, 11], w: 34, h: 36, d: [1, .3, .6], lb: [['Uterus rolled off the large vein', 'uterus'], ['Blood returns to the heart again', [-1.5, 104, 9]]]},
  tele: {c: [1, 124, 12], w: 34, h: 32, d: [.15, .1, 1], L: {skin: 2}, lb: [['Continuous rhythm monitoring', [5, 119, 19.5]], ['Leads on the chest', [-6, 131, 19]]]},
  icuobs: whole([.6, .3, 1], [['Hourly checks: brain, breathing, urine, bleeding', [0, 112, 19]]]),
  serialabd: {c: [0, 100, 12], w: 34, h: 36, d: [-.25, .35, 1], L: {skin: 2}, lb: [['Examined again every few hours by the same person', [0, 100, 19.5]]]},
  nocontrast: kidney([-1, .1, .25], [['Contrast dye is one more hit to this kidney', 'kidR']], {hide: ['ribsR', 'liver', 'colon', 'bowel']}),
  renaldose: kidney([1, .1, .25], [['Drugs the kidney clears build up: lower doses', 'kidL']], {hide: ['ribsL', 'spleen', 'colon', 'bowel', 'stomach']}),
  nonephro: kidney([.1, .9, .5], [['No anti-inflammatory painkillers, no gentamicin', 'kidL'], ['Right kidney', 'kidR']], {hide: [...KID, 'diaphragm', 'heart', 'lll', 'rll', 'lul', 'rml', 'rul']}),
  fluidrest: kidney([-.15, .1, -1], [['Kidneys clear the extra water slowly', 'kidR']]), stopsglt: kidney([.5, .3, 1], [['Drug makes the kidneys dump glucose', 'kidL']]),
  feed: {c: [2, 104, 13], w: 28, h: 30, d: [.3, .2, 1], hide: ['ribsL', 'ribsR', 'sternum', 'liver'], lb: [['Food into the gut within 24 to 48 hours', 'stomach'], ['The gut wall stays a barrier', 'bowel']]},
  is: {c: [0, 122, 10], w: 36, h: 36, d: [.6, .25, 1], L: {bone: 1}, lb: [['Ten deep breaths an hour keep the bases open', 'lll'], ['Right base', 'rll']]},
  iapmon: {c: [0, 84, 11], w: 22, h: 20, d: [.2, -.3, 1], hide: ['hipR', 'hipL', 'bowel', 'colon'], lb: [['Pressure in the belly is measured through the bladder', 'bladder']]},
  fhr: {c: [0, 94, 13], w: 28, h: 28, d: [-.4, .15, 1], L: {skin: 1}, lb: [['Fetal heart rate: the first sign the mother is short of blood', 'uterus']]},
  dry: null,
  // ---- tests
  fast: {c: [-5, 104, 10], w: 30, h: 30, d: [-.75, -.2, .9], hide: ['ribsR', 'ribsL', 'sternum', 'bowel', 'colon'], lb: [['Between liver and kidney: where blood shows first', [-8.5, 104, 7.5]], ['Liver', 'liver'], ['Right kidney', 'kidR'], ['Blood', 'hperit']]},
  cxr: {c: [0, 121, 10], w: 38, h: 40, d: [0, 0, 1], L: {skin: 0, muscle: 0, bone: 2, organ: 1, vessel: 0}, lb: [['Lung fields', 'rul'], ['Heart shadow', 'heart'], ['Diaphragm', 'diaphragm']]},
  pxr: {c: [0, 86, 9], w: 36, h: 28, d: [0, 0, 1], L: {skin: 0, muscle: 0, bone: 2, organ: 0, vessel: 0}, lb: [['Pubic symphysis', [0, 78.5, 13]], ['Sacroiliac joints', [-6, 90, 5]], ['Hip joints', [9, 84, 9]]]},
  ecg: {c: [1, 122, 12], w: 40, h: 40, d: [-.15, .15, 1], L: {skin: 2}, lb: [['Six leads across the chest', [5, 120, 19.5]], ['Limb leads', [-14, 132, 15]]]},
  abg: arm(WRIST, [-.5, .2, 1], 'Blood from the artery at the wrist', {w: 16, h: 22}), labs: arm(IVL, [.3, .3, 1], 'Blood from the vein at the elbow'), teg: arm(IVR, [-.2, -.2, 1], 'Whole-blood clotting test: result in minutes'),
  echo: heart([1, -.05, .45], [['Ultrasound between the ribs: squeeze, filling, fluid', 'heart']], {w: 22, h: 22, hide: ['ribsL', 'lul', 'lll']}),
  cthead: brain([0, 1, .06], [['Sliced from the top down', 'cerebR'], ['Left hemisphere', 'cerebL']], {see: ['cranium']}),
  cthead2: brain([0, .95, -.45], [['Same slices 6 hours later: has it grown?', 'cerebL']], {see: ['cranium']}),
  ctpan: {c: [0, 106, 9], w: 44, h: 124, d: [-1, .05, .12], L: {skin: 1, bone: 2}, lb: [['Head to pelvis in one pass', [0, 150, 9]], ['Only when the pressure holds', [0, 100, 16]]]},
  cta: vessels([-.2, .1, 1], [['Contrast lights up the arteries', [2, 112, 8]]], {c: [0, 112, 10], w: 50, h: 96}),
  rug: {c: [0, 82, 10], w: 22, h: 22, d: [1, .1, .35], hide: ['hipL', 'femL'], lb: [['Dye up the urethra before any catheter', 'bladder']]},
  // ---- procedures and surgery without a device of their own
  block: null, fblock: null, pressure: null, crrtfix: {c: [-3, 132, 12], w: 26, h: 34, d: [-.6, .1, 1], L: {skin: 1, bone: 1, vessel: 2}, lb: [['Catheter tip in the large vein', [-2.5, 130, 12]], ['Circuit checked at the machine', [-5, 142, 15.5]]]},
  pcentesis: {c: [6, 98, 13], w: 30, h: 28, d: [1, -.05, .7], L: {skin: 1}, lb: [['Needle through the left lower belly wall', [11, 92, 16]], ['Fluid sent for cell count and culture', 'perit']]},
  egd: {c: [2, 122, 11], w: 26, h: 50, d: [.5, .1, 1], hide: ['ribsL', 'ribsR', 'sternum', 'heart', 'coronary', 'lul', 'lll', 'liver'], lb: [['Camera down the esophagus', 'eso'], ['Bleeding point clipped or banded', 'stomach']]},
  tips: {c: [-3, 111, 12], w: 26, h: 24, d: [-.2, .2, 1], hide: ['ribsR', 'ribsL', 'sternum'], L: {vessel: 2}, lb: [['A channel through the liver lowers the portal pressure', 'liver']]},
  pci: heart([.45, .3, 1], [['Wire and stent open the blocked artery', [4.2, 126, 15.6]]], {L: {vessel: 2}}),
  ablate: heart([.8, -.3, .7], [['Catheter burns the channel through the scar', [5.5, 119, 14]]]),
};
// a view turned to a new angle (n = how many earlier steps already used it)
const TURN = [0, 34, -34, 62, -62, 96, -96, 20, -20, 130], ZOOM = [1, .86, .86, 1.12, 1.12, .78, .78, .7, .7, 1.2], TILT = [0, .12, .12, -.1, .22, .05, .3, .35, -.15, .2];
export function turn(view, n, VIEWS) {
  const v = {...(typeof view === 'string' ? VIEWS[view] : view)}; if (!n) return v; n = (n - 1) % (TURN.length - 1) + 1; const a = TURN[n] * Math.PI / 180, [x, y, z] = v.d, c = Math.cos(a), s = Math.sin(a);
  v.d = [x * c + z * s, y + TILT[n], -x * s + z * c]; v.w *= ZOOM[n]; v.h *= ZOOM[n]; return v;
}
export const sig = v => v ? [...v.c.map(n => Math.round(n / 3)), ...(() => { const l = Math.hypot(...v.d); return v.d.map(n => Math.round(n / l * 4)); })(), Math.round(Math.log(v.h) * 4)].join(',') : '';
// problems whose own view has to come from one side to show what the labels name
export function PV(pid, p) {
  if (!p) return null; const sg = p.side === 'L' ? 1 : -1;
  if (pid === 'sdh' || pid === 'edh') return {c: [sg * 2.5, 157, 9], w: 20, h: 19, d: [sg * 1, .5, .5]};
  if (pid === 'htx') return {c: [sg * 8, 118, 8], w: 26, h: 34, d: [sg * .95, .08, -.6], see: ['ribs' + (sg > 0 ? 'L' : 'R'), 'scap' + (sg > 0 ? 'L' : 'R')]};
  if (pid === 'liver') return {c: [-6, 108, 11], w: 26, h: 28, d: [-.3, .1, 1]};
  if (pid === 'spleen') return {c: [8, 106, 10], w: 24, h: 26, d: [.9, .1, .7]};
  return null;
}
