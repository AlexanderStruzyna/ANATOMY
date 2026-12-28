// The cases that schools play with questions built in. case.js plays them, show.js draws what each `show` asks for.
//   stage: starts a new stage, named in the bar across the top.
//   lesson: one screen of the part to learn first.   read: the patient.   look: things to check, as many or as few as the learner wants.   ask: a question.
//   show: one picture, or [[button, picture], ...] to choose from, or {play: [[picture, ms], ...]} to run one after the other.
// `answer` counts from 0. An option is [text, why, what it does to the patient]. `after` is shown once the right answer is picked.
(() => {
  // Before the diagnosis the 3D heart must not show the fluid. The vital signs, ECG and heart sounds stay the patient's own.
  const HIDDEN = {vis: {eff: 0, col: 0, swing: 0}, layers: {peri: false}};
  const bedside = o => Object.assign({view: 'front', set: HIDDEN}, o);
  const cut = o => Object.assign({view: '4ch', flow: 1}, o);
  const healthy = ['Healthy heart', cut({cond: 'normal'})];

  window.SCHOOL_CASES = {
    tamponade: {
      sim: '../heart/?case=tamponade', home: 'tamponade', category: 'Heart', module: 'Shock', name: 'Breathless and faint',   // the name must not give the diagnosis away
      diagnosis: 'Cardiac tamponade',
      again: [['Step by step, start to finish', '../heart/?case=tamponade&walk=1'], ['The needle and drain, layer by layer', '../heart/?case=tamponade&cut=pericard'], ['The same case without questions', '../heart/?case=tamponade']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'A healthy heart fills, then squeezes', text: ['Blue blood comes back to the right side and goes to the lungs. Red blood returns to the left side and goes out to the body.', 'Blood pressure needs three things: enough blood coming back, a pump that squeezes, and vessels with some tone. Shock starts when one of them fails.'],
          show: [['Cut open', cut({cond: 'normal'})], ['Cut across', {cond: 'normal', view: 'sax', flow: 1}], ['Valves from above', {cond: 'normal', view: 'valve'}], ['One heartbeat', {cond: 'normal', walk: 1}], ['Outside', {cond: 'normal', view: 'front'}]]},
        {kind: 'lesson', title: 'Too little blood', text: ['After heavy bleeding, little blood comes back. The chambers are small and the heart races to make up for it.'], clues: ['Neck veins flat', 'Skin cool', 'Lungs clear'],
          show: [['3D heart', cut({cond: 'hypovol'})], ['Cut across', {cond: 'hypovol', view: 'sax', flow: 1}], ['What is happening', {cond: 'hypovol', walk: 1}], healthy]},
        {kind: 'lesson', title: 'A weak pump', text: ['After a large heart attack, part of the left ventricle stops squeezing. Watch the wall that barely moves. Blood backs up into the lungs.'], clues: ['Neck veins often full', 'Skin cool', 'Lungs wet, with crackles'],
          show: [['3D heart', cut({cond: 'cshock'})], ['Cut across', {cond: 'cshock', view: 'sax', flow: 1}], ['What is happening', {cond: 'cshock', walk: 1}], ['How it gets worse', {cond: 'cshock', scene: 'shock-spiral', step: 2}], healthy]},
        {kind: 'lesson', title: 'Vessels too wide', text: ['In sepsis the vessels relax and leak. The heart may pump more than normal, but the pressure still falls.'], clues: ['Neck veins usually flat', 'Skin often warm early on', 'Lungs depend on the infection'],
          show: [['3D heart', cut({cond: 'septic'})], ['What is happening', {cond: 'septic', walk: 1}], healthy]},
        {kind: 'lesson', title: 'Something in the way', text: ['The heart itself can be healthy, but something stops blood from getting through it. Here a large clot blocks the lung arteries. The right ventricle swells behind it.', 'Pressure on the outside of the heart can do this too.'], clues: ['Neck veins full', 'Skin cool', 'Lungs often clear'],
          show: [['3D heart', cut({cond: 'pe'})], ['Cut across', {cond: 'pe', view: 'sax', flow: 1}], ['See the clot', {cond: 'pe', view: 'peview', see: 1}], ['What is happening', {cond: 'pe', walk: 1}], healthy]},
        {kind: 'lesson', title: 'Four types, side by side', text: ['Switch between the four hearts and compare them. Three bedside checks tell most of them apart.'],
          table: {head: ['Type', 'Neck veins', 'Skin', 'Lungs'], rows: [['Too little blood', 'Flat', 'Cool', 'Clear'], ['Weak pump', 'Full', 'Cool', 'Wet'], ['Wide vessels', 'Flat', 'Warm early', 'Varies'], ['Something in the way', 'Full', 'Cool', 'Often clear']]},
          show: [['Too little blood', cut({cond: 'hypovol'})], ['Weak pump', cut({cond: 'cshock'})], ['Wide vessels', cut({cond: 'septic'})], ['In the way', cut({cond: 'pe'})], healthy]},
        {kind: 'ask', topic: 'Types of shock', q: 'Low pressure, full neck veins, cool skin and clear lungs. Which type fits best?', answer: 1, show: [['Too little blood', cut({cond: 'hypovol'})], ['Weak pump', cut({cond: 'cshock'})], ['Wide vessels', cut({cond: 'septic'})], ['In the way', cut({cond: 'pe'})]], options: [
          ['Too little blood in the circulation', 'When blood is lost, the neck veins go flat.', cut({cond: 'hypovol'})],
          ['Something in the way of the blood', 'Blood waits in the veins because it cannot get through the heart. The lungs stay clear because the backup is on the right side.'],
          ['Blood vessels that are too wide', 'Wide vessels usually leave the neck veins flat, and the skin is often warm early on.', cut({cond: 'septic'})],
          ['A left ventricle that is too weak', 'This is close, because the neck veins can be full. But a weak left ventricle usually floods the lungs, and these are clear.', cut({cond: 'cshock'})]]},

        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: bedside(), go: 'Go to the bedside',
          text: ['A 52-year-old accountant has had a week of worsening breathlessness and can no longer lie flat. She felt faint getting out of the car today. She has no chest pain.',
            'She has metastatic HER2-positive breast cancer treated with trastuzumab, a left mastectomy, and an underactive thyroid treated with levothyroxine.'],
          facts: [['Heart rate', '124'], ['Blood pressure', '82/66'], ['Breaths per minute', '26'], ['SpO₂', '94%']]},
        {stage: 'Examine', kind: 'look', title: 'Examine her', text: ['Check whatever you want, in any order. Move on when you are ready.'], done: 'You examined', go: 'Continue',
          items: [
            {in: 'Ask', n: 'Fever, cough or leg pain', t: 'None of these. She has only been getting more breathless.'},
            {in: 'Ask', n: 'Blood thinners', t: 'She takes none. Her last trastuzumab was three weeks ago.'},
            {in: 'Look and feel', n: 'Neck veins', key: 1, t: 'Full up to the angle of the jaw while she sits upright. Blood is waiting to get into the heart.', show: bedside({calls: [['sn', 'Superior vena cava: high pressure']]})},
            {in: 'Look and feel', n: 'Pulse as she breathes', key: 1, t: 'It weakens each time she breathes in. The systolic pressure falls by 22 mmHg. Watch the red line rise and fall.', show: bedside({mon: 1})},
            {in: 'Look and feel', n: 'Hands and feet', t: 'Cool, with slow capillary refill. Her body is tightening the small vessels to protect her pressure.', show: {set: HIDDEN, walk: 6}},
            {in: 'Look and feel', n: 'Belly and legs', t: 'The liver edge is full and tender. No leg swelling.', show: bedside({view: 'back'})},
            {in: 'Look and feel', n: 'Alertness', t: 'Awake and anxious. She speaks in short phrases.'},
            {in: 'Listen', n: 'Heart', key: 1, t: 'Quiet and distant. No murmur and no rub. Turn your sound on to hear it.', show: bedside({listen: 'erb'})},
            {in: 'Listen', n: 'Lungs', key: 1, t: 'Clear on both sides, with equal breath sounds.', show: bedside({lungs: 1})}]},
        {kind: 'ask', topic: 'Recognize', q: 'What best explains this picture?', answer: 2, show: bedside(), after: [['Outside', bedside()], ['Healthy heart', cut({cond: 'normal'})]], options: [
          ['Fluid overload from a weak left ventricle', 'Trastuzumab can weaken the heart, so this is worth considering. But backed-up fluid from the left ventricle usually causes crackles, and her lungs are clear.', bedside({lungs: 1})],
          ['Septic shock from an infected line', 'Early septic shock usually gives warm skin and flat neck veins. Hers are full.'],
          ['Something is stopping the heart from filling', 'Low pressure, full neck veins and quiet heart sounds are Beck’s triad. With clear lungs, blood is waiting outside a heart that cannot fill.'],
          ['Blood loss into the abdomen', 'Blood loss empties the neck veins. Hers are full to the jaw.']]},
        {stage: 'Tests', kind: 'look', title: 'Order tests', text: ['Order what you need, in any order. Move on when you are ready.'], done: 'You ordered', go: 'Use these results',
          items: [
            {in: 'At the bedside', n: '12-lead ECG', key: 1, t: 'Sinus tachycardia with small QRS complexes. Their height changes from beat to beat.', show: {ecg: 1}},
            {in: 'At the bedside', n: 'Ultrasound of the heart', key: 1, t: 'A dark space surrounds the heart. The thin right side folds inward while it should be filling.', show: [['From below the ribs', {echo: 'Sub', plain: 1}], ['From the apex', {echo: 'A4C', plain: 1}]],
              pic: {src: '../heart/img/tamponade.jpg', alt: 'Ultrasound of the heart with a dark band, marked PE, in front of and behind it', by: 'A real scan from another patient. Picture: Kalumet, Wikimedia Commons, CC BY-SA 3.0', href: 'https://commons.wikimedia.org/wiki/File:Pericardial_effusion.jpg'}},
            {in: 'At the bedside', n: 'Ultrasound of the inferior vena cava', t: 'Wide, and it barely changes when she sniffs. Pressure in the right atrium is high.', show: {echo: 'IVC'}},
            {in: 'At the bedside', n: 'Central venous pressure', t: '20 mmHg. The usual range is 2 to 8. It is the yellow line.', show: bedside({mon: 1})},
            {in: 'Lab', n: 'Lactate', t: '2.9 mmol/L. Her tissues are not getting enough blood.', show: {set: HIDDEN, walk: 6}},
            {in: 'Lab', n: 'Troponin and BNP', t: 'Troponin is normal. BNP is 210 pg/mL, low for how breathless she is.'},
            {in: 'Lab', n: 'Kidney function', t: 'Creatinine 1.4 mg/dL.'},
            {in: 'Imaging', n: 'Chest X-ray', t: 'A large, rounded heart shadow with clear lungs.', show: bedside({lungs: 1})},
            {in: 'Imaging', n: 'CT of the chest', t: 'Not now. She cannot lie flat and her pressure is too low to leave the bedside.'}]},
        {stage: 'Diagnose', kind: 'ask', topic: 'Diagnose', q: 'The team’s ultrasound is on the screen. What is the diagnosis?', answer: 0, show: [['From below the ribs', {echo: 'Sub', plain: 1}], ['From the apex', {echo: 'A4C', plain: 1}], ['Inferior vena cava', {echo: 'IVC'}]],
          after: [['3D heart', cut()], ['The sac fills', {scene: 'tamp', step: 1}], ['Caving in', {scene: 'tamp', step: 2}], ['Cut across', {view: 'sax', flow: 1}], ['Ultrasound', {echo: 'Sub'}], healthy], options: [
          ['Fluid in the sac around the heart is squeezing it', 'This is cardiac tamponade. The thin-walled right side folds inward first because its pressure is lowest. Use the buttons above the heart to see it from each side.'],
          ['A clot in the lung artery is straining the heart', 'A large clot stretches the right ventricle, as you see here. Hers is being pressed inward.', cut({cond: 'pe'})],
          ['The left ventricle has become too weak to pump', 'This is what a weak left ventricle looks like. Hers still squeezes. The problem is filling.', cut({cond: 'cshock'})],
          ['Fluid around the left lung is pressing on the heart', 'Fluid around the lung lies outside the heart’s sac. Here the dark space wraps the heart itself.']]},
        {stage: 'Treat', kind: 'ask', topic: 'Treat', q: 'Her pressure is still low. What do you do first?', answer: 3, act: true, show: cut(), options: [
          ['Give IV furosemide for the full neck veins', 'Her pressure drops and the chambers shrink. She depends on high venous pressure to push blood into the squeezed heart, and a diuretic takes that away.', cut({set: {hr: 138, vit: {hr: 138, sbp: 62, dbp: 50, cvp: 14, ci: 1.1}, vis: {col: 1.4, dil: [-0.12, -0.14, -0.08, -0.08]}}})],
          ['Give a liter of IV fluid and see how she does', 'Her pressure rises a little and will not hold. Fluid can buy minutes when she is low on volume, but the heart is still squeezed.', cut({set: {hr: 122, vit: {hr: 122, sbp: 88, dbp: 70, cvp: 23, ci: 1.7}, vis: {col: 0.85}}})],
          ['Intubate her and start positive pressure breaths', 'Her pressure drops. Positive pressure in the chest cuts the blood returning to a heart that already cannot fill. Avoid it if you can until the fluid is drained.', cut({set: {hr: 136, vit: {hr: 136, sbp: 58, dbp: 46, cvp: 24, ci: 1}, vis: {col: 1.4, dil: [-0.1, -0.14, -0.1, -0.1]}}})],
          ['Drain the fluid with a needle guided by ultrasound', 'Watch the needle go in under the breastbone, then the drain, then her pressure. Removing even 50 to 100 mL can help sharply, because the first few milliliters relieve the most pressure.']],
          after: {play: [[{cut: 'pericard', step: 1}, 6500], [{cut: 'pericard', step: 2}, 5000], [{cut: 'pericard', step: 3}, 6000], [cut({tx: 0}), 0]],
            then: [['After drainage', cut({tx: 0})], ['Before', cut()], ['The needle', {cut: 'pericard', step: 1}], ['The drain', {cut: 'pericard', step: 3}], ['Why it works', {scene: 'tamp', step: 3, treat: 1}], ['Outside', {view: 'front', tx: 0}]]}},
        {stage: 'Understand', kind: 'ask', topic: 'Explain', q: 'Go back to before the drain. Why did her pressure fall each time she breathed in?', answer: 1, show: [['Monitor', {view: '4ch', mon: 1}], ['Cut across', {view: 'sax', flow: 1}]],
          after: [['Breathing in and out', {scene: 'tamp', step: 3}], ['Cut across', {view: 'sax', flow: 1}], ['Monitor', {view: '4ch', mon: 1}]], options: [
          ['Breathing in slowed her heart rate', 'Heart rate normally rises a little on breathing in. It does not explain a 22 mmHg fall.'],
          ['The right side filled and crowded the left side', 'Breathing in pulls more blood into the right ventricle. The tight sac will not let it expand outward, so the wall between the ventricles moves left and the left ventricle fills less. Watch it move.'],
          ['Her blood vessels opened wide with each breath', 'Vessel tone does not change that fast. The change is in how much the left ventricle fills.'],
          ['The low oxygen level weakened the left ventricle', 'Her oxygen level is 94% and does not swing with each breath like this.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Watch', q: 'Two hours later the drain stops. Her pressure falls and her neck veins fill again. What now?', answer: 2, act: true, show: cut(), options: [
          ['Take the drain out, since it has finished its work', 'A drain that stops while she gets worse has probably blocked. Removing it loses your way in, and the fluid keeps building up.', cut({set: {hr: 134, vit: {hr: 134, sbp: 66, dbp: 54, cvp: 24, ci: 1.2}, vis: {eff: 1.1, col: 1.2}}})],
          ['Start norepinephrine and look again in the morning', 'Her pressure rises for a while, but the heart is still squeezed. A vasopressor can support her for minutes. It does not treat fluid that has built up again.', cut({set: {hr: 126, vit: {hr: 126, sbp: 94, dbp: 76, cvp: 22, ci: 1.5}}})],
          ['Check the drain for a block and repeat the ultrasound', 'Fluid has probably built up again behind a blocked drain. Check the tubing, look with ultrasound, and call the team that can drain it again.'],
          ['Give IV furosemide to bring the neck veins down', 'She needs that venous pressure to fill her heart. Lowering it can cause collapse.', cut({set: {hr: 138, vit: {hr: 138, sbp: 62, dbp: 50, cvp: 14, ci: 1.1}, vis: {col: 1.4, dil: [-0.12, -0.14, -0.08, -0.08]}}})]],
          after: {play: [[{echo: 'Sub'}, 5000], [{cut: 'pericard', step: 3}, 5500], [cut({tx: 0}), 0]], then: [['Draining again', cut({tx: 0})], ['Repeat ultrasound', {echo: 'Sub'}], ['The drain', {cut: 'pericard', step: 3}]]}},
      ],
    },
  };
})();
