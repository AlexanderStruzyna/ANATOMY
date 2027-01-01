// The cases that schools play with questions built in. case.js plays them, show.js draws what each `show` asks for.
//   stage: starts a new stage, named in the bar across the top.
//   lesson: one screen of the part to learn first.   read: the patient.   look: things to check, as many or as few as the learner wants.   ask: a question.
//   show: one picture, or [[button, picture], ...] to choose from, or {play: [[picture, ms], ...]} to run one after the other.
// `answer` counts from 0. An option is [text, why, what it does to the patient]. `after` is shown once the right answer is picked.
(() => {
  // Before the diagnosis the 3D heart must not show the fluid. The vital signs, ECG and heart sounds stay the patient's own.
  const HIDDEN = {vis: {eff: 0, col: 0, swing: 0}, layers: {peri: false}};
  const NOCLOT = {vis: {inf: {lad: 0}, clot: []}};   // the heart drawn without the answer, before the diagnosis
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

    // ---------------------------------------------------------------- START HERE: the healthy organ, before any case
    heart: {
      sim: '../heart/?case=normal', home: 'normal', category: 'Heart', module: 'Start here', name: 'The healthy heart', first: true,
      diagnosis: 'The healthy heart', again: [['Explore the heart freely', '../heart/']],
      steps: [
        {stage: 'Outside', kind: 'lesson', title: 'Where the heart sits', text: ['The heart lies behind the breastbone, between the lungs, tilted so its tip points down and to the left.', 'It is about the size of a fist. The great vessels leave from the top, which is called the base.'],
          show: [['Front', {view: 'front'}], ['Between the lungs', {view: 'front', lungs: 1}], ['Back', {view: 'back'}], ['Tip', {view: 'apex'}], ['Top', {view: 'base'}]]},
        {kind: 'lesson', title: 'Its own blood supply', text: ['Two coronary arteries leave the aorta just above the aortic valve and run over the surface of the heart.', 'They fill mostly while the heart relaxes, because a squeezing wall pinches its own vessels shut.'],
          show: [['Left side', {view: 'left'}], ['Right side', {view: 'right'}], ['Front', {view: 'front'}], ['Underside', {view: 'below'}]]},
        {stage: 'Inside', kind: 'lesson', title: 'Four chambers, two pumps', text: ['The right side takes blue blood from the body and sends it to the lungs at low pressure.', 'The left side takes red blood from the lungs and sends it to the whole body at high pressure. That is why the left wall is about three times thicker.'],
          show: [['Cut open', {view: '4ch', flow: 1}], ['Long cut', {view: 'lax', flow: 1}], ['Cut across', {view: 'sax', flow: 1}]]},
        {kind: 'lesson', title: 'Four valves, one direction', text: ['Each chamber has an exit valve. The tricuspid and mitral valves sit between the atria and the ventricles. The pulmonary and aortic valves guard the way out.', 'The first heart sound is the tricuspid and mitral valves closing. The second is the pulmonary and aortic valves closing. Turn your sound on.'],
          show: [['Valves from above', {view: 'valve'}], ['Aortic valve', {view: 'aov'}], ['Cut open', {view: '4ch', flow: 1}], ['Listen', {view: 'front', listen: 'erb'}]]},
        {kind: 'ask', topic: 'Path of blood', q: 'Blood returns from the legs. Which order does it travel in?', answer: 2, show: [['Long cut', {view: 'lax', flow: 1}], ['Cut open', {view: '4ch', flow: 1}], ['Valves from above', {view: 'valve'}]], options: [
          ['Left atrium, left ventricle, lungs, right atrium', 'The left side receives blood from the lungs, not from the body.'],
          ['Right ventricle, right atrium, lungs, left atrium', 'Blood enters an atrium first. The atrium fills the ventricle.'],
          ['Right atrium, right ventricle, lungs, left atrium', 'Body, right atrium, right ventricle, lungs, left atrium, left ventricle, body. Follow the blue cells, then the red ones.'],
          ['Right atrium, left atrium, left ventricle, lungs', 'A healthy heart has no opening between the two atria after birth.']]},
        {stage: 'One beat', kind: 'lesson', title: 'The spark comes first', text: ['Each beat starts in the sinus node, high in the right atrium. The signal spreads across both atria, pauses at the AV node, then races down to both ventricles.', 'On the ECG, the P wave is the atria, the QRS is the ventricles firing, and the T wave is the ventricles resetting.'],
          show: [['One beat', {walk: 1}], ['12-lead ECG', {ecg: 1}], ['In the muscle cell', {scene: 'myo-ap', step: 0}], ['Cut open', {view: '4ch', flow: 1}]]},
        {kind: 'lesson', title: 'Fill, then squeeze', text: ['Diastole: the ventricles relax and fill. Systole: they squeeze and push blood out. At rest, filling takes about twice as long as squeezing.', 'Each beat sends out about 70 mL. At 70 beats a minute that is about 5 liters a minute.'],
          table: {head: ['Measure', 'Healthy adult at rest'], rows: [['Heart rate', '60 to 100 a minute'], ['Blood pressure', 'Below 120/80 mmHg'], ['Cardiac output', '4 to 8 L a minute'], ['Ejection fraction', '55 to 70%'], ['Central venous pressure', '2 to 8 mmHg']]},
          show: [['Cut across', {view: 'sax', flow: 1}], ['Cut open', {view: '4ch', flow: 1}], ['Pumping, drawn', {scene: 'mi-organ', step: 0}], ['Ultrasound', {echo: 'A4C'}]]},
        {kind: 'ask', topic: 'Heart sounds', q: 'What makes the first heart sound?', answer: 0, show: [['Aortic valve', {view: 'aov'}], ['Valves from above', {view: 'valve'}], ['Listen', {view: 'front', listen: 'erb'}]], options: [
          ['The mitral and tricuspid valves closing', 'They close as the ventricles start to squeeze, which marks the start of systole.'],
          ['The aortic and pulmonary valves closing', 'That is the second sound, at the end of systole.'],
          ['The aortic and pulmonary valves opening', 'Healthy valves open silently.'],
          ['Blood rushing into the relaxed ventricles', 'Fast filling can cause a third sound in some people, but not the first.']]},
        {kind: 'ask', topic: 'Coronary flow', q: 'When do the coronary arteries of the left ventricle fill best?', answer: 3, show: [['Right side', {view: 'right'}], ['Left side', {view: 'left'}], ['Underside', {view: 'below'}]], options: [
          ['While the ventricle squeezes', 'The squeezing wall pinches the vessels that run through it.'],
          ['While the atria squeeze', 'That is only the last part of filling.'],
          ['Equally through the whole beat', 'Flow to the left ventricle drops sharply in systole.'],
          ['While the ventricle relaxes', 'In diastole the wall is soft and aortic pressure pushes blood into the coronaries. A very fast heart rate shortens this time.']]},
        {stage: 'The body', kind: 'lesson', title: 'What the heart feeds', text: ['All of the right ventricle’s output goes through the lungs to pick up oxygen. About a fifth of the left ventricle’s output goes to the kidneys.', 'When the heart fails, these are the first organs to show it: the lungs fill with fluid and the kidneys make less urine.'],
          show: [['The lungs', {sim: 'lungs', home: 'normal', air: 1}], ['Air meets blood', {sim: 'lungs', home: 'normal', vq: 1}], ['The kidneys', {sim: 'renal', home: ''}], ['Where blood is filtered', {sim: 'renal', home: '', level: 'nephron', view: 'Glomerulus'}], ['Back to the heart', {view: '4ch', flow: 1}]]},
        {kind: 'ask', topic: 'Cardiac output', q: 'A heart beats 80 times a minute and sends out 60 mL each beat. What is the cardiac output?', answer: 1, show: [['Opened up', {view: 'open', flow: 1}], ['Big monitor', {view: '4ch', mon: 1}], ['Ultrasound', {echo: 'A4C'}]], options: [
          ['About 3.2 L a minute', 'Multiply rate by the volume of each beat: 80 × 60 mL.'],
          ['About 4.8 L a minute', 'Cardiac output is heart rate times stroke volume: 80 × 60 mL = 4,800 mL a minute.'],
          ['About 6.4 L a minute', 'That would need 80 mL each beat.'],
          ['About 8.0 L a minute', 'That would need 100 mL each beat.']]},
      ]},

    lungs: {
      sim: '../lungs/?case=normal', home: 'normal', category: 'Lungs', module: 'Start here', name: 'The healthy lungs', first: true, slow: false,
      diagnosis: 'The healthy lungs', again: [['Explore the lungs freely', '../lungs/']],
      steps: [
        {stage: 'Structure', kind: 'lesson', title: 'Two lungs, five lobes', text: ['The right lung has three lobes. The left has two, because the heart takes up room on that side.', 'Each lung sits in its own sealed space, so one can collapse while the other keeps working.'],
          show: [['Front', {view: 'front'}], ['Right side', {view: 'right'}], ['Left side', {view: 'left'}], ['Back', {view: 'back'}], ['From above', {view: 'top'}]]},
        {kind: 'lesson', title: 'The airways', text: ['The windpipe splits into a right and a left main bronchus. The right one is wider and steeper, so things that are breathed in by accident usually end up on the right.', 'The airways divide about 23 times before they reach the air sacs.'],
          show: [['Right lung from inside', {view: 'hilumR'}], ['Left lung from inside', {view: 'hilumL'}], ['Air moving', {view: 'front', air: 1}], ['A small airway', {scene: 'bronchospasm', step: 0}]]},
        {kind: 'ask', topic: 'Lobes', q: 'How many lobes does each lung have?', answer: 1, show: [['Right side', {view: 'right'}], ['Left side', {view: 'left'}], ['Front', {view: 'front'}]], options: [
          ['Two on the right, three on the left', 'It is the other way around. The heart takes room on the left.'],
          ['Three on the right, two on the left', 'Upper, middle and lower on the right. Upper and lower on the left.'],
          ['Three on each side', 'The left lung has no middle lobe.'],
          ['Two on each side', 'The right lung has a middle lobe as well.']]},
        {stage: 'Breathing', kind: 'lesson', title: 'How a breath happens', text: ['The diaphragm does most of the work. It flattens, the chest gets bigger, and air is pulled in. Breathing out at rest needs no effort: the lungs spring back.', 'A thin, slippery double layer lets the lungs slide against the chest wall. Slight suction between the layers holds the lungs open.'],
          show: [['A breath, cut open', {scene: 'vent-organ', step: 0}], ['From the side', {view: 'left', air: 1}], ['From below', {view: 'below', air: 1}], ['Front', {view: 'front', air: 1}]]},
        {kind: 'ask', topic: 'Breathing muscles', q: 'Which muscle does most of the work of quiet breathing?', answer: 3, show: [['From below', {view: 'below', air: 1}], ['A breath, cut open', {scene: 'vent-organ', step: 0}], ['Front', {view: 'front', air: 1}]], options: [
          ['The muscles between the ribs', 'They help lift the ribs, but they are not the main muscle at rest.'],
          ['The muscles of the neck', 'These join in only when breathing is hard work.'],
          ['The muscles of the belly wall', 'These help push air out during effort or a cough.'],
          ['The diaphragm', 'It does about three quarters of the work at rest. A person who is using their neck muscles to breathe is in trouble.']]},
        {stage: 'Gas exchange', kind: 'lesson', title: 'Where air meets blood', text: ['About 300 million air sacs give a surface the size of half a tennis court. Oxygen crosses a wall thinner than a thousandth of a millimeter into the blood.', 'A part of the lung only helps if it gets both air and blood. Green shows where they match.'],
          show: [['Air meets blood', {view: 'front', vq: 1}], ['An air sac', {scene: 'alv-ards', step: 0}], ['Gas crossing', {scene: 'alv-ards', step: 1}], ['From the back', {view: 'back', vq: 1}]]},
        {kind: 'lesson', title: 'The heart is part of it', text: ['The right ventricle pushes all of the body’s returning blood through the lungs with every beat, at about a sixth of the pressure in the body’s arteries.', 'So a problem in the lungs soon strains the right side of the heart, and a failing left side of the heart soon floods the lungs.'],
          table: {head: ['Measure', 'Healthy adult at rest'], rows: [['Breaths', '12 to 20 a minute'], ['Each breath', 'About 500 mL'], ['SpO₂', '95 to 100%'], ['PaO₂', '80 to 100 mmHg'], ['PaCO₂', '35 to 45 mmHg']]},
          show: [['The heart', {sim: 'heart', home: 'normal', view: '4ch', flow: 1}], ['Heart from the front', {sim: 'heart', home: 'normal', view: 'front'}], ['Back to the lungs', {view: 'front', vq: 1}]]},
        {kind: 'ask', topic: 'Gas exchange', q: 'Where does oxygen pass into the blood?', answer: 0, show: [['Gas crossing', {scene: 'alv-ards', step: 1}], ['From the back', {view: 'back', vq: 1}], ['Right lung from inside', {view: 'hilumR'}]], options: [
          ['In the air sacs', 'The alveoli are the only part thin enough. The airways above them only carry air.'],
          ['In the main bronchi', 'Their walls are thick and lined with cartilage and mucus.'],
          ['In the windpipe', 'The windpipe is only a tube.'],
          ['In the space around the lung', 'That space holds a film of fluid, not air or blood.']]},
        {kind: 'ask', topic: 'Drive to breathe', q: 'In a healthy person, what mainly sets how fast and deep they breathe?', answer: 2, show: [['From above', {view: 'top', air: 1}], ['From the side', {view: 'left', air: 1}], ['Air meets blood', {view: 'front', vq: 1}]], options: [
          ['The oxygen level in the blood', 'Oxygen only takes over as the drive when it falls quite low.'],
          ['The heart rate', 'Both rise with exercise, but one does not set the other.'],
          ['The carbon dioxide level in the blood', 'The brainstem senses carbon dioxide through its effect on acidity and adjusts breathing within seconds to hold it near 40 mmHg.'],
          ['The blood pressure', 'Pressure sensors adjust the heart and vessels, not breathing.']]},
      ]},

    kidneys: {
      sim: '../renal/', home: '', category: 'Kidneys', module: 'Start here', name: 'The healthy kidneys', first: true, slow: false,
      diagnosis: 'The healthy kidneys', again: [['Explore the kidneys freely', '../renal/']],
      steps: [
        {stage: 'Structure', kind: 'lesson', title: 'Where the kidneys sit', text: ['The kidneys lie at the back of the belly, on either side of the spine, tucked under the lowest ribs. The right one sits a little lower, under the liver.', 'Each has an artery straight off the aorta and a vein straight into the vena cava. Together they receive about a fifth of the heart’s output.'],
          show: [['Front', {view: 'Front'}], ['Close', {view: 'Kidneys'}], ['Back', {view: 'Back'}], ['Right flank', {view: 'Right flank'}], ['From above', {view: 'Top down'}]]},
        {kind: 'lesson', title: 'Inside a kidney', text: ['The pale outer cortex holds the filters. The darker pyramids of the medulla hold the loops and collecting ducts that concentrate the urine.', 'Urine drips from the tip of each pyramid into a cup, then into the renal pelvis and down the ureter.'],
          show: [['Cut face', {level: 'kidney', view: 'Cut face'}], ['Where vessels enter', {level: 'kidney', view: 'Hilum'}], ['Tip of a pyramid', {level: 'kidney', view: 'Papilla close-up'}], ['Upper pole', {level: 'kidney', view: 'Upper pole'}], ['A lobe', {level: 'lobule', view: 'Whole lobe'}]]},
        {stage: 'The nephron', kind: 'lesson', title: 'One million filters each', text: ['Each kidney has about a million nephrons. Blood is filtered in the glomerulus, a tuft of leaky capillaries.', 'About 180 liters are filtered every day. The tubule takes back more than 99% of it, so only 1 to 2 liters leave as urine.'],
          show: [['Whole nephron', {level: 'nephron', view: 'Whole nephron'}], ['The filter', {level: 'nephron', view: 'Glomerulus'}], ['The filter, drawn', {scene: 'glomerulus', step: 1}], ['In the lobe', {level: 'lobule', view: 'Juxtamedullary glomerulus'}], ['Cortex', {level: 'lobule', view: 'Cortex and lobule'}]]},
        {kind: 'lesson', title: 'Reclaim, then fine-tune', text: ['The proximal tubule takes back about two thirds of the salt and water, and nearly all the glucose. The loop of Henle builds the salty medulla that lets urine be concentrated.', 'The last parts make the small, hormone-controlled adjustments to sodium, potassium, acid and water.'],
          show: [['Proximal tubule', {level: 'nephron', view: 'Proximal tubule'}], ['Loop of Henle', {level: 'nephron', view: 'Loop of Henle'}], ['Distal tubule', {level: 'nephron', view: 'Distal tubule'}], ['Collecting duct', {level: 'nephron', view: 'Collecting duct'}], ['Medulla', {level: 'lobule', view: 'Medulla'}]]},
        {kind: 'ask', topic: 'The filter', q: 'Where is blood first filtered?', answer: 2, show: [['The filter', {level: 'nephron', view: 'Glomerulus'}], ['The filter, drawn', {scene: 'glomerulus', step: 0}], ['Whole nephron', {level: 'nephron', view: 'Whole nephron'}], ['Cut face', {level: 'kidney', view: 'Cut face'}]], options: [
          ['In the loop of Henle', 'The loop concentrates. It does not filter.'],
          ['In the collecting duct', 'This is the last stop, where the final amount of water is set.'],
          ['In the glomerulus', 'Pressure pushes water and small molecules out of the capillary tuft. Cells and large proteins stay in the blood.'],
          ['In the renal pelvis', 'The pelvis only collects finished urine.']]},
        {kind: 'ask', topic: 'Reabsorption', q: 'Which part takes back most of the filtered salt and water?', answer: 0, show: [['In the cortex', {level: 'lobule', view: 'Cortex and lobule'}], ['Proximal tubule', {level: 'nephron', view: 'Proximal tubule'}], ['Where each part works', {scene: 'nephron-drugs', step: 1}]], options: [
          ['The proximal tubule', 'About two thirds is taken back here, before the fluid reaches the loop.'],
          ['The loop of Henle', 'The loop takes back about a quarter of the salt.'],
          ['The distal tubule', 'Only about 5% is handled here.'],
          ['The collecting duct', 'Only the last few percent, but this is where hormones decide.']]},
        {stage: 'Control', kind: 'lesson', title: 'Hormones set the final amounts', text: ['Aldosterone makes the collecting duct take back sodium and push out potassium. Antidiuretic hormone opens water channels so water follows the salt back into the body.', 'The kidneys also make renin, which controls blood pressure, and erythropoietin, which tells the bone marrow to make red cells.'],
          show: [['Collecting duct', {level: 'nephron', view: 'Collecting duct'}], ['Sensing low pressure', {scene: 'raas', step: 0}], ['Aldosterone', {scene: 'raas', step: 3}], ['Water channels', {scene: 'adh-water', step: 1}]]},
        {kind: 'lesson', title: 'The way out', text: ['Each ureter squeezes urine down to the bladder in waves. The bladder stores 400 to 500 mL at low pressure, then empties through the urethra.', 'A blockage anywhere below the kidney raises the pressure behind it and stops filtration.'],
          table: {head: ['Measure', 'Healthy adult'], rows: [['Filtration rate (GFR)', '90 mL a minute or more'], ['Urine', 'At least 0.5 mL/kg each hour'], ['Creatinine', '0.6 to 1.2 mg/dL'], ['Potassium', '3.5 to 5.0 mEq/L'], ['Sodium', '135 to 145 mEq/L']]},
          show: [['Inside the bladder', {level: 'bladder', view: 'Inside (trigone)'}], ['Outlet', {level: 'bladder', view: 'Outlet and prostate'}], ['Side', {level: 'bladder', view: 'Side'}], ['Pelvis', {view: 'Pelvis'}], ['From behind', {view: 'From behind (surgeon)'}]]},
        {kind: 'ask', topic: 'Aldosterone', q: 'What does aldosterone make the collecting duct do?', answer: 3, show: [['Aldosterone', {scene: 'raas', step: 3}], ['Collecting duct', {level: 'nephron', view: 'Collecting duct'}], ['Distal tubule', {level: 'nephron', view: 'Distal tubule'}]], options: [
          ['Take back potassium and push out sodium', 'It is the reverse.'],
          ['Take back glucose and push out acid', 'Glucose is reclaimed in the proximal tubule, without aldosterone.'],
          ['Open water channels so urine is concentrated', 'That is antidiuretic hormone.'],
          ['Take back sodium and push out potassium', 'So too little aldosterone, or a drug that blocks it, lets potassium build up.']]},
        {kind: 'ask', topic: 'Urine output', q: 'What is the least urine a healthy 70 kg adult should make each hour?', answer: 1, show: [['Pelvis', {view: 'Pelvis'}], ['The kidneys', {view: 'Kidneys'}], ['Inside the bladder', {level: 'bladder', view: 'Inside (trigone)'}]], options: [
          ['About 10 mL', 'That is far too little and means the kidneys are in trouble.'],
          ['About 35 mL', 'The usual floor is 0.5 mL/kg each hour: 0.5 × 70 = 35 mL.'],
          ['About 150 mL', 'That is a generous output, not the minimum.'],
          ['About 300 mL', 'That much every hour would be far above normal.']]},
      ]},

    // ---------------------------------------------------------------- HEART 3: heart attack (anterior STEMI)
    chestpain: {
      sim: '../heart/?case=antstemi', home: 'antstemi', category: 'Heart', module: 'Heart attack', name: 'Crushing chest pain',
      diagnosis: 'Heart attack: a blocked artery at the front of the heart (anterior STEMI)',
      again: [['Step by step, start to finish', '../heart/?case=antstemi']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'What a blocked coronary artery does', text: ['A fatty plaque in the artery wall cracks open. A clot forms on it within minutes and can block the artery completely.', 'The muscle beyond the block stops squeezing within about a minute. It starts to die after about 20 minutes, from the inside of the wall outward. Most of what can be saved is saved in the first few hours.'],
          clues: ['Pressure or tightness in the chest, often spreading to the arm or jaw', 'Sweating, nausea, shortness of breath', 'Women, older adults and people with diabetes may have little or no chest pain'],
          show: [['A blocked artery', {view: 'front'}], ['The clot forms', {walk: 1}], ['In the muscle', {walk: 2}], ['The pump weakens', {walk: 3}], ['Plaque to clot, close up', {scene: 'mi-cell', step: 1}], ['Healthy heart', {cond: 'normal', view: 'front'}]]},
        {kind: 'lesson', title: 'Which artery, which wall', text: ['The left anterior descending artery runs down the front of the heart. It feeds the front wall, the front of the wall between the ventricles, and the tip.', 'The ECG shows where the damage is. ST elevation in the chest leads V1 to V4 points to the front wall.'],
          table: {head: ['Artery', 'Wall', 'ST elevation in'], rows: [['Left anterior descending', 'Front and tip', 'V1 to V4'], ['Right coronary', 'Underside', 'II, III, aVF'], ['Circumflex', 'Side and back', 'I, aVL, V5, V6']]},
          show: [['The arteries, left side', {cond: 'normal', view: 'left'}], ['Front', {cond: 'normal', view: 'front'}], ['Underside', {cond: 'normal', view: 'below'}], ['The first minutes on the ECG', {walk: 4}], ['Hours to days', {walk: 6}]]},
        {kind: 'ask', topic: 'Coronary arteries', q: 'Which artery feeds the front wall of the left ventricle?', answer: 1, show: [['Front', {cond: 'normal', view: 'front'}], ['Left side', {cond: 'normal', view: 'left'}], ['Underside', {cond: 'normal', view: 'below'}]], options: [
          ['The right coronary artery', 'It usually feeds the underside of the heart and the right ventricle.'],
          ['The left anterior descending artery', 'It runs down the groove between the ventricles at the front. A block near its start puts a large part of the left ventricle at risk.'],
          ['The circumflex artery', 'It wraps around to the side and back of the left ventricle.'],
          ['The pulmonary artery', 'It carries blue blood to the lungs. It does not feed the heart muscle.']]},
        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: {view: 'front', set: NOCLOT}, go: 'Go to the bedside',
          text: ['A 58-year-old man comes in with crushing pressure in the center of his chest that started 40 minutes ago while he was carrying boxes. It spreads to his left arm. He smokes and has high blood pressure.', 'He is pale, sweating and frightened.'],
          facts: [['Heart rate', '104'], ['Blood pressure', '98/64'], ['Breathing', '22 a minute'], ['SpO₂', '94% on room air']]},
        {stage: 'Examine', kind: 'look', title: 'Examine him', text: ['Check whatever you want, in any order. The clock is running.'], done: 'You examined', go: 'Continue', items: [
          {in: 'Look', n: 'Skin', t: 'Pale, cool and wet with sweat. This is the body’s alarm response.', show: {view: 'apex', set: NOCLOT}},
          {in: 'Feel', n: 'Pulse', t: 'Fast and regular at 104. The hands are cool.', show: {view: 'left', set: NOCLOT}},
          {in: 'Feel', n: 'Chest wall', key: 1, t: 'Pressing on the chest does not bring on the pain. Pain from the chest wall usually does.', show: {view: 'right', set: NOCLOT}},
          {in: 'Listen', n: 'Heart', t: 'Fast, regular, no murmur and no rub.', show: {view: 'base', listen: 'erb', set: NOCLOT}},
          {in: 'Listen', n: 'Lungs', key: 1, t: 'Fine crackles at both bases. The left ventricle is starting to back up into the lungs.', show: {sim: 'lungs', home: 'normal', view: 'back'}},
          {in: 'Listen', n: 'Both arms', t: 'Blood pressure is the same in both arms, which makes a tear in the aorta less likely.', show: {view: 'back', set: NOCLOT}}]},
        {stage: 'Tests', kind: 'ask', topic: 'First test', q: 'Which test comes first, and how fast?', answer: 3, show: {view: 'below', set: NOCLOT},
          after: [['His 12-lead ECG', {ecg: 1}], ['What the ECG shows over time', {walk: 4}], ['What you find', {walk: 7}]], options: [
          ['A troponin blood test, repeated in three hours', 'Troponin takes hours to rise and can be normal this early. Waiting for it costs muscle.', {scene: 'mi-cell', step: 2}],
          ['A chest X-ray, read by a radiologist', 'An X-ray cannot show a blocked coronary artery.', {sim: 'lungs', home: 'normal', view: 'front'}],
          ['An ultrasound of the heart at the bedside', 'It can show a wall that is not moving, but it must not delay the ECG.', {echo: 'A4C'}],
          ['A 12-lead ECG within 10 minutes of arrival', 'The ECG is the test that decides treatment. Current guidelines ask for it, and a reading, within 10 minutes of first medical contact.']]},
        {stage: 'Diagnose', kind: 'ask', topic: 'Recognize', q: 'The ECG shows ST elevation in V1 to V4, with ST depression in II, III and aVF. What is this?', answer: 0, show: {ecg: 1},
          after: [['His heart', {view: 'front'}], ['The clot', {walk: 1}], ['The front wall stops moving', {scene: 'mi-organ', step: 1}], ['Cut open', {view: '4ch', flow: 1}], ['Healthy heart', {cond: 'normal', view: '4ch', flow: 1}]], options: [
          ['A blocked artery at the front of the heart', 'ST elevation in neighboring chest leads with matching depression in the opposite leads is a heart attack from a blocked artery until proven otherwise. The left anterior descending artery is blocked.'],
          ['Inflammation of the sac around the heart', 'That gives ST elevation in nearly every lead, without the opposite depression, and pain that changes with position.', {cond: 'pericarditis', view: 'front'}],
          ['A clot in the arteries of the lungs', 'That strains the right side and usually gives a fast rate, not ST elevation over the front wall.', {cond: 'pe', view: '4ch', flow: 1}],
          ['A tear in the wall of the aorta', 'Pain is usually tearing and goes to the back, with different pressures in the two arms.', {view: 'back'}]]},
        {stage: 'Treat', kind: 'ask', topic: 'Act first', act: 1, q: 'The hospital has a catheter lab that can be ready in 30 minutes. What do you do?', answer: 2, show: [['His heart', {view: 'apex'}], ['Front', {view: 'front'}], ['The blocked artery on X-ray', {walk: 8}]],
          after: [['The artery is opened', {walk: 9}], ['After the stent', {tx: 0, view: 'front'}], ['Cut open', {tx: 0, view: '4ch', flow: 1}], ['Before', {view: 'front'}]], options: [
          ['Wait for the troponin result before calling anyone', 'The ECG has already made the diagnosis. Every 30 minutes of delay costs muscle and raises the risk of death.', {walk: 5}],
          ['Give a clot-dissolving drug through the vein now', 'Clot-dissolving drugs are for when a catheter lab cannot be reached within 120 minutes. Here it can, and opening the artery directly works better and bleeds less.', {walk: 8}],
          ['Chewed aspirin now and straight to the catheter lab', 'Aspirin 162 to 325 mg, chewed, and the artery opened with a balloon and stent. The target is 90 minutes or less from first medical contact to opening the artery.'],
          ['Admit him for pain relief, oxygen and monitoring', 'Comfort does not reopen the artery. The front wall is dying while he waits.', {scene: 'mi-organ', step: 2}]]},
        {kind: 'ask', topic: 'Oxygen', q: 'His SpO₂ is 94% on room air. Should he get oxygen?', answer: 1, show: [['His lungs', {sim: 'lungs', home: 'normal', vq: 1}], ['His heart', {view: 'left'}]], options: [
          ['Yes, high-flow oxygen by mask for every heart attack', 'Routine oxygen does not help when the level is normal, and may cause harm by narrowing the coronary arteries.'],
          ['No, only if his SpO₂ falls below 90%', 'Guidelines recommend oxygen only for low oxygen levels, breathlessness or heart failure. At 94% he does not need it.'],
          ['Yes, but only two liters by nasal prongs', 'A small dose is still routine oxygen without a reason.'],
          ['No, oxygen is never used in a heart attack', 'It is used when the level is low, usually below 90%.']]},
        {kind: 'ask', topic: 'Nitroglycerin', q: 'He still has pain. In which patient is nitroglycerin dangerous?', answer: 3, show: [['Another patient: right side', {cond: 'infstemi', view: 'right'}], ['Another patient: underside', {cond: 'infstemi', view: 'below'}], ['Back to his heart', {view: 'front'}]], options: [
          ['One whose pain started less than an hour ago', 'Timing of the pain does not make nitroglycerin unsafe.'],
          ['One who has already chewed an aspirin', 'The two are often given together.'],
          ['One whose heart attack is at the front wall', 'A front wall heart attack is not itself the problem. Low pressure is.'],
          ['One with a right ventricle heart attack or low blood pressure', 'Nitroglycerin lowers the filling of the heart. A damaged right ventricle depends on that filling, so the pressure can collapse. It is also avoided after recent erectile dysfunction drugs.']]},
        {stage: 'Understand', kind: 'ask', topic: 'Explain', q: 'Why does opening the artery in the first hours matter so much?', answer: 0, show: [['His heart, cut open', {view: '4ch', flow: 1}], ['20 minutes to 6 hours', {walk: 5}], ['Inside the muscle', {walk: 2}], ['After the stent', {tx: 0, view: '4ch', flow: 1}]], options: [
          ['Muscle dies steadily from the inside of the wall outward', 'Death of the muscle spreads through the wall over about six hours. Flow restored early leaves a small scar and a pump that still works.'],
          ['The clot grows until it blocks the other arteries', 'The clot stays where the plaque cracked.'],
          ['After a few hours the stent can no longer be placed', 'A stent can be placed later, but far less muscle is saved.'],
          ['The pain itself damages the heart muscle', 'Pain raises the heart’s work, but the damage comes from lack of blood flow.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Going home', q: 'The stent is in and he is well on day three. What does he go home on?', answer: 2, show: [['After the stent', {tx: 0, view: 'left'}], ['How the ventricle changes shape', {scene: 'remodel', step: 1}], ['What to watch', {walk: 10}]], options: [
          ['Aspirin alone, with a statin only if cholesterol is high', 'A new stent needs two antiplatelet drugs, and a statin helps whatever the cholesterol level.'],
          ['Ibuprofen for chest soreness and a daily aspirin', 'Anti-inflammatory painkillers such as ibuprofen raise the risk of another heart attack and are avoided.'],
          ['Aspirin, a second antiplatelet drug and a high-dose statin', 'Two antiplatelet drugs, for at least 12 months unless his bleeding risk is high, keep the stent open. A high-intensity statin for everyone, usually a beta blocker, and an ACE inhibitor after a large front wall attack lower the risk of another event. Add cardiac rehabilitation and help to stop smoking.'],
          ['Two antiplatelet drugs for one month, then nothing', 'Stopping early is the main cause of a clot inside the stent.']]},
      ]},

    // ---------------------------------------------------------------- LUNGS 3: severe asthma attack
    wheeze: {
      sim: '../lungs/?case=asthma', home: 'asthma', category: 'Lungs', module: 'Asthma', name: 'Cannot finish a sentence', slow: false,
      diagnosis: 'Severe asthma attack', again: [['Step by step, start to finish', '../lungs/?case=asthma']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'What narrows the airway', text: ['In asthma the small airways are inflamed and twitchy. A trigger such as a cold, smoke or pollen makes three things happen at once: the muscle around the airway tightens, the lining swells, and thick mucus plugs the opening.', 'Air gets in more easily than it gets out. Each breath traps a little more air, so the chest over-inflates and breathing becomes hard work.'],
          clues: ['Wheeze, mostly on breathing out', 'A long breath out', 'Using the neck muscles to breathe', 'Speaking in words, not sentences'],
          show: [['Her lungs', {view: 'hilumR', air: 1}], ['A small airway, healthy', {scene: 'bronchospasm', step: 0}], ['The trigger', {scene: 'bronchospasm', step: 1}], ['The muscle clamps down', {scene: 'bronchospasm', step: 2}], ['Air is trapped', {scene: 'bronchospasm', step: 3}], ['Healthy lungs', {cond: 'normal', air: 1}]]},
        {kind: 'lesson', title: 'How bad is it?', text: ['Severity is judged at the bedside in the first minute. Any one sign in the severe row makes the attack severe. The signs in the last row mean the patient is running out of strength.', 'Loud wheeze needs moving air. A chest that goes quiet in a struggling patient is worse, not better.'],
          table: {head: ['', 'Speech', 'Breathing', 'SpO₂ on air'], rows: [['Mild', 'Sentences', 'Normal or a little fast', '94% or more'], ['Moderate', 'Phrases', 'Faster, some neck muscle use', '92% or more'], ['Severe', 'Hardly able to speak', 'Over 30 a minute', 'Under 92%'], ['Life-threatening', 'Drowsy or confused', 'Silent chest', 'Blue lips']]},
          show: [['Air meets blood', {vq: 1, view: 'below'}], ['Her chest', {walk: 1}], ['Oxygen and carbon dioxide', {walk: 2}], ['How the body reacts', {walk: 3}]]},
        {kind: 'ask', topic: 'Asthma', q: 'In an asthma attack, why is breathing out harder than breathing in?', answer: 2, show: [['Her chest', {view: 'hilumL', air: 1}], ['Air is trapped', {scene: 'bronchospasm', step: 3}]], options: [
          ['The diaphragm is too weak to push the air out', 'The diaphragm pulls air in. Breathing out at rest is the lung springing back.'],
          ['The air sacs are filled with fluid and pus', 'That is pneumonia. In asthma the air sacs are open but the tubes leading to them are narrow.'],
          ['Narrowed airways close further as the chest squeezes', 'Breathing in pulls the airways open. Breathing out presses on them, so already narrow airways close early and trap air.'],
          ['A clot is blocking blood flow through the lungs', 'That is a pulmonary embolism, and the airways are clear.']]},
        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: {walk: 0, pic: 1}, go: 'Go to the bedside',
          text: ['A 24-year-old civil engineer with asthma has had a cold for two days and a worsening wheeze. She has used her rescue inhaler about 20 times today without relief.', 'She is sitting bolt upright, gripping the bed rail, and can say only one or two words between breaths.'],
          facts: [['Heart rate', '132'], ['Breathing', '34 a minute'], ['SpO₂', '89% on room air'], ['Peak flow', '30% of her best']]},
        {stage: 'Examine', kind: 'look', title: 'Examine her', text: ['Check whatever you want, in any order.'], done: 'You examined', go: 'Continue', items: [
          {in: 'Look', n: 'Posture and neck', key: 1, t: 'Upright, leaning forward. The neck muscles stand out with every breath and the skin pulls in between the ribs.', show: {view: 'front', air: 1}},
          {in: 'Look', n: 'Chest shape', t: 'The chest looks full and barely gets smaller when she breathes out. Air is trapped.', show: {view: 'left', air: 1}},
          {in: 'Listen', n: 'Lungs', key: 1, t: 'Faint wheeze at the top. At the bases almost nothing can be heard. Very little air is moving.', show: {view: 'back', air: 1}},
          {in: 'Listen', n: 'Heart', t: 'Fast and regular. No murmur.', show: {sim: 'heart', home: 'normal', view: 'front'}},
          {in: 'Tests', n: 'Chest X-ray', t: 'Over-inflated lungs with flat diaphragms. No collapsed lung and no pneumonia.', show: {walk: 4, pic: 1}},
          {in: 'Tests', n: 'Air and blood matching', t: 'Many parts of the lung get blood but little air, which is why her oxygen is low.', show: {vq: 1, view: 'front'}}]},
        {stage: 'Diagnose', kind: 'ask', topic: 'Recognize', q: 'Which finding worries you most?', answer: 3, show: {view: 'top', air: 1},
          after: [['Her airways', {scene: 'bronchospasm', step: 2}], ['What went wrong', {walk: 1, pic: 1}], ['Her chest', {view: 'front', air: 1}], ['Healthy lungs', {cond: 'normal', air: 1}]], options: [
          ['Her heart rate of 132', 'It is high and partly from her inhaler. It matters, but something else is more urgent.'],
          ['Twenty puffs of her inhaler today', 'Heavy use shows the attack is severe, but it is history, not her state now.'],
          ['Wheeze heard on breathing out', 'Wheeze means air is still moving through narrow tubes.'],
          ['An almost silent chest with words only', 'A quiet chest in a patient who is working this hard means almost no air is moving. With an oxygen level under 92% and only single words, this attack is severe and close to life-threatening.']]},
        {stage: 'Treat', kind: 'ask', topic: 'Act first', act: 1, q: 'What do you start right now?', answer: 0, show: [['Her chest', {view: 'right', air: 1}], ['Her airways', {scene: 'bronchospasm', step: 2}]],
          after: [['Oxygen', {walk: 5, pic: 1}], ['Albuterol', {walk: 6, pic: 1}], ['Ipratropium', {walk: 7, pic: 1}], ['On treatment', {act: ['nrb', 'alb', 'ipra'], air: 1}], ['The airway opens', {scene: 'bronchospasm', step: 2, treat: 1}]], options: [
          ['Oxygen, with albuterol and ipratropium by nebulizer', 'Oxygen to keep SpO₂ at 92 to 95%, with albuterol and ipratropium together, repeated up to three times 20 to 30 minutes apart. The two inhaled drugs relax the airway muscle in different ways.'],
          ['A sedative to slow her breathing and calm her', 'Her fast breathing is keeping her alive. Sedating a severe asthma attack can stop it.', {act: 'sedate'}],
          ['A breathing tube and ventilator straight away', 'A ventilator is the last resort in asthma. Trapped air makes it risky, and most patients turn around with drugs.', {act: 'intubate'}],
          ['Antibiotics for the chest infection behind it', 'Most attacks are set off by viruses. Antibiotics are not routine and do nothing for the narrowed airways.', {act: 'abx'}]]},
        {kind: 'ask', topic: 'Steroids', act: 1, q: 'A steroid takes hours to work. When should she get it?', answer: 1, show: [['On treatment', {act: ['nrb', 'alb', 'ipra'], view: 'left', air: 1}], ['The swollen lining', {scene: 'bronchospasm', step: 1}]],
          after: [['The steroid', {walk: 8, pic: 1}], ['On treatment', {act: ['nrb', 'alb', 'ipra', 'steroid'], air: 1}]], options: [
          ['Tomorrow, if she is still wheezing', 'A day’s delay leaves the swelling untreated and makes a relapse more likely.'],
          ['Within the first hour', 'Because it takes hours, it is started early. A steroid by mouth or vein within the first hour settles the swelling, speeds recovery and prevents relapse.'],
          ['Only if she needs a ventilator', 'Early steroids are one of the things that keep patients off the ventilator.'],
          ['After the nebulizers are finished', 'There is no reason to wait. It is given alongside them.']]},
        {kind: 'ask', topic: 'Not improving', act: 1, q: 'After an hour of nebulizers she is only a little better. What do you add?', answer: 2, show: [['On treatment', {act: ['nrb', 'alb', 'ipra', 'steroid'], view: 'back', air: 1}], ['Her airways', {scene: 'bronchospasm', step: 3}]],
          after: [['Magnesium', {walk: 9, pic: 1}], ['With magnesium', {act: ['nrb', 'alb', 'ipra', 'steroid', 'mag'], air: 1}], ['What to watch', {walk: 10, pic: 1}]], options: [
          ['A second, larger dose of steroid', 'More steroid does not act any faster.'],
          ['A cough medicine to clear the mucus', 'Cough medicines do not help an asthma attack.'],
          ['Magnesium sulfate 2 g into the vein over 20 minutes', 'Magnesium relaxes airway muscle. It is not routine. A single dose is considered when a severe attack has not responded to the first treatment and the oxygen level stays low.'],
          ['A fluid bolus of two liters', 'Fluid is only for dehydration and does not open the airways.', {act: 'fluids'}]]},
        {stage: 'Understand', kind: 'ask', topic: 'Blood gas', q: 'Her blood gas shows a carbon dioxide level of 42 mmHg, which is in the normal range. What does that mean here?', answer: 3, show: [['Air meets blood', {vq: 1, view: 'back'}], ['Oxygen and carbon dioxide', {walk: 2, pic: 1}]], options: [
          ['She is recovering and can go home soon', 'Check how she looks. A normal number does not fit a patient breathing 34 times a minute.'],
          ['The sample was probably taken from a vein', 'A vein sample reads a little higher, but that does not explain the picture.'],
          ['Her kidneys are correcting the acid level', 'The kidneys take days to respond.'],
          ['She is tiring and may soon stop coping', 'Breathing this fast should blow carbon dioxide off to a low level. A normal or rising level means she can no longer keep up. Get senior help and be ready to support her breathing.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Going home', q: 'Two days later she is well. What should she leave with?', answer: 0, show: [['Her lungs now', {cond: 'normal', air: 1}], ['A small airway, healthy', {scene: 'bronchospasm', step: 0}]], options: [
          ['A steroid-containing inhaler, a short steroid course and a written plan', 'Every adult with asthma should have an inhaler that contains a steroid. Add 5 to 7 days of steroid tablets, a written action plan, a check of inhaler technique and follow-up within a week.'],
          ['Her rescue inhaler alone, to use when she needs it', 'A rescue inhaler on its own is no longer recommended. It relieves symptoms but leaves the inflammation untreated and raises the risk of a severe attack.'],
          ['Antibiotics for a week and a cough medicine', 'Neither treats asthma.'],
          ['Steroid tablets every day for the next year', 'Long courses of steroid tablets cause harm. The inhaler delivers the steroid where it is needed.']]},
      ]},

    // ---------------------------------------------------------------- KIDNEYS 3: acute kidney injury from low blood flow
    dry: {
      sim: '../renal/?case=prerenal', home: 'prerenal', category: 'Kidneys', module: 'Kidney injury', name: 'Three days of vomiting', slow: false,
      diagnosis: 'Acute kidney injury from low blood flow (prerenal)', again: [['Step by step, start to finish', '../renal/?case=prerenal']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'How the filter keeps its pressure', text: ['Each filter has a vessel bringing blood in and a narrower vessel taking it out. The pressure between them pushes fluid through the filter.', 'When blood flow to the kidney falls, two defenses hold that pressure up. Prostaglandins keep the vessel going in wide open. Angiotensin II tightens the vessel going out.'],
          show: [['Filters in the cortex', {level: 'lobule', view: 'Cortex and lobule'}], ['One filter', {level: 'nephron', view: 'Glomerulus'}], ['Sensing low pressure', {scene: 'raas', step: 0}], ['Angiotensin II', {scene: 'raas', step: 2}]]},
        {kind: 'lesson', title: 'Three places an injury can start', text: ['Acute kidney injury means the kidneys stopped clearing waste over hours to days. The first question is always where the problem is.', 'Too little flow reaching the kidney is the most common cause and reverses fully if it is fixed in time.'],
          table: {head: ['Where', 'Examples', 'Urine'], rows: [['Before the kidney', 'Fluid loss, bleeding, weak heart', 'Concentrated, little sodium'], ['In the kidney', 'Long low flow, toxins, sepsis', 'Dilute, muddy brown casts'], ['After the kidney', 'Enlarged prostate, stones', 'Bladder or kidney swollen on ultrasound']]},
          clues: ['Creatinine up by 0.3 mg/dL in two days, or to 1.5 times the usual level in a week', 'Less than 0.5 mL/kg of urine each hour for six hours'],
          show: [['A kidney, cut', {level: 'kidney', view: 'Cut face'}], ['What goes wrong', {walk: 1, pic: 1}], ['Damaged tubules', {scene: 'atn', step: 1}], ['A block lower down', {level: 'bladder', view: 'Outlet and prostate'}]]},
        {kind: 'ask', topic: 'The filter', q: 'Blood flow to the kidney falls. What keeps the filter working?', answer: 1, show: [['The filter', {level: 'nephron', view: 'Glomerulus'}], ['The filter, drawn', {scene: 'glomerulus', step: 0}]], options: [
          ['The vessel leaving the filter relaxes', 'That would let the pressure in the filter drop.'],
          ['The vessel leaving the filter tightens', 'Angiotensin II narrows the way out, so pressure inside the filter holds even though less blood is arriving.'],
          ['The vessel entering the filter tightens', 'That would cut the flow further. Prostaglandins keep it open.'],
          ['The tubule stops taking back salt and water', 'It does the opposite and takes back more, to restore the volume.']]},
        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: {view: 'Front'}, go: 'Go to the bedside',
          text: ['A 72-year-old retired professor has had vomiting and diarrhea for three days. She kept taking her lisinopril and furosemide, and took ibuprofen for stomach cramps.', 'She feels dizzy when she stands and has passed very little urine since yesterday. Her usual creatinine is 0.9 mg/dL.'],
          facts: [['Heart rate', '112'], ['Blood pressure', '92/54'], ['Temperature', '99.3 °F'], ['Urine', 'Dark, very little']]},
        {stage: 'Examine', kind: 'look', title: 'Examine her', text: ['Check whatever you want, in any order.'], done: 'You examined', go: 'Continue', items: [
          {in: 'Look', n: 'Mouth and skin', key: 1, t: 'Dry tongue, dry armpits. Skin on the forearm stays tented when pinched.', show: {view: 'Back'}},
          {in: 'Feel', n: 'Pulse, lying and standing', key: 1, t: 'Pulse 112 lying down, 134 on standing. Pressure drops from 92 to 74. She is short of fluid.', show: {sim: 'heart', home: 'hypovol', view: '4ch', flow: 1}},
          {in: 'Feel', n: 'Lower belly', t: 'Soft. The bladder cannot be felt. A full bladder would suggest a block.', show: {view: 'Pelvis'}},
          {in: 'Listen', n: 'Lungs', t: 'Clear. No sign of fluid overload.', show: {sim: 'lungs', home: 'normal', view: 'back'}},
          {in: 'Tests', n: 'Blood tests', key: 1, t: 'Creatinine 2.1 mg/dL, urea nitrogen 58 mg/dL, potassium 5.1 mEq/L, bicarbonate 19 mEq/L.', show: {labs: 1, view: 'Kidneys'}},
          {in: 'Tests', n: 'Ultrasound', t: 'Both kidneys are normal in size with no swelling. The bladder is nearly empty. The large vein in the belly collapses with each breath.', show: {level: 'kidney', view: 'Hilum'}},
          {in: 'Tests', n: 'Urine', key: 1, t: 'Dark and concentrated, with almost no sodium and no cells or casts.', show: {level: 'nephron', view: 'Collecting duct'}}]},
        {stage: 'Diagnose', kind: 'ask', topic: 'Recognize', q: 'Which result best shows that the kidneys are short of flow, not damaged?', answer: 2, show: {level: 'nephron', view: 'Proximal tubule'},
          after: [['What goes wrong', {walk: 1, pic: 1}], ['How the body reacts', {walk: 3, pic: 1}], ['What you find', {walk: 4, pic: 1}], ['Her nephron', {level: 'nephron', view: 'Whole nephron'}]], options: [
          ['Creatinine of 2.1 mg/dL', 'It shows that the kidneys are failing, but not why.', {labs: 1}],
          ['Potassium of 5.1 mEq/L', 'Potassium rises in any kind of kidney injury.', {labs: 1, level: 'nephron', view: 'Distal tubule'}],
          ['Concentrated urine with very little sodium', 'Healthy tubules that sense low flow hold on to every bit of salt and water. Damaged tubules cannot. Because she takes a diuretic, the urea version of this test is more reliable than the sodium one. These tests are a guide, not proof: recovery with fluid over the next hours confirms it.'],
          ['Bicarbonate of 19 mEq/L', 'Mild acid build-up is from the diarrhea and the kidney injury together. It does not tell you the cause.', {labs: 1, level: 'lobule', view: 'Medulla'}]]},
        {stage: 'Treat', kind: 'ask', topic: 'Act first', act: 1, q: 'What do you do first?', answer: 3, show: [['Her kidneys', {view: 'Kidneys'}], ['Her heart, short of volume', {sim: 'heart', home: 'hypovol', view: 'sax', flow: 1}]],
          after: [['Fluid, step by step', {walk: 7, pic: 1}], ['After the fluid', {act: ['lr', 'bolusSmall'], mins: 120, level: 'nephron', view: 'Glomerulus'}], ['Her labs later', {act: ['lr', 'bolusSmall'], mins: 240, labs: 1, view: 'Kidneys'}]], options: [
          ['Furosemide into the vein to get urine flowing', 'A diuretic removes more fluid from a patient who has too little. The injury gets worse.', {act: 'furo', mins: 120, level: 'nephron', view: 'Loop of Henle'}],
          ['Dialysis through a line in the neck', 'Dialysis is for dangerous potassium, acid, fluid overload or uremia that does not respond. She has none of these and should recover with fluid.', {scene: 'dialysis', step: 0}],
          ['Restrict fluids and recheck the labs tomorrow', 'Another day of low flow can turn a reversible problem into damaged tubules.', {wait: 240, level: 'nephron', view: 'Proximal tubule'}],
          ['Fluid into the vein in small boluses, checking after each', 'Isotonic fluid such as lactated Ringer’s, 250 to 500 mL at a time, looking at pulse, pressure, lungs and urine after each one.']]},
        {kind: 'ask', topic: 'Her medicines', act: 1, q: 'Which of her medicines do you hold today?', answer: 0, show: [['Her nephron', {level: 'nephron', view: 'Loop of Henle'}], ['Where each drug acts', {scene: 'nephron-drugs', step: 0}]],
          after: [['Holding them', {walk: 8, pic: 1}], ['Fluid given, drugs held', {act: ['lr', 'bolusSmall', 'holdace', 'stopnephro'], mins: 240, level: 'kidney', view: 'Cut face'}]], options: [
          ['Lisinopril, furosemide and ibuprofen', 'All three. Each one removes a defense the kidney is relying on right now. They can be restarted when she is eating and drinking and the creatinine is back down.'],
          ['Only the ibuprofen', 'Ibuprofen should stop, but the other two are also harming her today.'],
          ['Only the furosemide', 'It should stop, but so should the other two.'],
          ['None, because stopping them raises her pressure', 'Her pressure is low. This is the time to hold them.']]},
        {stage: 'Understand', kind: 'ask', topic: 'Explain', q: 'Why is an ACE inhibitor plus ibuprofen so risky when a patient is dehydrated?', answer: 1, show: [['The filter up close', {level: 'lobule', view: 'Juxtamedullary glomerulus'}], ['The filter, drawn', {scene: 'glomerulus', step: 1}], ['Angiotensin II', {scene: 'raas', step: 2}]], options: [
          ['Both drugs are removed by the kidney and build up', 'Build-up is not the main problem here.'],
          ['One narrows the way in and the other opens the way out', 'Ibuprofen blocks the prostaglandins that hold the incoming vessel open. The ACE inhibitor blocks the angiotensin II that tightens the outgoing vessel. With low volume as well, pressure in the filter collapses.'],
          ['Together they damage the tubule cells directly', 'The tubules are still healthy at this stage. The problem is pressure in the filter.'],
          ['They cause crystals that block the collecting ducts', 'Neither drug does that.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Follow up', q: 'She has had fluid and the drugs are held. What tells you it worked?', answer: 2, show: [['Her labs later', {act: ['lr', 'bolusSmall', 'holdace', 'stopnephro'], mins: 480, labs: 1, view: 'Front'}], ['What to watch', {walk: 9, pic: 1}]], options: [
          ['Her potassium falls below 3.5 mEq/L', 'That would be a new problem, not a sign of recovery.'],
          ['Her weight goes up by five kilograms', 'That much weight is fluid overload.'],
          ['More urine within hours, creatinine falling in one to three days', 'Urine output of at least 0.5 mL/kg each hour comes first. Creatinine follows over 24 to 72 hours. If it does not fall, the tubules may be damaged and the cause needs another look.'],
          ['Her urine turns dark brown', 'Dark brown urine with muddy casts points to damaged tubules.', {scene: 'atn', step: 1}]]},
      ]},

    // ---------------------------------------------------------------- DIGESTIVE 1: the healthy digestive system
    gut: {
      sim: '../digestive/', home: '', category: 'Digestive', module: 'Start here', name: 'The healthy digestive system', first: true, slow: false,
      diagnosis: 'The healthy digestive system', again: [['Explore the digestive system freely', '../digestive/']],
      steps: [
        {stage: 'The tube', kind: 'lesson', title: 'One tube, mouth to anus', text: ['Food travels through one continuous muscular tube about 9 meters (30 feet) long. Waves of squeezing, called peristalsis, push it along.', 'The esophagus carries each swallow to the stomach in a few seconds. A ring of muscle at its lower end keeps acid from coming back up.'],
          show: [['Front', {view: 'abd'}], ['Mouth', {view: 'mouth'}], ['Esophagus', {view: 'eso'}], ['Where it meets the stomach', {view: 'gej'}], ['Chest', {view: 'chest'}]]},
        {kind: 'lesson', title: 'The stomach', text: ['The stomach stores a meal, churns it, and mixes it with acid strong enough to kill most germs. An enzyme, pepsin, starts to break down protein.', 'A thick layer of mucus protects the stomach from its own acid. The meal leaves a little at a time over two to four hours.'],
          show: [['Stomach', {view: 'sto'}], ['Behind the stomach', {view: 'bed'}], ['A stomach gland', {scene: 'parietal', step: 0}], ['The acid pump', {scene: 'parietal', step: 2}]]},
        {kind: 'lesson', title: 'The small intestine', text: ['Nearly all digestion and absorption happens here, over about 6 meters. Bile and pancreatic juice enter in the first part, the duodenum.', 'The lining is folded into finger-like villi, which multiply its surface many times over. Sugars and amino acids pass into the blood. Fats go into the lymph.'],
          show: [['Small bowel', {view: 'sb'}], ['Duodenum', {view: 'duo'}], ['Where bile and pancreatic juice enter', {view: 'amp'}], ['Villi', {scene: 'villus', step: 0}], ['Sugars and amino acids', {scene: 'villus', step: 1}], ['Fats', {scene: 'villus', step: 2}]]},
        {kind: 'ask', topic: 'Absorption', q: 'Where are most nutrients absorbed?', answer: 1, show: [['Where small bowel meets colon', {view: 'icv'}], ['Small bowel', {view: 'sb'}], ['Villi', {scene: 'villus', step: 0}]], options: [
          ['In the stomach', 'The stomach mainly stores and breaks down. It absorbs very little.'],
          ['In the small intestine', 'Its length and its villi give it by far the largest absorbing surface.'],
          ['In the colon', 'The colon takes back water and salts, not nutrients.'],
          ['In the esophagus', 'The esophagus only carries food down.']]},
        {stage: 'The glands', kind: 'lesson', title: 'Liver, gallbladder and pancreas', text: ['The liver makes about a liter of bile a day. Bile breaks fat into tiny droplets so enzymes can reach it. The gallbladder stores bile and squeezes it out after a fatty meal.', 'The pancreas makes the enzymes that digest fat, protein and starch, and bicarbonate that neutralizes stomach acid. It also makes insulin.'],
          show: [['Liver', {view: 'liv'}], ['Liver from below', {view: 'livu'}], ['Gallbladder and ducts', {view: 'gb'}], ['Pancreas', {view: 'panc'}], ['Bile flow', {scene: 'gallstone', step: 0}]]},
        {kind: 'ask', topic: 'Bile', q: 'What does bile do?', answer: 3, show: [['Gallbladder and its artery', {view: 'calot'}], ['Bile flow', {scene: 'gallstone', step: 0}], ['Liver', {view: 'liv'}]], options: [
          ['It kills germs in the food', 'Stomach acid does most of that.'],
          ['It digests protein into amino acids', 'Pepsin and the pancreatic enzymes do that.'],
          ['It neutralizes the acid from the stomach', 'Bicarbonate from the pancreas does most of that.'],
          ['It breaks fat into small droplets', 'Bile salts work like detergent. Enzymes can then reach the fat, and the products can be absorbed.']]},
        {kind: 'lesson', title: 'Everything goes to the liver first', text: ['Blood leaving the stomach and intestines does not go straight back to the heart. It collects in the portal vein and passes through the liver.', 'The liver stores sugar, builds proteins such as albumin and clotting factors, and clears ammonia, drugs and toxins before the blood reaches the rest of the body.'],
          table: {head: ['Artery', 'Feeds', 'Pain is felt'], rows: [['Celiac', 'Stomach, liver, pancreas', 'Upper belly'], ['Superior mesenteric', 'Small bowel, appendix, right colon', 'Around the navel'], ['Inferior mesenteric', 'Left colon and rectum', 'Lower belly']]},
          show: [['Portal system', {view: 'portal'}], ['Gut arteries', {view: 'sma'}], ['Into the liver', {view: 'hilum'}], ['Spleen', {view: 'spl'}]]},
        {kind: 'ask', topic: 'Portal blood', q: 'Where does blood from the intestines go first?', answer: 0, show: [['Into the liver', {view: 'hilum'}], ['Portal system', {view: 'portal'}]], options: [
          ['To the liver, through the portal vein', 'Everything absorbed, except most fat, is processed by the liver before it reaches the rest of the body.'],
          ['To the heart, through the vena cava', 'It reaches the vena cava only after passing through the liver.'],
          ['To the kidneys, through the renal veins', 'The renal veins carry blood away from the kidneys.'],
          ['To the lungs, through the pulmonary artery', 'It gets there later, after the liver and the right side of the heart.']]},
        {stage: 'The colon', kind: 'lesson', title: 'The colon and the way out', text: ['About 1.5 liters of fluid enter the colon each day. It takes back most of the water and salt, and its bacteria ferment what is left.', 'The appendix is a narrow blind pouch at the start of the colon, in the right lower belly. The rectum stores stool until two rings of muscle let it out.'],
          show: [['Colon', {view: 'col'}], ['Appendix', {view: 'app'}], ['Rectum', {view: 'rec'}], ['The muscle rings', {view: 'anal'}], ['From the back', {view: 'back'}]]},
        {kind: 'ask', topic: 'Where pain is felt', q: 'The appendix is fed by the same artery as the small bowel. Where is early pain from it felt?', answer: 2, show: [['Root of the gut arteries', {view: 'mesroot'}], ['Appendix', {view: 'app'}], ['Front', {view: 'abd'}]], options: [
          ['High in the belly, under the breastbone', 'That is where pain from the stomach, liver and pancreas is felt.'],
          ['In the right lower belly from the start', 'That comes later, once the lining of the belly wall is irritated.'],
          ['Around the navel', 'Pain from an organ is felt in the midline, at the level of its nerve supply. For the small bowel and appendix that is around the navel.'],
          ['Low in the belly, above the pubic bone', 'That is where pain from the left colon and rectum is felt.']]},
      ]},

    // ---------------------------------------------------------------- DIGESTIVE 2: appendicitis in a child
    bellypain: {
      sim: '../digestive/?case=appy', home: 'appy', category: 'Digestive', module: 'Appendicitis', name: 'Pain that moved', slow: false,
      diagnosis: 'Acute appendicitis', again: [['Step by step, start to finish', '../digestive/?case=appy']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'Why the pain moves', text: ['The appendix gets blocked, often by a small hard piece of stool or swollen lymph tissue. It keeps making mucus, swells, and bacteria multiply inside it.', 'At first the stretched appendix gives a dull ache around the navel. Hours later the inflammation reaches the lining of the belly wall, and the pain becomes sharp and settles in the right lower belly.'],
          clues: ['Pain that starts around the navel and moves to the right lower belly', 'Loss of appetite, then nausea or vomiting after the pain starts', 'Low fever', 'Pain on coughing, walking or going over bumps'],
          show: [['The appendix', {view: 'app'}], ['A healthy appendix', {scene: 'appendicitis', step: 0}], ['Blocked', {scene: 'appendicitis', step: 1}], ['Inflamed through the wall', {scene: 'appendicitis', step: 2}], ['Where it sits', {view: 'icv'}]]},
        {kind: 'lesson', title: 'What happens if it is left', text: ['The appendix has a single small artery with no backup. As pressure rises inside, its wall loses its blood supply, dies, and can burst, often within one to three days.', 'A burst appendix spills pus into the belly. That causes either a walled-off abscess or infection of the whole belly lining.'],
          show: [['Its blood supply', {view: 'sma'}], ['Gangrene and perforation', {scene: 'appendicitis', step: 3}], ['How it spreads', {walk: 2, pic: 1}], ['How the body reacts', {walk: 3, pic: 1}]]},
        {kind: 'ask', topic: 'Pain', q: 'Why is early appendix pain felt around the navel and not over the appendix?', answer: 2, show: [['Small bowel and appendix', {view: 'sb'}], ['Why the pain moves', {walk: 1, pic: 1}]], options: [
          ['The appendix lies behind the navel at first and then moves', 'The appendix does not move. The source of the pain changes.'],
          ['The navel has more pain nerves than any other part', 'The skin there is not involved early on.'],
          ['Organ pain is vague and felt in the midline', 'A stretched organ sends pain through nerves that cannot point to one spot. The brain places it in the midline at the level those nerves enter the spine, which for the appendix is around the navel.'],
          ['The pain comes from the stomach, which is upset first', 'The stomach is not the source. Nausea follows the pain.']]},
        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: {view: 'abd', hide: 1}, go: 'Go to the bedside',
          text: ['An 11-year-old boy has had belly pain since yesterday. It began around his navel and is now in the right lower belly. He did not want breakfast and has vomited once.', 'The car ride to the hospital hurt at every bump.'],
          facts: [['Heart rate', '104'], ['Temperature', '100.6 °F'], ['Blood pressure', 'Normal for age'], ['Last ate', 'Yesterday evening']]},
        {stage: 'Examine', kind: 'look', title: 'Examine him', text: ['Check whatever you want, in any order.'], done: 'You examined', go: 'Continue', items: [
          {in: 'Look', n: 'How he lies', t: 'Very still, with his right knee drawn up. He does not want to cough or jump.', show: {view: 'back', hide: 1}},
          {in: 'Feel', n: 'Belly', key: 1, t: 'Most tender in the right lower belly, with muscles that tighten under your hand. Letting go quickly hurts more. Pressing on the left brings pain on the right.', show: {view: 'col', hide: 1}},
          {in: 'Feel', n: 'Groin and testicles', key: 1, t: 'Normal. A twisted testicle or a trapped hernia can cause the same pain and must be looked for.', show: {view: 'groin', hide: 1}},
          {in: 'Listen', n: 'Chest', t: 'Clear. Pneumonia at the base of a lung can show up as belly pain in a child.', show: {sim: 'lungs', home: 'normal', view: 'front'}},
          {in: 'Tests', n: 'Blood tests', key: 1, t: 'White cells 14.8 with 85% neutrophils. C-reactive protein 62 mg/L. Both raised.', show: {view: 'portal', hide: 1}},
          {in: 'Tests', n: 'Urine', t: 'Normal. No sign of a urine infection or a stone.', show: {sim: 'renal', home: '', view: 'Pelvis'}}]},
        {stage: 'Diagnose', kind: 'ask', topic: 'Recognize', q: 'What is the most likely diagnosis?', answer: 1, show: {view: 'rec', hide: 1},
          after: [['His appendix', {view: 'app'}], ['What you find', {walk: 4, pic: 1}], ['Inflamed through the wall', {scene: 'appendicitis', step: 2}], ['Where it sits', {view: 'icv'}]], options: [
          ['A stomach bug', 'With a stomach bug, vomiting and diarrhea usually come before the pain, and the belly is not tender in one spot.'],
          ['Appendicitis', 'Pain that moved to the right lower belly, loss of appetite, tenderness in one spot with guarding, low fever and raised white cells.'],
          ['Constipation', 'Constipation can hurt a lot, but it does not cause fever, guarding or raised white cells.'],
          ['A urine infection', 'His urine is normal and he has no burning or frequency.']]},
        {kind: 'ask', topic: 'Imaging', q: 'Which scan comes first for an 11-year-old?', answer: 3, show: [['His colon and appendix', {view: 'col'}], ['His appendix', {view: 'app'}]],
          after: [['Tests that confirm it', {walk: 5, pic: 1}], ['His appendix', {view: 'app'}]], options: [
          ['A CT scan with contrast', 'CT is accurate, and is the usual first scan in adults, but it uses radiation. In children it is kept for when ultrasound does not give an answer.'],
          ['A plain X-ray of the belly', 'An X-ray rarely shows appendicitis.'],
          ['No scan: straight to the operating room', 'With a clear story a surgeon may decide that, but a scan first avoids removing a normal appendix.'],
          ['An ultrasound', 'Ultrasound is the first scan in children: no radiation, and accurate in trained hands. If it does not show the appendix, MRI or CT comes next.']]},
        {stage: 'Treat', kind: 'ask', topic: 'Pain relief', act: 1, q: 'He is crying with pain while he waits for the scan. What about pain relief?', answer: 0, show: [['Deep in his belly', {view: 'retro'}], ['His belly', {view: 'abd'}], ['Inflamed through the wall', {scene: 'appendicitis', step: 2}]],
          after: [['Pain relief', {walk: 7, pic: 1}], ['His appendix', {view: 'app'}]], options: [
          ['Give it now, into the vein', 'Pain relief does not hide appendicitis or delay the diagnosis. Withholding it only prolongs suffering.'],
          ['Hold it until the surgeon has examined him', 'This old habit is not supported by evidence. The examination is just as reliable after pain relief.'],
          ['Give only acetaminophen by mouth', 'He is being kept without food or drink for a likely operation, and his pain needs more than that.'],
          ['Give a sedative so that he sleeps', 'Sedation does not treat pain and makes him harder to assess.']]},
        {kind: 'ask', topic: 'Definitive treatment', act: 1, q: 'Ultrasound shows a swollen appendix that has not burst. What now?', answer: 2, show: [['His appendix', {view: 'icv'}], ['Its blood supply', {view: 'sma'}]],
          after: [['Antibiotics', {walk: 9, pic: 1}], ['The operation', {walk: 10, pic: 1}], ['Inside the cells', {walk: 8, pic: 1}], ['Afterward', {walk: 11, pic: 1}]], options: [
          ['Send him home with a laxative and a follow-up visit', 'A laxative does nothing for a blocked, infected appendix, and he could perforate at home.'],
          ['Admit him and repeat the ultrasound in two days', 'Waiting gives the appendix time to burst.'],
          ['Antibiotics into the vein and removal of the appendix', 'Antibiotics are started when the diagnosis is made, and the appendix is removed, usually by keyhole surgery within about a day. Antibiotics alone are an option for some simple cases, but the appendicitis comes back more often.'],
          ['A medicine to slow the bowel and settle the cramps', 'It has no place here and can hide a worsening belly.']]},
        {stage: 'Understand', kind: 'ask', topic: 'Explain', q: 'Why does a blocked appendix burst so readily?', answer: 3, show: [['Its artery', {view: 'mesroot'}], ['Gangrene and perforation', {scene: 'appendicitis', step: 3}]], options: [
          ['Stomach acid collects in it and eats through the wall', 'Acid is neutralized long before it reaches the appendix.'],
          ['Its wall is thinner than the rest of the bowel', 'The wall is not unusually thin. The blood supply is the weak point.'],
          ['The bowel squeezes hard against the blockage', 'The appendix is a side pouch. Food does not pass through it.'],
          ['Rising pressure cuts off its only artery', 'Swelling squeezes the single artery shut. The wall dies and gives way.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Follow up', q: 'Five days after the operation he has a fever and new pain low in the belly. What do you think of first?', answer: 1, show: [['Low in the belly', {view: 'anal'}], ['What to watch afterward', {walk: 11, pic: 1}]], options: [
          ['A normal part of healing', 'Fever with new pain on day five is not normal healing.'],
          ['A pocket of pus in the belly', 'An abscess is the main complication, more often after a burst appendix. An ultrasound or other scan finds it. Treatment is antibiotics, with drainage if it is large.'],
          ['An allergy to the antibiotic', 'An allergy gives a rash or itching, not belly pain with fever.'],
          ['A second appendix', 'There is only one.']]},
      ]},

    // ---------------------------------------------------------------- HEART 4: heart failure backing up into the lungs
    pillows: {
      sim: '../heart/?case=hfref', home: 'hfref', category: 'Heart', module: 'Heart failure', name: 'Three pillows at night',
      diagnosis: 'Heart failure that has backed up into the lungs (acute decompensated heart failure)',
      again: [['Step by step, start to finish', '../heart/?case=hfref']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'A weak pump backs up', text: ['A healthy left ventricle pushes out more than half of the blood it holds with each beat. A weak, stretched ventricle pushes out far less, so blood waits behind it.', 'Behind the left ventricle are the lungs. Pressure rises in their small vessels and fluid is pressed into the air sacs. Behind the right ventricle are the neck veins, the liver and the legs.'],
          clues: ['Breathless lying flat, better sitting up', 'Waking at night gasping for air', 'Swollen ankles and fast weight gain', 'Crackles in the lungs, raised neck veins'],
          show: [['His heart, cut open', cut()], ['What went wrong', {walk: 1}], ['The heart as a pump', {walk: 2}], ['The muscle weakens', {scene: 'hf-neuro', step: 1}], healthy]},
        {kind: 'lesson', title: 'Why the body makes it worse', text: ['The kidneys and the nerves read a weak pump as blood loss. They hold on to salt and water, tighten the arteries and speed the heart.', 'That helps for hours and harms for years: more fluid to back up, and more work for a tired muscle. Each of the four long-term drug classes blocks one part of this response.'],
          table: {head: ['Drug class', 'What it blocks'], rows: [['ARNI, ACE inhibitor or ARB', 'Angiotensin, which tightens arteries and holds salt'], ['Beta blocker', 'Epinephrine driving the heart'], ['Aldosterone blocker', 'Aldosterone, which holds salt and scars the muscle'], ['SGLT2 inhibitor', 'Salt and sugar being taken back by the kidney']]},
          show: [['His heart from the left', {view: 'left'}], ['Months to years', {walk: 3}], ['The body answers as if it were bleeding', {scene: 'hf-neuro', step: 2}], ['Fluid backs up', {scene: 'hf-neuro', step: 3}], ['His kidneys', {sim: 'renal', home: 'cardiorenal', level: 'kidney', view: 'Hilum'}]]},
        {kind: 'ask', topic: 'Which side', q: 'When the left ventricle fails, where does fluid collect first?', answer: 2, show: [['The left side, healthy', {cond: 'normal', view: 'lax', flow: 1}], ['Four chambers, healthy', cut({cond: 'normal'})], ['The lungs around the heart', {cond: 'normal', view: 'front', lungs: 1}]], options: [
          ['In the legs and ankles', 'Leg swelling comes from the right side of the heart backing up into the body’s veins.'],
          ['In the liver and belly', 'A swollen liver and fluid in the belly also come from the right side.'],
          ['In the lungs', 'The lungs drain into the left side of the heart. When the left ventricle cannot keep up, pressure rises in the lung vessels and fluid leaks into the air sacs.'],
          ['In the brain', 'The skull does not fill with fluid in heart failure.']]},
        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: {view: 'front'}, go: 'Go to the bedside',
          text: ['A 58-year-old bus mechanic has a known weak heart. He ran out of his water tablets ten days ago and ate salty food over the holidays. He has gained 11 pounds in a week.', 'He now sleeps propped on three pillows and woke at 2 a.m. fighting for air. He is sitting on the edge of the bed, leaning forward.'],
          facts: [['Heart rate', '108'], ['Blood pressure', '96/68'], ['Breathing', '28 a minute'], ['SpO₂', '89% on room air']]},
        {stage: 'Examine', kind: 'look', title: 'Examine him', text: ['Check whatever you want, in any order.'], done: 'You examined', go: 'Continue', items: [
          {in: 'Look', n: 'Neck veins', key: 1, t: 'Full to the angle of the jaw while he sits at 45 degrees. The right side of the heart is backed up too.', show: {view: 'right'}},
          {in: 'Look', n: 'Legs', t: 'Swelling to the knees that keeps the dent of a thumb. His kidneys have been holding on to salt and water.', show: {sim: 'renal', home: 'cardiorenal', level: 'body', view: 'Front'}},
          {in: 'Feel', n: 'Hands and pulse', t: 'Cool fingers and a fast, weak pulse. He is awake and answers clearly.', show: {view: 'apex'}},
          {in: 'Listen', n: 'Heart', t: 'A third heart sound, like a gallop, and a blowing murmur at the tip of the heart from a stretched, leaking mitral valve.', show: {view: 'below', listen: 'mitral'}},
          {in: 'Listen', n: 'Lungs', key: 1, t: 'Fine crackles halfway up both lungs.', show: {sim: 'lungs', home: 'cardiogenic', view: 'back'}},
          {in: 'Tests', n: 'Chest X-ray', t: 'A large heart, hazy lungs and fluid in the lung fissures.', show: {sim: 'lungs', home: 'cardiogenic', walk: 4, pic: 1}},
          {in: 'Tests', n: 'Heart ultrasound', key: 1, t: 'A large left ventricle that barely squeezes. The mitral valve does not close fully.', show: {echo: 'A4C'}},
          {in: 'Tests', n: 'ECG', t: 'Fast regular rhythm with a wide QRS. No ST elevation.', show: {ecg: 1}},
          {in: 'Tests', n: 'Blood tests', t: 'BNP 1,850 pg/mL (normal under 100). Troponin normal. Creatinine 1.6 mg/dL, up from his usual 1.1.', show: {walk: 7}}]},
        {stage: 'Diagnose', kind: 'ask', topic: 'Recognize', q: 'What explains his breathlessness?', answer: 3, show: {view: 'back'},
          after: [['His lungs', {sim: 'lungs', home: 'cardiogenic', view: 'front'}], ['Fluid in the air sacs', {sim: 'lungs', home: 'cardiogenic', walk: 1, pic: 1}], ['The days before', {walk: 4}], ['Tonight', {walk: 5}], ['His heart, cut open', cut()], healthy], options: [
          ['Pneumonia in both lungs', 'Pneumonia brings fever and cough, not 11 pounds of weight gain, full neck veins and swollen legs.', {sim: 'lungs', home: 'cardiogenic', cond: 'cap-rll', view: 'front'}],
          ['A flare of asthma or COPD', 'Narrow airways give wheeze and a long breath out. They do not raise the neck veins or the BNP.', {sim: 'lungs', home: 'cardiogenic', cond: 'asthma', view: 'front'}],
          ['A clot in the arteries of the lungs', 'A clot usually comes on in minutes with clear lungs. A week of weight gain and wet lungs points elsewhere.', {cond: 'pe', view: '4ch', flow: 1}],
          ['His weak heart has backed up into the lungs', 'Weight gain, needing pillows, full neck veins, crackles, a third heart sound and a very high BNP together mean heart failure with fluid in the lungs. Missed tablets and salt set it off.']]},
        {stage: 'Treat', kind: 'ask', topic: 'Act first', act: 1, q: 'What do you start first?', answer: 1, show: [['His heart', {view: 'apex', flow: 1}], ['His lungs', {sim: 'lungs', home: 'cardiogenic', view: 'left'}]],
          after: [['Sitting up, on oxygen', {sim: 'lungs', home: 'cardiogenic', act: ['situp', 'nrb'], view: 'front'}], ['The diuretic', {walk: 8}], ['Where it works in the kidney', {sim: 'renal', home: 'cardiorenal', level: 'nephron', view: 'Loop of Henle'}], ['After the fluid is off', cut({tx: 0})], ['Before', cut()]], options: [
          ['A liter of saline for the low blood pressure', 'He is overloaded with fluid, not short of it. More fluid goes straight to his lungs.', {sim: 'lungs', home: 'cardiogenic', act: 'fluids', view: 'front'}],
          ['Sit him up, give oxygen and furosemide into the vein', 'Sitting up lowers the pressure in the lung vessels. Oxygen is given because his level is low. A loop diuretic into the vein is started promptly, at a dose at least as large as his usual daily tablets.'],
          ['A high-dose nitroglycerin infusion', 'Drugs that widen the vessels help when the blood pressure is high. His is 96/68, so this could drop it further.', {sim: 'lungs', home: 'cardiogenic', act: 'ntg', view: 'front'}],
          ['Lie him flat and give a sedative to calm him', 'Lying flat sends more blood to the lungs, and a sedative can stop his breathing effort.', {sim: 'lungs', home: 'cardiogenic', act: ['supine', 'sedate'], view: 'front'}]]},
        {kind: 'ask', topic: 'Breathing support', act: 1, q: 'Ten minutes later he is still struggling on a face mask and his SpO₂ is 88%. What next?', answer: 0, show: [['Air and blood in his lungs', {sim: 'lungs', home: 'cardiogenic', vq: 1, view: 'front'}], ['Fluid in the air sacs', {sim: 'lungs', home: 'cardiogenic', walk: 1, pic: 1}]],
          after: [['With the pressure mask', {sim: 'lungs', home: 'cardiogenic', act: ['situp', 'niv'], view: 'front'}], ['How it helps', {sim: 'lungs', home: 'cardiogenic', walk: 6, pic: 1}], ['Air and blood now', {sim: 'lungs', home: 'cardiogenic', act: ['situp', 'niv'], vq: 1, view: 'front'}]], options: [
          ['A tight mask that pushes air in (CPAP or BiPAP)', 'Pressure from the mask holds the air sacs open, pushes fluid back and eases the work of breathing. It lowers the chance that he needs a breathing tube.'],
          ['A breathing tube and ventilator right away', 'That is for patients who are exhausted, confused or failing on the mask. Try the pressure mask first.', {sim: 'lungs', home: 'cardiogenic', act: 'intubate', view: 'front'}],
          ['Take the oxygen off so he does not rely on it', 'His oxygen level is low. Removing it would make things worse.'],
          ['Wait an hour for the diuretic to work', 'The diuretic takes time. He needs help with breathing now.']]},
        {kind: 'ask', topic: 'Not enough urine', act: 1, q: 'Two hours after the furosemide he has passed only 150 mL and is still wet. What do you do?', answer: 2, show: [['His kidneys', {sim: 'renal', home: 'cardiorenal', level: 'kidney', view: 'Cut face'}], ['Where each diuretic works', {sim: 'renal', home: 'cardiorenal', scene: 'nephron-drugs', step: 2}]],
          after: [['The loop of Henle', {sim: 'renal', home: 'cardiorenal', level: 'nephron', view: 'Loop of Henle'}], ['A second diuretic works further on', {sim: 'renal', home: 'cardiorenal', scene: 'nephron-drugs', step: 3}], ['After the fluid is off', {tx: 0, view: 'front'}]], options: [
          ['Stop the diuretic to protect his kidneys', 'His kidneys are congested, not dry. Taking the fluid off usually helps them.'],
          ['Give fluid so that the kidneys make more urine', 'Fluid adds to the overload that is causing the problem.'],
          ['Give a larger dose into the vein, and add a second diuretic if needed', 'When the first dose does too little, the dose is raised. If that is still not enough, a second diuretic that works on another part of the kidney tubule is added.'],
          ['Change to furosemide tablets', 'A swollen gut absorbs tablets poorly. The vein is more reliable while he is this wet.']]},
        {stage: 'Understand', kind: 'ask', topic: 'Drugs to avoid', q: 'His knee aches. Which painkiller should he not take?', answer: 0, show: [['His heart, cut across', {view: 'sax', flow: 1}], ['How the body reacts', {walk: 6}], ['His kidneys', {sim: 'renal', home: 'cardiorenal', level: 'lobule', view: 'Cortex and lobule'}]], options: [
          ['Ibuprofen or naproxen', 'Anti-inflammatory painkillers make the kidneys hold salt and water and can injure them. They are a common cause of heart failure getting worse.'],
          ['Acetaminophen', 'In usual doses it is the safer choice for his heart and kidneys.'],
          ['An ice pack and rest', 'No drug, no risk.'],
          ['A pain-relief gel on the knee, used sparingly', 'Little of a gel reaches the blood, so it is much safer than tablets.']]},
        {kind: 'ask', topic: 'Home drugs', q: 'He takes a beta blocker at home. What do you do with it tonight?', answer: 3, show: [['The base of his heart', {view: 'base'}], ['The body answers as if it were bleeding', {scene: 'hf-neuro', step: 2}]], options: [
          ['Stop it for good, because it weakens the pump', 'Over months a beta blocker makes the pump stronger and lowers the risk of death.'],
          ['Double the dose to slow his heart rate', 'The dose is not started or raised while he is still full of fluid.'],
          ['Swap it for diltiazem', 'Diltiazem and verapamil weaken the squeeze and are harmful when the pump is already weak.'],
          ['Keep it going unless he shows signs of shock', 'Heart failure drugs he already takes are continued in the hospital whenever possible. A beta blocker is cut down or held only for shock, such as confusion, cold limbs and a falling blood pressure.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Going home', q: 'By day five he has lost 12 pounds and breathes easily lying flat. What does he go home with?', answer: 1, show: [['His heart now', {tx: 0, view: 'left'}], ['How the ventricle changes shape', {scene: 'remodel', step: 3}], ['What to watch', {walk: 9}]], options: [
          ['Furosemide alone, and a visit in three months', 'A diuretic eases symptoms but does not help him live longer. The first weeks after discharge are when most people come back.'],
          ['All four drug classes, a daily weight and a visit within a week', 'Unless something rules one out, he should be on a drug from each of the four classes, started before he leaves. He weighs himself every morning, limits salt, and is seen within seven days.'],
          ['His old tablets, with extra salt to raise his pressure', 'Salt brought him in. It holds water and refills the lungs.'],
          ['Bed rest at home and as much fluid as he likes', 'Staying active helps. Free fluids and salt bring the swelling back.']]},
      ]},

    // ---------------------------------------------------------------- LUNGS 4: pulmonary embolism with right heart strain
    flight: {
      sim: '../lungs/?case=pe-submassive', home: 'pe-submassive', category: 'Lungs', module: 'Clot in the lung', name: 'Breathless after a long flight', slow: false,
      diagnosis: 'Pulmonary embolism with strain on the right side of the heart', again: [['Step by step, start to finish', '../lungs/?case=pe-submassive']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'Where the clot comes from', text: ['Most clots that reach the lungs form in the deep veins of the leg. Blood clots more easily when it sits still, when a vein is injured, or when the blood itself is stickier than usual.', 'A piece breaks off, rides up the great vein to the right side of the heart, and is pumped into the lung arteries, where it jams.'],
          clues: ['Sudden breathlessness', 'Sharp chest pain on breathing in', 'A fast heart rate', 'One swollen, tender calf', 'Recent surgery, a long journey, cancer, pregnancy or estrogen'],
          show: [['The lung arteries, healthy', {cond: 'normal', view: 'hilumR'}], ['A clot forms in a leg vein', {scene: 'pe-organ', step: 0}], ['It breaks loose and travels', {scene: 'pe-organ', step: 1}], ['The right side of the heart', {sim: 'heart', home: 'pe', cond: 'normal', view: 'right'}]]},
        {kind: 'lesson', title: 'Air without blood', text: ['Beyond the clot the lung still fills with air, but no blood arrives to pick up the oxygen. The rest of the lung has to carry all the flow.', 'The right ventricle is a thin-walled pump built for low pressure. A large clot makes it push against a blocked artery. It stretches, leaks troponin, and in the worst cases fails. Doctors grade a clot by how the patient and the right ventricle are coping, not by its size alone.'],
          table: {head: ['Category', 'The patient', 'Usual care'], rows: [['A', 'No symptoms, found by chance', 'Often treated at home'], ['B', 'Symptoms, low severity score', 'Often home early'], ['C', 'Higher score, strained right ventricle or raised troponin', 'Hospital and close watch'], ['D', 'Brief low pressure or poor blood flow to the organs', 'Reopening the artery is considered'], ['E', 'Shock or cardiac arrest', 'Reopen the artery now']]},
          show: [['Air and blood matching, healthy', {cond: 'normal', vq: 1, view: 'front'}], ['Air without blood', {scene: 'pe-organ', step: 2}], ['The right ventricle fails', {scene: 'pe-organ', step: 3}], ['A healthy right ventricle', {sim: 'heart', home: 'pe', cond: 'normal', view: 'sax', flow: 1}]]},
        {kind: 'ask', topic: 'The path', q: 'A clot leaves a leg vein. What does it pass through on the way to the lung?', answer: 1, show: [['The heart from the right', {sim: 'heart', home: 'pe', cond: 'normal', view: 'right'}], ['Four chambers', {sim: 'heart', home: 'pe', cond: 'normal', view: '4ch', flow: 1}], ['The lung arteries', {cond: 'normal', view: 'hilumL'}]], options: [
          ['The aorta and the left ventricle', 'Those carry red blood away from the lungs to the body.'],
          ['The great vein, right atrium and right ventricle', 'Leg veins drain into the inferior vena cava, then the right atrium and right ventricle, which pumps the clot into the pulmonary artery.'],
          ['The pulmonary veins and the left atrium', 'Those bring blood back from the lungs. A clot from the leg arrives before them.'],
          ['The liver and the portal vein', 'The portal vein drains the gut, not the legs.']]},
        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: {view: 'front', hide: 1, air: 1}, go: 'Go to the bedside',
          text: ['A 63-year-old high school teacher flew home from an 11-hour trip three days ago. This morning he became breathless climbing one flight of stairs and has a sharp pain in the right side of his chest when he breathes in.', 'He is sitting up, breathing fast, and speaks in full sentences.'],
          facts: [['Heart rate', '112'], ['Blood pressure', '132/84'], ['Breathing', '24 a minute'], ['SpO₂', '88% on room air']]},
        {stage: 'Examine', kind: 'look', title: 'Examine him', text: ['Check whatever you want, in any order.'], done: 'You examined', go: 'Continue', items: [
          {in: 'Look', n: 'Legs', key: 1, t: 'The left calf is swollen, warm and tender. It measures more than an inch larger than the right.', show: {view: 'below', hide: 1}},
          {in: 'Look', n: 'Neck veins', t: 'A little fuller than normal.', show: {sim: 'heart', home: 'pe', cond: 'normal', view: 'right'}},
          {in: 'Listen', n: 'Lungs', key: 1, t: 'Clear on both sides. Air is moving well everywhere, yet his oxygen is low.', show: {view: 'back', hide: 1, air: 1}},
          {in: 'Listen', n: 'Heart', t: 'Fast and regular. The second heart sound is loud over the pulmonary valve.', show: {sim: 'heart', home: 'pe', cond: 'normal', view: 'front', listen: 'pulm'}},
          {in: 'Tests', n: 'Chest X-ray', t: 'Nearly normal. A trace of fluid at the right base.', show: {walk: 4, pic: 1}},
          {in: 'Tests', n: 'ECG', t: 'A fast regular rhythm with signs of strain on the right side of the heart.', show: {sim: 'heart', home: 'pe', ecg: 1}},
          {in: 'Tests', n: 'Blood tests', t: 'Troponin is raised. Lactate and kidney function are normal.', show: {view: 'left', hide: 1}}]},
        {stage: 'Tests', kind: 'ask', topic: 'Choose the test', q: 'A swollen calf, a heart rate over 100, and no better explanation: a clot is likely. Which test now?', answer: 2, show: {view: 'top', hide: 1, air: 1},
          after: [['The clot in his lung arteries', {focus: 1}], ['The clot on the scan', {walk: 5, pic: 1}], ['What you find', {walk: 4}]], options: [
          ['A D-dimer blood test, and a scan only if it is high', 'A normal D-dimer rules a clot out only when the chance is low or moderate. When a clot is likely, the result would not change the plan.'],
          ['A repeat chest X-ray in six hours', 'An X-ray cannot show a clot in an artery.'],
          ['A CT scan of the lung arteries with contrast', 'When a clot is likely, go straight to the scan that shows the arteries. It also shows the size of the right ventricle.'],
          ['An exercise test on a treadmill', 'Exercise is unsafe until the cause of his low oxygen is known.']]},
        {stage: 'Diagnose', kind: 'ask', topic: 'How severe', q: 'The scan shows a clot in the right pulmonary artery and an enlarged right ventricle. Troponin is raised. Blood pressure is normal. Where does he belong?', answer: 3, show: {focus: 1},
          after: [['His lungs', {view: 'front'}], ['What went wrong', {walk: 1, pic: 1}], ['A right ventricle under strain', {sim: 'heart', home: 'pe', view: '4ch', flow: 1}], ['A healthy heart', {sim: 'heart', home: 'pe', cond: 'normal', view: '4ch', flow: 1}]], options: [
          ['Home today on tablets', 'Going home early is for patients with a low severity score and a right ventricle that is coping. His is strained.'],
          ['Not a clot after all, since the X-ray is normal', 'The X-ray is often normal in a lung clot. The CT scan has shown it.'],
          ['In shock, needing a clot-dissolving drug this minute', 'Shock means a blood pressure that stays low. His is 132/84.'],
          ['In the hospital on a monitor: his right heart is strained but coping', 'A higher severity score with both a strained right ventricle and a raised troponin puts him in category C. He needs a hospital bed, an anticoagulant and close watching for the first two to three days.']]},
        {stage: 'Treat', kind: 'ask', topic: 'Act first', act: 1, q: 'What do you start?', answer: 0, show: [['His lungs', {view: 'front'}], ['Air and blood', {vq: 1, view: 'front'}]],
          after: [['On treatment', {act: ['nc', 'lmwh'], focus: 1}], ['Oxygen', {walk: 6, pic: 1}], ['The anticoagulant', {walk: 7, pic: 1}], ['Before', {focus: 1}]], options: [
          ['Oxygen, and low-molecular-weight heparin under the skin', 'Oxygen for his low level, and an anticoagulant without delay. Low-molecular-weight heparin is now preferred over a standard heparin infusion for most patients.'],
          ['A clot-dissolving drug into the vein', 'While the blood pressure holds, clot-dissolving drugs cause more serious bleeding than they prevent harm. They are kept for patients who get worse.', {act: 'tpa', focus: 1}],
          ['Two liters of fluid, run in fast', 'An overfilled right ventricle bulges into the left and the output falls further. Fluid, if any, is given in small amounts.', {act: 'fluids', view: 'front'}],
          ['Aspirin, and a clinic visit next week', 'Aspirin is far too weak to treat a clot in the lung.']]},
        {kind: 'ask', topic: 'How it works', q: 'Heparin does not dissolve the clot. What does it do?', answer: 1, show: [['On treatment', {act: ['nc', 'lmwh'], view: 'back'}], ['Air without blood', {scene: 'pe-organ', step: 2}]], options: [
          ['It widens the lung arteries around the clot', 'Heparin has no effect on the width of the arteries.'],
          ['It stops the clot growing while the body dissolves it', 'An anticoagulant blocks new clot from forming. The body’s own clot-dissolving system then clears the blockage over days to weeks.'],
          ['It strengthens the squeeze of the right ventricle', 'It does not act on heart muscle.'],
          ['It thins the blood so that it carries more oxygen', 'It changes clotting, not how much oxygen blood carries.']]},
        {kind: 'ask', topic: 'Getting worse', act: 1, q: 'Four hours later he is gray and confused. His blood pressure is 82/50 and stays there. What now?', answer: 0, show: [['A clot this large', {cond: 'pe-massive', focus: 1}], ['The right ventricle fails', {scene: 'pe-organ', step: 3}]],
          after: [['The clot-dissolving drug', {cond: 'pe-massive', act: 'tpa', focus: 1}], ['The right heart recovers', {sim: 'heart', home: 'pe', tx: 0, view: '4ch', flow: 1}], ['Before', {sim: 'heart', home: 'pe', view: '4ch', flow: 1}]], options: [
          ['Call the clot team and reopen the artery', 'Low pressure that persists is shock, category E. The artery must be reopened, with a clot-dissolving drug into the vein or by removing the clot through a catheter or surgery. A team of specialists decides together, fast.'],
          ['Two more liters of fluid and watch', 'Fluid will not move a clot, and it overfills a failing right ventricle.', {cond: 'pe-massive', act: 'fluids', view: 'front'}],
          ['Repeat the CT scan in the morning', 'He may not live until the morning without treatment.'],
          ['Change the heparin to tablets', 'Changing the anticoagulant does nothing for a blocked artery.']]},
        {stage: 'Understand', kind: 'ask', topic: 'Explain', q: 'His chest sounds clear. Why is his oxygen low?', answer: 3, show: [['Air and blood in his lungs', {vq: 1, view: 'right'}], ['Oxygen and carbon dioxide', {walk: 2, pic: 1}], ['How the body reacts', {walk: 3, pic: 1}]], options: [
          ['His air sacs are full of fluid', 'Fluid in the air sacs gives crackles. His lungs are clear.'],
          ['His airways are narrowed by spasm', 'That would give wheeze and a long breath out.'],
          ['He is breathing too slowly to take in enough air', 'He is breathing 24 times a minute.'],
          ['Blood is forced through less lung, where air and blood no longer match', 'The blocked part gets air but no blood. All the blood is pushed through the remaining lung, too fast and to areas with too little air, so it leaves short of oxygen.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Going home', q: 'He recovers and is ready to go home. What about his anticoagulant?', answer: 2, show: [['His lungs on treatment', {act: ['nc', 'lmwh', 'doac'], view: 'left'}], ['What to watch', {walk: 8, pic: 1}]], options: [
          ['Stop it when the chest pain has gone', 'The clot takes weeks to clear. Stopping early invites another one.'],
          ['Warfarin with weekly blood tests, as the first choice', 'Warfarin works, but the newer tablets cause less serious bleeding and need no routine blood tests.'],
          ['A direct-acting tablet for at least three months, then a review', 'A direct oral anticoagulant such as apixaban or rivaroxaban is preferred. Everyone is treated for at least three months. Whether to go on depends on what caused the clot and on the bleeding risk.'],
          ['Aspirin for life in place of an anticoagulant', 'Aspirin does not protect enough after a clot in the lung.']]},
      ]},

    // ---------------------------------------------------------------- KIDNEYS 4: a blocked bladder outlet injuring both kidneys
    blocked: {
      sim: '../renal/?case=bph', home: 'bph', category: 'Kidneys', module: 'Blocked bladder', name: 'No urine since last night',
      diagnosis: 'Urinary retention from an enlarged prostate, with kidney injury from back pressure', again: [['Step by step, start to finish', '../renal/?case=bph']],
      steps: [
        {stage: 'Learn', kind: 'lesson', title: 'The way out', text: ['Urine made in the kidneys runs down the two ureters into the bladder. The bladder is a muscle bag that stores it at low pressure, then squeezes it out through the urethra.', 'In men the urethra passes straight through the prostate. The prostate grows with age and can squeeze the urethra like a hand around a hose.'],
          clues: ['A weak stream that stops and starts', 'Getting up at night to pass urine', 'A feeling of not emptying', 'Then, suddenly, no urine and severe pain low in the belly'],
          show: [['Bladder and prostate, healthy', {level: 'bladder', view: 'Side', hide: 1}], ['Kidneys to bladder', {level: 'body', view: 'Front', hide: 1}], ['Inside the bladder', {level: 'bladder', view: 'Inside (trigone)', hide: 1}], ['What goes wrong', {walk: 1, pic: 1}]]},
        {kind: 'lesson', title: 'Pressure travels backward', text: ['When the outlet is blocked the bladder overfills. Pressure then rises up both ureters and the kidneys swell with urine they cannot get rid of.', 'Filtering needs the pressure in the blood to be higher than the pressure in the tubule. When the tubule is full and tight, filtering stops and waste builds up in the blood. If the block is relieved within days, most of the function returns.'],
          table: {head: ['Kidney injury from', 'Example', 'Quick clue'], rows: [['Too little blood flow', 'Vomiting, bleeding', 'Dry patient, concentrated urine'], ['Damage inside the kidney', 'Toxic drugs, long shock', 'Muddy brown casts in the urine'], ['A block after the kidney', 'Prostate, stones, tumors', 'A full bladder or swollen kidneys on a scan']]},
          show: [['A swollen kidney, cut open', {level: 'kidney', view: 'Cut face'}], ['Where filtering happens', {level: 'nephron', view: 'Glomerulus'}], ['Where it shows up', {walk: 2, pic: 1}], ['A healthy kidney', {level: 'kidney', view: 'Cut face', hide: 1}]]},
        {kind: 'ask', topic: 'Anatomy', q: 'Which structure does the prostate wrap around?', answer: 3, show: [['The outlet, healthy', {level: 'bladder', view: 'Outlet and prostate', hide: 1}], ['From the side', {level: 'bladder', view: 'Side', hide: 1}]], options: [
          ['The ureter, where it enters the bladder', 'The ureters enter at the back of the bladder, above the prostate.'],
          ['The renal artery, at the kidney', 'The prostate lies in the pelvis, far below the kidneys.'],
          ['The rectum, behind the bladder', 'The rectum lies behind the prostate, which is why a finger in the rectum can feel it.'],
          ['The urethra, just below the bladder', 'The first inch of the urethra runs through the middle of the prostate. Growth of the gland narrows it.']]},
        {stage: 'Patient', kind: 'read', title: 'Meet the patient', show: {level: 'body', view: 'Front', hide: 1}, go: 'Go to the bedside',
          text: ['A 78-year-old retired accountant has passed no urine for 14 hours and has severe pain low in his belly. For a year his stream has been weak and he gets up three times a night.', 'He took diphenhydramine for sleep on the last two nights. He cannot sit still.'],
          facts: [['Heart rate', '98'], ['Blood pressure', '164/92'], ['Temperature', '98.4 °F'], ['Last passed urine', '14 hours ago']]},
        {stage: 'Examine', kind: 'look', title: 'Examine him', text: ['Check whatever you want, in any order.'], done: 'You examined', go: 'Continue', items: [
          {in: 'Feel', n: 'Lower belly', key: 1, t: 'A smooth, tender swelling rises from the pelvis to the navel. It sounds dull when tapped, and pressing on it makes him want to pass urine.', show: {level: 'body', view: 'Pelvis'}},
          {in: 'Feel', n: 'Flanks', t: 'A dull ache on both sides when the back is tapped over the kidneys.', show: {level: 'body', view: 'Back'}},
          {in: 'Feel', n: 'Prostate', t: 'Examined with a gloved finger: large, smooth and rubbery, with no hard lumps and no tenderness.', show: {level: 'bladder', view: 'Outlet and prostate'}},
          {in: 'Ask', n: 'Medicines', key: 1, t: 'Diphenhydramine weakens the squeeze of the bladder muscle. In a man with a large prostate, that can be enough to stop the flow completely.', show: {level: 'bladder', view: 'Inside (trigone)'}},
          {in: 'Tests', n: 'Blood tests', key: 1, t: 'Creatinine 2.8 mg/dL (it was 1.0 three months ago). Potassium 5.6 mEq/L. Bicarbonate 20 mEq/L.', show: {level: 'kidney', view: 'Hilum', labs: 1}},
          {in: 'Tests', n: 'Temperature and white cells', t: 'Both normal. There is no sign of infection.', show: {level: 'body', view: 'Right flank'}}]},
        {stage: 'Tests', kind: 'ask', topic: 'First test', q: 'Which test comes first?', answer: 0, show: {level: 'body', view: 'From behind (surgeon)', hide: 1},
          after: [['His bladder', {level: 'bladder', view: 'Side'}], ['The bladder scan', {walk: 5, pic: 1}], ['What you find', {walk: 3, pic: 1}], ['Tests that confirm it', {walk: 4, pic: 1}]], options: [
          ['A bladder scan at the bedside', 'A handheld ultrasound measures the urine in the bladder in seconds, with no needle and no radiation. His shows 1.4 liters. An ultrasound of the kidneys then shows both swollen.'],
          ['A CT scan with contrast dye', 'It takes longer, and contrast dye is best avoided when the creatinine is already 2.8.'],
          ['A urine culture, with results in two days', 'He cannot pass urine, and waiting two days would cost him his kidneys.'],
          ['A kidney biopsy', 'A biopsy looks for disease inside the kidney. His problem is below it.']]},
        {stage: 'Diagnose', kind: 'ask', topic: 'Recognize', q: 'The scan shows 1.4 liters in the bladder. Why are his kidneys failing?', answer: 2, show: {level: 'body', view: 'Kidneys'},
          after: [['His kidneys, cut open', {level: 'kidney', view: 'Cut face'}], ['What goes wrong', {walk: 1, pic: 1}], ['His bladder and prostate', {level: 'bladder', view: 'Outlet and prostate'}], ['A healthy kidney', {level: 'kidney', view: 'Cut face', hide: 1}]], options: [
          ['He is dehydrated from not drinking', 'A dry patient has a small bladder. His holds 1.4 liters.'],
          ['Diphenhydramine has poisoned the kidney tubules', 'The drug acts on the bladder muscle. It does not damage the kidney itself.'],
          ['Back pressure from the blocked bladder has stopped the filtering', 'Urine cannot leave, so pressure rises through the ureters into both kidneys and filtering stops. This is kidney injury from a block below the kidney.'],
          ['An infection has spread up to both kidneys', 'He has no fever and a normal white cell count.']]},
        {stage: 'Treat', kind: 'ask', topic: 'Act first', act: 1, q: 'What do you do now?', answer: 1, show: [['Inside his bladder', {level: 'bladder', view: 'Inside (trigone)'}], ['His kidneys', {level: 'body', view: 'Kidneys'}]],
          after: {proc: 'foley', n: 7, then: [['After the catheter', {act: ['bscan', 'foley'], level: 'bladder', view: 'Side'}], ['Before', {level: 'bladder', view: 'Side'}], ['How it helps', {walk: 6, pic: 1}]]}, options: [
          ['Furosemide into the vein to get the urine flowing', 'A diuretic makes more urine. It cannot open a blocked outlet, and the bladder only fills further.', {act: 'furo', level: 'bladder', view: 'Side'}],
          ['Pass a catheter through the urethra and drain the bladder', 'Draining the bladder takes the pressure off both kidneys at once and stops the pain. It is done with sterile technique, plenty of numbing gel, and no force.'],
          ['A liter of fluid into the vein for the kidneys', 'His kidneys are not short of fluid. More fluid means more urine with nowhere to go.', {act: 'lr', level: 'bladder', view: 'Side'}],
          ['Start tamsulosin and send him home to wait', 'Tamsulosin takes days to help. His bladder and kidneys need relief now.']]},
        {kind: 'ask', topic: 'A difficult catheter', q: 'The catheter stops at the prostate and will not pass. What do you do?', answer: 2, show: [['The outlet and prostate', {act: 'bscan', level: 'bladder', view: 'Outlet and prostate'}], ['A curved tip rides over the prostate', {cut: 'coude', step: 4}]], options: [
          ['Push harder until it goes through', 'Force tears the urethra and makes a false passage that bleeds and scars.'],
          ['Inflate the balloon where it is', 'A balloon inflated inside the urethra can rupture it.'],
          ['Stop, then try a curved-tip catheter or call urology', 'Never force a catheter. A curved (coudé) tip often rides up over a large prostate. If that fails, a urologist can place one, or a tube can go into the bladder through the skin above the pubic bone.'],
          ['Give up and treat with a diuretic', 'The block still has to be relieved. A diuretic adds urine to a bladder that cannot empty.']]},
        {kind: 'ask', topic: 'Draining', q: 'Urine pours out. Should you clamp the catheter every 500 mL to drain the bladder slowly?', answer: 3, show: [['The bladder emptying', {act: ['bscan', 'foley'], level: 'bladder', view: 'Inside (trigone)'}], ['How it helps', {walk: 6, pic: 1}]], options: [
          ['Yes, fast emptying makes the blood pressure collapse', 'A fall in blood pressure is uncommon, and slow drainage has not been shown to prevent it.'],
          ['Yes, to stop the bladder wall from bleeding', 'Some blood in the urine is common after a very full bladder is drained, whether it is done fast or slowly.'],
          ['No, take the catheter out once 500 mL has drained', 'Removing it now would let the bladder refill and block again.'],
          ['No, let it drain fully and record the amount', 'Clamping has not been shown to prevent bleeding or low blood pressure. Complete drainage relieves the kidneys sooner. Write down the volume.']]},
        {stage: 'Understand', kind: 'ask', topic: 'After the block', q: 'Over the next four hours he passes 250 mL of urine an hour. What is happening, and what do you do?', answer: 0, show: [['His kidneys, pressure off', {act: ['bscan', 'foley'], mins: 120, level: 'kidney', view: 'Cut face', labs: 1}], ['The collecting duct', {level: 'nephron', view: 'Collecting duct'}], ['What to watch afterward', {walk: 9, pic: 1}]], options: [
          ['The kidneys are shedding stored salt and water: watch him closely', 'After a block is relieved the kidneys pour out the salt, water and waste they were holding. More than 200 mL an hour for two hours needs a close watch on urine output, blood pressure, weight, sodium and potassium. Fluid is replaced only in part, and only if it goes on.'],
          ['The catheter is damaging the bladder: take it out', 'Large volumes of clear urine come from the kidneys, not from the bladder wall.'],
          ['He has developed diabetes: start insulin', 'A glucose check is reasonable, but the timing right after relief of a block points to the kidneys.'],
          ['Replace every milliliter he passes with saline', 'Matching the output in full keeps the diuresis going. If fluid is needed, about half is replaced.']]},
        {stage: 'Follow up', kind: 'ask', topic: 'Going home', q: 'Two days later his creatinine is 1.4 and falling. What is the plan?', answer: 1, show: [['On treatment', {act: ['bscan', 'foley', 'bmp', 'tamsulosin'], level: 'body', view: 'Pelvis'}], ['How tamsulosin helps', {walk: 8, pic: 1}], ['His prostate', {level: 'bladder', view: 'Outlet and prostate'}]], options: [
          ['Take the catheter out today and restart diphenhydramine for sleep', 'The drug that tipped him into retention must be stopped for good.'],
          ['Tamsulosin, a trial without the catheter after a few days, and no diphenhydramine', 'An alpha blocker relaxes the muscle at the bladder outlet. Given for at least three days before the catheter comes out, it makes success more likely. He sees a urologist, and avoids medicines that weaken the bladder.'],
          ['Keep the catheter in for good', 'Every catheter day adds infection risk. Most men can pass urine again once the prostate is treated.'],
          ['No follow-up is needed once the urine flows', 'The prostate is still large. Without treatment, another episode is likely.']]},
      ]},
  };
})();
