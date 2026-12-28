// The cases that schools play with questions built in. case.js plays them.
// `state` is what happens to the patient: {tx:n} gives the simulator's own treatment n, {vit, hr} changes the monitor only.
// `answer` counts from 0. Every option says what happens and why, so a wrong pick teaches too.
window.SCHOOL_CASES = {
  tamponade: {
    sim: '../heart/?case=tamponade', category: 'Heart', module: 'Shock', name: 'Breathless and faint',   // the name must not give the diagnosis away
    diagnosis: 'Cardiac tamponade',
    steps: [
      {kind: 'read', title: 'Meet the patient', view: 'front', go: 'Go to the bedside',
        text: ['A 52-year-old accountant has had a week of worsening breathlessness and can no longer lie flat. She felt faint getting out of the car today. She has no chest pain.',
          'She has metastatic HER2-positive breast cancer treated with trastuzumab, a left mastectomy, and an underactive thyroid treated with levothyroxine.'],
        facts: [['Heart rate', '124'], ['Blood pressure', '82/66'], ['Breaths per minute', '26'], ['SpO₂', '94%']]},
      {kind: 'look', title: 'Examine her', text: ['Choose what to check. Open at least three before you decide.'], need: 3, go: 'I have seen enough',
        items: [['Neck veins', 'Distended up to the angle of the jaw while she sits upright.'],
          ['Heart sounds', 'Quiet and hard to hear. No murmur.'],
          ['Lungs', 'Clear on both sides, with equal breath sounds.'],
          ['Blood pressure as she breathes', 'The systolic pressure falls by 22 mmHg each time she breathes in.'],
          ['Hands and feet', 'Cool, with slow capillary refill. No leg swelling.']]},
      {kind: 'ask', topic: 'Recognize', q: 'What best explains this picture?', answer: 2, options: [
        ['Fluid overload from a weak left ventricle', 'Trastuzumab can weaken the heart, so this is worth considering. But backed-up fluid from the left ventricle usually causes crackles, and her lungs are clear.'],
        ['Septic shock from an infected line', 'Early septic shock usually gives warm skin and low neck veins. Hers are high.'],
        ['Something is stopping the heart from filling', 'Low pressure, high neck veins and quiet heart sounds are Beck’s triad. With clear lungs, blood is waiting outside a heart that cannot fill.'],
        ['Blood loss into the abdomen', 'Blood loss empties the neck veins. Hers are full to the jaw.']]},
      {kind: 'look', title: 'Order tests', text: ['Choose your tests. The ultrasound of the heart is needed before you go on.'], need: 1, must: 2, go: 'Use these results',
        items: [['12-lead ECG', 'Sinus tachycardia with small QRS complexes that change height from beat to beat.'],
          ['Chest X-ray', 'A large, rounded heart shadow. The lungs are clear.'],
          ['Ultrasound of the heart', 'A large dark space surrounds the heart. The right atrium and right ventricle fold inward while they should be filling, and the inferior vena cava is wide.',
            {src: '../heart/img/tamponade.jpg', alt: 'Ultrasound of the heart with a dark band, marked PE, in front of and behind it', by: 'Example from another patient. Picture: Kalumet, Wikimedia Commons, CC BY-SA 3.0', href: 'https://commons.wikimedia.org/wiki/File:Pericardial_effusion.jpg'}],
          ['Blood tests', 'Troponin normal. Lactate 2.9 mmol/L. Creatinine 1.4 mg/dL.']]},
      {kind: 'ask', topic: 'Diagnose', q: 'Put the ultrasound together with her exam. What is the diagnosis?', answer: 0, options: [
        ['Fluid in the sac around the heart is squeezing it', 'This is cardiac tamponade. The thin-walled right side folds inward first because its pressure is lowest.'],
        ['A clot in the lung artery is straining the heart', 'A large clot stretches the right ventricle. Hers is being pressed inward.'],
        ['The left ventricle has become too weak to pump', 'The problem here is filling. The dark space outside the heart is what limits it.'],
        ['Fluid around the left lung is pressing on the heart', 'Fluid around the lung lies outside the heart’s sac. Here the dark space wraps the heart itself.']]},
      {kind: 'ask', topic: 'Treat', q: 'Her pressure is still low. What do you do first?', answer: 3, act: true, options: [
        ['Give IV furosemide for the full neck veins', 'Her pressure drops. She depends on high venous pressure to push blood into the squeezed heart, and a diuretic takes that away.', {hr: 138, vit: {hr: 138, sbp: 62, dbp: 50, cvp: 14, co: 2.1}}],
        ['Give a liter of IV fluid and see how she does', 'Her pressure rises a little and will not hold. Fluid can buy minutes when she is low on volume, but the squeeze is still there.', {hr: 122, vit: {hr: 122, sbp: 88, dbp: 70, cvp: 23, co: 3.2}}],
        ['Intubate her and start positive pressure breaths', 'Her pressure drops. Positive pressure in the chest cuts the blood returning to a heart that already cannot fill. Avoid it if you can until the fluid is drained.', {hr: 136, vit: {hr: 136, sbp: 58, dbp: 46, cvp: 24, co: 1.9}}],
        ['Drain the fluid with a needle guided by ultrasound', 'Her pressure comes up as the fluid comes out. Removing even 50 to 100 mL can help sharply, because the first few milliliters relieve the most pressure.', {tx: 0}]]},
      {kind: 'ask', topic: 'Explain', q: 'Before drainage, why did her pressure fall each time she breathed in?', answer: 1, options: [
        ['Breathing in slowed her heart rate', 'Heart rate normally rises a little on breathing in. It does not explain a 22 mmHg fall.'],
        ['The right side filled and crowded the left side', 'Breathing in pulls more blood into the right ventricle. The tight sac will not let it expand outward, so the septum bulges left and the left ventricle fills less.'],
        ['Her blood vessels opened wide with each breath', 'Vessel tone does not change that fast. The change is in how much the left ventricle fills.'],
        ['The low oxygen level weakened the left ventricle', 'Her oxygen level is 94% and does not swing with each breath like this.']]},
      {kind: 'ask', topic: 'Watch', q: 'Two hours later the drain stops. Her pressure falls and her neck veins fill again. What now?', answer: 2,
        before: {tx: -1}, options: [
        ['Take the drain out, since it has finished its work', 'A drain that stops while she gets worse has probably blocked. Removing it loses your way in.'],
        ['Start norepinephrine and look again in the morning', 'A vasopressor can support her for minutes. It does not treat fluid that has built up again.'],
        ['Check the drain for a block and repeat the ultrasound', 'Fluid has probably built up again behind a blocked drain. Check the tubing, look with ultrasound, and call the team that can drain it again.'],
        ['Give IV furosemide to bring the neck veins down', 'She needs that venous pressure to fill her heart. Lowering it can cause collapse.']],
        after: {tx: 0}},
    ],
  },
};
