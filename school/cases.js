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
  const LUNG = ['Healthy lungs', {cond: 'normal', air: 1}];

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
            {in: 'Ask', n: 'Fever, cough or leg pain', t: 'None of these. She has only been getting more breathless.', show: bedside({view: 'left'})},
            {in: 'Ask', n: 'Blood thinners', t: 'She takes none. Her last trastuzumab was three weeks ago.', show: bedside({view: 'right'})},
            {in: 'Look and feel', n: 'Neck veins', key: 1, t: 'Full up to the angle of the jaw while she sits upright. Blood is waiting to get into the heart.', show: bedside({calls: [['sn', 'Superior vena cava: high pressure']]})},
            {in: 'Look and feel', n: 'Pulse as she breathes', key: 1, t: 'It weakens each time she breathes in. The systolic pressure falls by 22 mmHg. Watch the red line rise and fall.', show: bedside({mon: 1})},
            {in: 'Look and feel', n: 'Hands and feet', t: 'Cool, with slow capillary refill. Her body is tightening the small vessels to protect her pressure.', show: {set: HIDDEN, walk: 6}},
            {in: 'Look and feel', n: 'Belly and legs', t: 'The liver edge is full and tender. No leg swelling.', show: bedside({view: 'back'})},
            {in: 'Look and feel', n: 'Alertness', t: 'Awake and anxious. She speaks in short phrases.', show: bedside({view: 'apex'})},
            {in: 'Listen', n: 'Heart', key: 1, t: 'Quiet and distant. No murmur and no rub. Turn your sound on to hear it.', show: bedside({listen: 'erb'})},
            {in: 'Listen', n: 'Lungs', key: 1, t: 'Clear on both sides, with equal breath sounds.', show: [['Her lungs', {sim: 'lungs', home: 'normal', air: 1}], ['Air meets blood', {sim: 'lungs', home: 'normal', vq: 1}], ['Around the heart', bedside({lungs: 1})]]}]},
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
            {in: 'Lab', n: 'Troponin and BNP', t: 'Troponin is normal. BNP is 210 pg/mL, low for how breathless she is.', show: {set: HIDDEN, view: 'sax', flow: 1}},
            {in: 'Lab', n: 'Kidney function', t: 'Creatinine 1.4 mg/dL, up from 0.8. The kidneys are getting less blood than they need.', show: [['Her kidneys', {sim: 'renal', home: 'prerenal'}], ['Cut open', {sim: 'renal', home: 'prerenal', level: 'kidney'}], ['Where blood is filtered', {sim: 'renal', home: 'prerenal', level: 'nephron', view: 'Glomerulus'}]]},
            {in: 'Imaging', n: 'Chest X-ray', t: 'A large, rounded heart shadow with clear lungs.', show: [['Heart and lungs', bedside({lungs: 1})], ['Her lungs', {sim: 'lungs', home: 'normal', view: 'front'}]]},
            {in: 'Imaging', n: 'CT of the chest', t: 'Not now. She cannot lie flat and her pressure is too low to leave the bedside.', show: bedside({view: 'base'})}]},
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
          ['Drain the fluid with a needle guided by ultrasound', 'Drainage is the treatment. Ultrasound picks the safest path, here from under the breastbone. Follow each step, then watch her pressure. Removing even 50 to 100 mL can help sharply, and no more than about a liter is taken off at one time.']],
          after: {proc: 'pericard', n: 4, then: [['After drainage', cut({tx: 0})], ['Before', cut()], ['Why it works', {scene: 'tamp', step: 3, treat: 1}], ['Outside', {view: 'front', tx: 0}]]}},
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

    // ---------------------------------------------------------------- LUNGS
    breathless: {
      sim: '../lungs/?case=tension', home: 'tension', category: 'Lungs', module: 'Chest injury', name: 'Crash, then short of breath', slow: false,
      diagnosis: 'Tension pneumothorax',
      again: [['Step by step, start to finish', '../lungs/?case=tension'], ['The needle, layer by layer', '../lungs/?case=tension&cut=needle'], ['The chest drain, layer by layer', '../lungs/?case=tension&cut=chest']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'How a breath moves air', text: ['The diaphragm drops and the ribs lift. The chest gets bigger, so air is pulled down the windpipe into both lungs.', 'Air and blood have to meet. Each lung only helps if it gets both.'],
          show: [['Air moving', {cond: 'normal', air: 1}], ['Air meets blood', {cond: 'normal', vq: 1}], ['From the left', {cond: 'normal', view: 'left'}], ['From above', {cond: 'normal', view: 'top'}]]},
        {kind: 'lesson', title: 'The space that holds the lung open', text: ['Each lung sits inside a thin, slippery double layer. A slight suction between the layers holds the lung against the chest wall.', 'A lung is springy. If air gets into that space, the suction is lost and the lung shrinks away from the wall.'], clues: ['Quieter breath sounds on that side', 'Hollow, drum-like note when tapped', 'Pressure and neck veins stay normal'],
          show: [['A small leak', {cond: 'ptx-primary'}], ['What is happening', {cond: 'ptx-primary', walk: 1, pic: 1}], LUNG]},
        {kind: 'lesson', title: 'When air gets in but not out', text: ['Sometimes the hole works like a one-way valve. Every breath adds air, and none of it can leave.', 'Pressure builds. It flattens the lung, then pushes the heart and the great veins to the other side. Blood cannot get back to the heart, so the pressure falls.'], clues: ['No breath sounds on that side', 'Hollow note when tapped', 'Neck veins full, pressure low', 'Windpipe pushed away, a late sign'],
          show: [['One-way valve', {walk: 1, pic: 1}], ['Pressure builds', {scene: 'vent-organ', step: 2}], ['3D chest', {view: 'front'}], ['The body reacts', {walk: 3, pic: 1}], LUNG]},
        {kind: 'lesson', title: 'Blood or fluid instead of air', text: ['Blood or fluid can fill the same space. It also presses on the lung, but it sounds different when you tap.'],
          table: {head: ['In the space', 'Breath sounds', 'Tapping', 'Neck veins'], rows: [['A little air', 'Quieter', 'Hollow', 'Normal'], ['Air under pressure', 'Absent', 'Hollow', 'Full'], ['Blood or fluid', 'Absent low down', 'Dull', 'Flat if bleeding']]},
          show: [['Fluid', {cond: 'effusion'}], ['A little air', {cond: 'ptx-primary'}], ['Air under pressure', {view: 'front'}], LUNG]},
        {kind: 'ask', topic: 'How the chest works', q: 'Air keeps entering the space around one lung and cannot leave. Why does the blood pressure fall?', answer: 3, show: [['3D chest', {view: 'front'}], ['A heart with little coming back', {sim: 'heart', home: 'hypovol', view: '4ch', flow: 1}], ['Pressure builds', {scene: 'vent-organ', step: 2}]], options: [
          ['The collapsed lung bleeds into the chest', 'Bleeding into the chest can happen after an injury, but trapped air alone does not cause it.'],
          ['The heart muscle runs short of oxygen', 'Low oxygen strains the heart, but the pressure falls earlier and faster than that explains.'],
          ['The blood vessels relax and widen', 'They do the opposite. The body tightens the vessels to protect the pressure.', {walk: 3, pic: 1}],
          ['Blood cannot get back to the heart', 'Pressure in the chest squeezes and kinks the great veins. The heart has little to pump. This is obstructive shock.']]},

        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: {hide: 1}, go: 'Go to the bedside',
          text: ['A 30-year-old motorcyclist hit a car door. The left side of his chest struck the handlebars. He was talking on arrival.', 'Over ten minutes in the trauma bay he has become more breathless, then restless and pale.'],
          facts: [['Heart rate', '155'], ['Blood pressure', '62/47'], ['Breathing', 'Fast and shallow'], ['SpO₂', '81% on a mask']]},
        {stage: 'Examine', kind: 'look', title: 'Examine him', text: ['Check whatever you want, in any order. He is getting worse, so be quick.'], done: 'You examined', go: 'Continue',
          items: [
            {in: 'Look', n: 'Neck', key: 1, t: 'The neck veins stand out. The windpipe sits to the right of the midline.', show: {hide: 1, view: 'front'}},
            {in: 'Look', n: 'Chest movement', key: 1, t: 'The left side looks full and barely moves. The right side is working hard.', show: {hide: 1, view: 'top'}},
            {in: 'Look', n: 'Skin and color', t: 'Pale, sweaty and cool. His lips are blue.', show: {hide: 1, view: 'right'}},
            {in: 'Feel', n: 'Chest wall', t: 'Bruising and tenderness over the left ribs. The skin crackles under your fingers: air has leaked under it.', show: {hide: 1, view: 'left'}},
            {in: 'Feel', n: 'Belly and pelvis', t: 'Soft belly, stable pelvis, no obvious bleeding.', show: {hide: 1, view: 'below'}},
            {in: 'Tap', n: 'Both sides of the chest', key: 1, t: 'The left side gives a hollow, drum-like note. The right side sounds normal.', show: {hide: 1, view: 'left', air: 1}},
            {in: 'Listen', n: 'Lungs', key: 1, t: 'No breath sounds on the left. Normal breath sounds on the right.', show: {hide: 1, view: 'back'}},
            {in: 'Listen', n: 'Heart', t: 'Fast. The sounds are clear, and loudest further right than usual. Little blood is reaching the heart.', show: [['His heart', {sim: 'heart', home: 'hypovol', view: 'front'}], ['Cut open', {sim: 'heart', home: 'hypovol', view: '4ch', flow: 1}]]}]},
        {stage: 'Diagnose', kind: 'ask', topic: 'Recognize', q: 'What is the most likely cause of his shock?', answer: 1, show: {hide: 1},
          after: [['Inside his chest', {view: 'front'}], ['From above', {view: 'top'}], ['From the left', {view: 'left'}], ['One-way valve', {walk: 1, pic: 1}], ['Pressure builds', {scene: 'vent-organ', step: 2}], LUNG], options: [
          ['Blood filling the left side of the chest', 'A chest full of blood is dull when tapped, and the neck veins are flat because blood has been lost. His left side is hollow and his veins are full.', {cond: 'effusion'}],
          ['Air trapped under pressure on the left', 'This is a tension pneumothorax. No breath sounds, a hollow note and full neck veins with low pressure make the diagnosis at the bedside.'],
          ['Blood in the sac around the heart', 'This also gives full neck veins and low pressure. But breath sounds stay equal on both sides, and his are absent on the left.'],
          ['A bruised lung that cannot take in air', 'A bruised lung lowers oxygen and gives crackles. It does not silence one side or drop the pressure this fast.']]},
        {stage: 'Treat', kind: 'ask', topic: 'Act first', act: 1, q: 'His pressure is still falling. What do you do now?', answer: 2, show: [['Inside his chest', {view: 'front'}], ['From above', {view: 'top'}]],
          after: {proc: 'needle', n: 4, then: [['After the needle', {act: 'needleL'}], ['Before', {view: 'front'}], ['What it does', {walk: 5, pic: 1}]]}, options: [
          ['Get a chest X-ray to confirm it first', 'The X-ray would show it, but he may arrest while you wait. This diagnosis is made with your hands and ears.',
            {walk: 4, pic: 1}],
          ['Put in a breathing tube and ventilate', 'The ventilator pushes air in under pressure, and more of it escapes into the trapped space. Watch his blood pressure.', {act: 'intubate'}],
          ['Let the trapped air out of the left chest', 'Decompress the chest at once, with a long needle or a finger through the chest wall. When the air escapes, pressure and oxygen should start to recover within a minute or two. Needles fail to reach the space in about a third of attempts, so check him again and be ready to open the chest with a finger.'],
          ['Run in a large bolus of fluid quickly', 'Fluid buys very little. The veins are already full, and the block is still there.', {act: 'fluids'}]]},
        {kind: 'ask', topic: 'Where the needle goes', q: 'Where is the needle placed in an adult?', answer: 0, show: [['The needle, layer by layer', {cut: 'needle', step: 0}], ['3D chest', {view: 'left'}]],
          after: [['Layer by layer', {cut: 'needle', step: 1}], ['After the needle', {act: 'needleL'}], ['From the left', {act: 'needleL', view: 'left'}]], options: [
          ['Fourth or fifth space, just in front of the mid-armpit line', 'This is the adult site in ATLS, 10th edition, with a long catheter (8 cm in larger adults). The chest wall is usually thinner here, so the needle reaches the space more often. The second space in the mid-collarbone line is the alternative, and is used in children.'],
          ['Second space, right beside the edge of the breastbone', 'An artery runs down each side of the breastbone, with the great vessels just behind. The front site is further out, in line with the middle of the collarbone.'],
          ['Eighth space at the back, below the shoulder blade', 'That is where fluid is drained in a patient sitting up. Air rises to the front in someone lying flat, and the liver or spleen sits this low.'],
          ['Just under the ribs, aimed up behind the breastbone', 'That is the path to the sac around the heart. It does not reach the space around the lung.']]},
        {kind: 'ask', topic: 'After the needle', act: 1, q: 'Air hissed out and his pressure is 116/81. What comes next?', answer: 3, show: [['After the needle', {act: 'needleL'}], ['From the left', {act: 'needleL', view: 'left'}]],
          after: {proc: 'chest', n: 6, then: [['With the drain', {act: ['needleL', 'ctubeL']}], ['How it works', {walk: 6, pic: 1}], ['Over the next hours', {walk: 7, pic: 1}]]}, options: [
          ['Take the needle out and watch him closely', 'The hole in the lung is still there. Air will collect again, and the thin needle kinks or blocks easily.'],
          ['Send him for a CT scan before anything else', 'A scan will be needed for his other injuries, but not while only a needle stands between him and another collapse.'],
          ['Place a second needle in the right chest too', 'His right lung is the one keeping him alive. A needle there can collapse it.', {act: ['needleL', 'needleR']}],
          ['Place a chest drain on the left side', 'A needle is only a bridge. A drain over the top of a rib, connected to an underwater seal, lets air out and none back in while the lung heals.']]},
        {stage: 'Understand', kind: 'ask', topic: 'Explain', q: 'Why was a breathing tube dangerous before the air was let out?', answer: 1, show: [['Pressure builds', {scene: 'vent-organ', step: 2}], ['One-way valve', {walk: 1, pic: 1}], ['With the drain', {act: ['needleL', 'ctubeL']}]], options: [
          ['The sedating drugs slow the heart too much', 'The drugs can lower pressure a little, but that is not the main danger here.'],
          ['Each pushed breath forces more air into the trap', 'A ventilator breathes with positive pressure. Air goes through the tear into the closed space faster than before, and the pressure climbs.'],
          ['The tube would end up in the collapsed lung', 'A tube sits in the windpipe, above both lungs. It does not enter either one when placed well.'],
          ['Oxygen at high flow damages the injured lung', 'He needs all the oxygen he can get. Oxygen is not what harms him.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Follow up', q: 'An hour later the water seal bubbles each time he breathes out. What does that mean?', answer: 2, show: [['With the drain', {act: ['needleL', 'ctubeL']}], ['How it works', {walk: 6, pic: 1}]], options: [
          ['The drain has slipped out of the chest', 'A drain that has come out stops moving with breathing and the lung collapses again. His numbers are steady.'],
          ['The drain is blocked and must be flushed', 'A blocked drain goes still. Bubbling means air is passing through it.'],
          ['Air is still leaking from the injured lung', 'The drain is doing its job. Keep it open and unclamped until the bubbling stops and an X-ray shows the lung is up.'],
          ['The lung has healed and the drain can go', 'Healing shows as no bubbling at all, even with a cough. This lung is still leaking.']]},
      ]},

    // ---------------------------------------------------------------- KIDNEYS
    weak: {
      sim: '../renal/?case=hyperk', home: 'hyperk', category: 'Kidneys', module: 'Potassium', name: 'Weak legs and a slow pulse', slow: false,
      diagnosis: 'Severe hyperkalemia with ECG changes',
      again: [['Step by step, start to finish', '../renal/?case=hyperk'], ['The same case without questions', '../renal/?case=hyperk']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'Potassium lives inside cells', text: ['Almost all of the body’s potassium is inside cells. Only about 2% is in the blood, at 3.5 to 5.0 mEq/L.', 'That steep difference sets the resting voltage of every heart cell. A small change in the blood level changes how the heart fires.'],
          show: [['The kidneys', {}], ['Cut open', {level: 'kidney'}], ['A heart cell wall', {scene: 'hyperk', step: 0}], ['The bladder', {level: 'bladder'}]]},
        {kind: 'lesson', title: 'The kidneys are the way out', text: ['Nearly all potassium leaves in the urine. In the last part of each nephron, aldosterone makes the cells take sodium back and push potassium out.', 'That needs three things: working nephrons, aldosterone, and urine flowing past.'],
          show: [['Nephron in 3D', {level: 'nephron'}], ['Where potassium leaves', {level: 'nephron', view: 'Collecting duct'}], ['Along the nephron', {scene: 'nephron-drugs', step: 1}], ['A lobe', {level: 'lobule'}], ['Aldosterone', {scene: 'raas', step: 1}], ['Cut open', {level: 'kidney'}]]},
        {kind: 'lesson', title: 'Three ways the level rises', text: ['Most patients have more than one cause at once.'],
          table: {head: ['Cause', 'Examples'], rows: [['Less going out', 'Kidney disease, ACE inhibitors, spironolactone, NSAIDs, trimethoprim'], ['Shift out of cells', 'Acidosis, lack of insulin, crushed or dying tissue'], ['More coming in', 'Supplements, salt substitutes'], ['Not real', 'Red cells that burst in the sample tube']]},
          show: [['Aldosterone', {scene: 'raas', step: 1}], ['A burst sample', {walk: 4, pic: 1}], ['The kidneys', {}]]},
        {kind: 'lesson', title: 'What high potassium does to the heart', text: ['As potassium rises outside the cell, the resting voltage creeps up. Sodium channels get stuck shut, so each beat spreads more slowly.', 'The ECG shows the order: tall pointed T waves, then flat P waves, then a wide QRS, then a slow rolling wave, then arrest.'],
          show: [['The heart', {sim: 'heart', home: 'hyperk', view: '4ch', flow: 1}], ['Its ECG', {sim: 'heart', home: 'hyperk', ecg: 1}], ['Potassium rises', {walk: 1, pic: 1}], ['Channels jam', {walk: 2, pic: 1}]]},
        {kind: 'ask', topic: 'How potassium is handled', q: 'Which pair of drugs both hold potassium in the body by blocking aldosterone’s effect?', answer: 2, show: [['Aldosterone', {scene: 'raas', step: 1}], ['Along the nephron', {scene: 'nephron-drugs', step: 1}]], options: [
          ['Furosemide and hydrochlorothiazide', 'These two do the opposite. They send more sodium and water past the last part of the nephron, and potassium is lost.'],
          ['Insulin and nebulized albuterol', 'These move potassium into cells. They do not change how much the kidneys remove.'],
          ['Lisinopril and spironolactone', 'Lisinopril lowers how much aldosterone is made. Spironolactone blocks its receptor. Together, with weak kidneys, potassium has no way out.'],
          ['Amlodipine and atorvastatin', 'Neither of these changes potassium.']]},

        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: {}, go: 'Go to the bedside',
          text: ['A 68-year-old retired pastor has had three days of diarrhea. Today her legs feel heavy and she could not climb her stairs.', 'She has stage 4 chronic kidney disease and heart failure. She takes lisinopril and spironolactone.'],
          facts: [['Heart rate', '48'], ['Blood pressure', '112/64'], ['Breaths per minute', '15'], ['SpO₂', '98%']]},
        {stage: 'Examine', kind: 'look', title: 'Examine her', text: ['Check whatever you want, in any order. Move on when you are ready.'], done: 'You examined', go: 'Continue',
          items: [
            {in: 'Ask', n: 'Medicines', key: 1, t: 'Lisinopril and spironolactone every day, including during the diarrhea. No new medicines and no pain tablets.', show: {scene: 'raas', step: 1}},
            {in: 'Ask', n: 'Urine', key: 1, t: 'She has passed much less than usual for two days.', show: {level: 'bladder'}},
            {in: 'Ask', n: 'Chest pain or fainting', t: 'No chest pain. She felt light-headed once when she stood up.', show: {view: 'Front'}},
            {in: 'Look and feel', n: 'Pulse', key: 1, t: 'Slow and regular at 48. Look at the shape of the beats on the monitor.', show: [['Her heart', {sim: 'heart', home: 'hyperk', view: 'front'}], ['Cut open', {sim: 'heart', home: 'hyperk', view: '4ch', flow: 1}], ['Her kidneys', {view: 'Kidneys'}]]},
            {in: 'Look and feel', n: 'Strength and reflexes', key: 1, t: 'Both legs are weak, worse at the hips. Her knee reflexes are reduced. Feeling is normal.', show: {view: 'Back'}},
            {in: 'Look and feel', n: 'Fluid', t: 'Dry mouth and no ankle swelling. She has lost fluid with the diarrhea.', show: {view: 'Right flank'}},
            {in: 'Listen', n: 'Heart and lungs', t: 'Slow regular heart sounds with no murmur. The lungs are clear.', show: [['Her lungs', {sim: 'lungs', home: 'normal', air: 1}], ['Her heart', {sim: 'heart', home: 'hyperk', view: 'left'}]]}]},
        {stage: 'Tests', kind: 'look', title: 'Order tests', text: ['Order what you need, in any order. Move on when you are ready.'], done: 'You ordered', go: 'Use these results',
          items: [
            {in: 'At the bedside', n: '12-lead ECG', key: 1, t: 'Tall pointed T waves and flat P waves. The QRS is 140 ms wide.', show: [['12-lead ECG', {sim: 'heart', home: 'hyperk', ecg: 1}], ['Her heart', {sim: 'heart', home: 'hyperk', view: '4ch', flow: 1}]],
              pic: {src: '../renal/img/ecg_hyperk.jpg', alt: 'ECG with tall, narrow, pointed T waves marked by arrows', by: 'A real ECG from another patient. Picture: Gaba S et al., Cureus 2020, CC BY', href: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7500713'}},
            {in: 'At the bedside', n: 'Finger-stick glucose', t: '100 mg/dL.', show: {level: 'kidney', view: 'Cut face'}},
            {in: 'Lab', n: 'Basic metabolic panel', key: 1, t: 'Potassium 7.4 mEq/L. Creatinine 3.6 mg/dL, up from her usual 2.4. Bicarbonate 17.', show: {labs: 1}},
            {in: 'Lab', n: 'Repeat sample', t: 'A burst sample can read falsely high. But with these ECG changes you treat now and do not wait for the repeat.', show: {walk: 4, pic: 1}},
            {in: 'Lab', n: 'Blood gas', t: 'pH 7.33. A mild acidosis, which pushes a little more potassium out of cells.', show: {labs: 1}},
            {in: 'Lab', n: 'Creatine kinase', t: 'Normal. Her muscles are weak, not breaking down.', show: {level: 'kidney', view: 'Hilum'}},
            {in: 'Imaging', n: 'Kidney ultrasound', t: 'Two small kidneys with no blockage. This fits long-standing kidney disease.', show: [['Cut open', {level: 'kidney', view: 'Behind'}], ['Upper pole', {level: 'kidney', view: 'Upper pole'}]]}]},
        {stage: 'Diagnose', kind: 'ask', topic: 'Diagnose', q: 'What is the most urgent problem?', answer: 0, show: [['Monitor and labs', {labs: 1}], ['Heart cell wall', {scene: 'hyperk', step: 1}]],
          after: [['Potassium rises', {walk: 1, pic: 1}], ['Channels jam', {walk: 2, pic: 1}], ['Monitor and labs', {labs: 1}]], options: [
          ['Potassium high enough to stop her heart', 'A level of 7.4 with a slow pulse, flat P waves and a wide QRS is an emergency. The ECG, not the number, tells you how urgent it is.'],
          ['A heart block that needs a pacemaker now', 'The slow pulse comes from potassium, and a pacemaker often fails to capture until the potassium is treated.'],
          ['Kidney failure that needs dialysis today', 'Dialysis may be needed later, but it takes time to set up. Something must protect her heart in the next few minutes.'],
          ['Fluid loss from diarrhea that needs fluids', 'She is dry and will need fluid. That is not what threatens her life in the next ten minutes.']]},
        {stage: 'Treat', kind: 'ask', topic: 'Protect the heart', act: 1, q: 'The lab was slow. An hour on, her monitor has changed. What do you give first?', answer: 3, show: [['Monitor and labs', {wait: 60, labs: 1}], ['Channels jam', {walk: 2, pic: 1}]],
          after: [['After calcium', {wait: 60, act: 'calcium', labs: 1, level: 'kidney'}], ['What it does', {walk: 7, pic: 1}], ['Before', {wait: 60, labs: 1}]], options: [
          ['Insulin with dextrose into a vein', 'This is needed, but it takes 15 to 30 minutes to work. Her heart is unprotected until then.', {wait: 60, act: 'insdex', labs: 1}],
          ['A potassium binder by mouth', 'A binder takes an hour or more to start. Look at her monitor.', {wait: 60, act: 'binder', mins: 20, labs: 1}],
          ['Nothing until the repeat sample is back', 'The ECG has already confirmed it. Waiting lets the potassium climb.', {wait: 120, labs: 1}],
          ['Calcium gluconate into a vein', 'Calcium steadies the heart cell wall within minutes. Watch the QRS narrow and the pulse come back.']]},
        {kind: 'ask', topic: 'What calcium does', q: 'Her QRS has narrowed. What has the calcium done to her potassium level?', answer: 1, show: [['After calcium', {wait: 60, act: 'calcium', labs: 1, level: 'kidney'}], ['What it does', {walk: 7, pic: 1}]], options: [
          ['Moved some of it into her cells', 'That is what insulin and albuterol do. Calcium does not move potassium.'],
          ['Nothing: the level is unchanged', 'Calcium only protects the heart, and only for 30 to 60 minutes. Look at the potassium on the screen. Repeat the dose if the ECG changes return.'],
          ['Removed some of it in the urine', 'Calcium has no effect on the kidneys’ handling of potassium.'],
          ['Bound some of it in the blood', 'Calcium does not bind potassium. Binders work in the gut, and slowly.']]},
        {kind: 'ask', topic: 'Lower the level', act: 1, q: 'The heart is protected for now. How do you bring the level down quickly?', answer: 2, show: [['After calcium', {wait: 60, act: 'calcium', labs: 1, level: 'kidney'}]],
          after: [['An hour later', {wait: 60, act: ['calcium', 'insdex', 'albuterol'], mins: 60, labs: 1, level: 'lobule'}], ['Into the cells', {walk: 8, pic: 1}], ['Before', {wait: 60, act: 'calcium', labs: 1}]], options: [
          ['More calcium every ten minutes until it is normal', 'Calcium never lowers the level. Repeat it only if the ECG changes come back.'],
          ['Furosemide into a vein, on its own', 'She is dry and her kidneys are weak, so a diuretic removes very little. An hour on, the calcium has worn off. Look at the monitor.', {wait: 60, act: ['calcium', 'loopK'], mins: 60, labs: 1}],
          ['Insulin with dextrose, plus nebulized albuterol', 'Both push potassium into cells, and together they lower it more than either alone, by roughly 1 mEq/L within the hour. The dextrose stops the insulin from dropping her glucose.'],
          ['Sodium bicarbonate into a vein, on its own', 'Bicarbonate helps a little when there is marked acidosis. Alone it is slow and unreliable.']]},
        {kind: 'ask', topic: 'Watch for harm', q: 'After the insulin, what must be checked every hour for the next several hours?', answer: 0, show: [['An hour later', {wait: 60, act: ['calcium', 'insdex', 'albuterol'], mins: 60, labs: 1, level: 'lobule'}], ['Into the cells', {walk: 8, pic: 1}]], options: [
          ['Blood glucose', 'Insulin lasts longer when the kidneys are weak, and the dextrose runs out first. Low glucose in the following hours is common in advanced kidney disease, so some protocols use a smaller insulin dose.'],
          ['Serum magnesium', 'Magnesium matters more when potassium is low. It does not need hourly checks here.'],
          ['Urine sodium', 'This helps work out why kidneys fail. It does not guide this treatment.'],
          ['Troponin', 'She has no chest pain, and the ECG changes are from potassium.']]},
        {stage: 'Remove', kind: 'ask', topic: 'Remove it', q: 'The potassium is hiding in her cells, but it is still in her body. What removes it?', answer: 3, show: [['An hour later', {wait: 60, act: ['calcium', 'insdex', 'albuterol'], mins: 60, labs: 1, level: 'lobule'}], ['Along the nephron', {scene: 'nephron-drugs', step: 1}]],
          after: [['Four hours later', {wait: 60, act: ['calcium', 'insdex', 'albuterol', 'binder'], mins: 240, labs: 1, level: 'nephron', view: 'Collecting duct'}], ['If that fails: dialysis', {scene: 'dialysis', step: 1}], ['Over the next hours', {walk: 12, pic: 1}]], options: [
          ['Insulin again every four hours for two days', 'Insulin only moves potassium. When it wears off, the potassium comes back out of the cells.'],
          ['Spironolactone restarted at half the dose', 'Spironolactone is one of the causes. It has to stop.'],
          ['Albuterol nebulizers around the clock', 'Albuterol also only moves potassium, and the effect fades.'],
          ['A potassium binder, and dialysis if that fails', 'A binder carries potassium out through the gut over hours. The level creeps back up as the insulin wears off, so keep checking it. If it will not stay down, dialysis removes it reliably.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Prevent it', q: 'She is stable two days later. Which plan best stops this from happening again?', answer: 1, show: [['The kidneys', {view: 'From behind (surgeon)'}], ['Aldosterone', {scene: 'raas', step: 1}], ['Nephron', {level: 'nephron'}]], options: [
          ['Keep both drugs and add a daily potassium check', 'Nobody can check every day at home, and the same illness would do the same thing again.'],
          ['Stop spironolactone, pause lisinopril, recheck in a week', 'Remove the drug most to blame, restart the other only once she is well, and teach her to stop both on days when she has vomiting or diarrhea.'],
          ['Swap lisinopril for losartan at the same strength', 'Losartan raises potassium in the same way.'],
          ['Use a salt substitute to cut down on sodium', 'Most salt substitutes are potassium chloride. This would raise her potassium.']]},
      ]},
  };
})();
