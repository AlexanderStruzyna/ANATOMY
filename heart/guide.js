// 🧭 Start here: a short guided tour of each simulator (2026-12-20).
// Copied into each simulator folder that loads it (brain loads ../guide.js). Steps point at real controls with a glowing ring,
// can open the tab they describe, and the card is movable (header) and resizable (corner).
(() => {
  const here = (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || '';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const vis = e => e && e.offsetParent !== null && e.getBoundingClientRect().width > 0;
  const tab = p => () => document.querySelector(`.tab[data-p="${p}"]`);
  const sel = s => () => [...document.querySelectorAll(s)].find(vis) || document.querySelector(s);
  const txt = (s, re) => () => [...document.querySelectorAll(s)].find(e => vis(e) && re.test(e.textContent));
  const click = f => () => { const e = f(); if (e) e.click(); };
  const btab = t => () => document.querySelector(`.tabs button[data-t="${t}"]`);
  // open the tab whose pane holds the study dock (🔬 Anatomy and physiology, 📝 Exam review, ▶ What's happening)
  const openCases = () => {
    const d = document.querySelector('.sdock, .studyrow'); if (d && vis(d)) return;
    const p = (d && d.closest('.pane')) || document.querySelector('#p-cases'); if (!p) return;
    const id = p.id, short = id.replace(/^p-/, '');
    const t = document.querySelector(`.tab[data-p="${short}"], .tab[data-p="${id}"], .tabs button[data-t="${short}"]`); if (t) t.click();
  };

  // Shared body-simulator steps; each simulator adds its own intro, tabs and a worked route through a case.
  const body = (o) => [
    {t: 'What this simulator is for', d: o.intro + '<br><br>This tour takes about a minute. Use <b>Next</b>, or tap <b>Show me</b> to open each part as we go. You can reopen it any time from <b>🧭 Start here</b>.'},
    {el: sel('canvas'), t: 'The 3D model', d: '<b>Drag</b> to turn it, <b>pinch or scroll</b> to zoom, two-finger drag to move. <b>Tap any part</b> for an info card; the card has <b>Best view</b> (turns the model to the clearest angle) and <b>On its own</b> (hides everything else). <b>Double-tap</b> empty space to take the skin off or put it back.'},
    o.views || {el: sel('.vfmore'), t: 'Views', d: 'The pinned buttons jump to the most useful views. <b>More views</b> lists every view: cut-throughs, close-ups and regional views. Tap ☆ to pin your favorites.'},
    ...(o.afterViews || []),
    {el: tab('exp'), go: click(tab('exp')), t: 'Explore', d: o.explore || 'Turn layers on and off and search any structure by name, abbreviation or everyday word. Picking a result lights it up on the model.'},
    {el: tab('cases'), go: click(tab('cases')), t: 'Cases', d: 'Pick a patient. The problem lights up on the model, the vitals change, and the case card walks you through the story, the findings and what to do next. Search cases by name, sign or drug.' + (o.cases ? ' ' + o.cases : '')},
    {pre: openCases, el: sel('.sdock button.cv, .studyrow button.cv'), go: () => window.CellView && window.CellView.open(), t: '▶ What\'s happening', d: 'Animated close-ups of what is going on at the <b>cell</b>, <b>tissue</b> and <b>organ</b> level, step by step. The list puts the close-ups that match your current case or selected part at the top (★). Most have a green treatment switch so you can watch the body respond.'},
    {pre: openCases, el: txt('.sdock button, .studyrow button', /anatomy and physiology/i), t: 'Anatomy and physiology, and Exam review', d: '<b>🔬 Anatomy and physiology</b>: every part of each organ with what it does, why it matters and normal numbers. <b>📝 Exam review</b>: exam-style questions with explanations, scored by topic.'},
    ...(o.extra || []),
    {t: 'A good way to work through a case', d: '<ol style="margin:4px 0 0 18px;padding:0"><li>Open <b>Cases</b> and pick one.</li><li>Read the story and look at what lights up on the model.</li><li>Open <b>▶ What\'s happening</b> to see the problem at the cell and organ level.</li><li>' + (o.treatStep || 'Choose a treatment and watch the vitals and the model respond.') + '</li><li>Finish with <b>' + (o.qs || '📝 Exam review') + '</b> questions on the same topic.</li></ol>'}
  ];

  const TOURS = {
    heart: body({intro: 'A real 3D heart that beats in time with a live bedside monitor (ECG, pressures, heart sounds), with ICU cardiac patients, rhythms, devices and drugs you can give.',
      views: {el: sel('#pmview'), t: 'Views and what to show', d: '<b>📷 Views</b> jumps to the front, valves, coronaries, conduction system and cut-open chambers. Beside it: <b>Beating</b> and speed, <b>See-through</b>, <b>Labels</b>, <b>Blood flow</b>, the <b>ECG</b> menu and <b>☰ More</b> (cutaways, surgery, lines and drains).'},
      afterViews: [{el: sel('#lead'), t: 'The bedside monitor', d: 'Live ECG, arterial pressure, SpO2 and more for the patient on screen. Pick a lead, open the <b>12-lead</b>, show waves or numbers only, and make it <b>Bigger</b> or <b>Hide</b> it. <b>🩺</b> lets you listen to the heart and <b>⚡</b> opens the defibrillator.'}],
      explore: 'Search any part of the heart (valves, chambers, coronary arteries, nodes) and turn layers on and off. Tapping a result lights it up on the model.',
      cases: 'Each case has <b>🎬 Step by step</b>, a walkthrough that animates on the model, plus PV loops, echo views, A-line and PA tracings and a cath lab angiogram for that patient.',
      extra: [{el: tab('rhy'), go: click(tab('rhy')), t: 'Rhythms', d: 'Every common rhythm on the monitor and on the heart, from sinus to VF, heart blocks and pacing, with what to look for and what to do.'},
        {el: tab('ekg'), go: click(tab('ekg')), t: '📈 EKG', d: 'A live rhythm strip under the beating heart, with 65 rhythms. Tap any beat to replay it slowly on the heart, see where it starts or where it is blocked, then practice: <b>Read it</b> walks through rate, rhythm, P waves, PR and QRS, and <b>Name it</b> scores you.'},
        {el: tab('dev'), go: click(tab('dev')), t: 'Devices', d: 'Pacemakers, ICDs, IABP, Impella, ECMO, LVADs and lines, shown in place with how each one goes in and what it does.'},
        {el: tab('chal'), go: click(tab('chal')), t: '🎯 Treat', d: 'Manage a patient yourself at Easy, Medium or Extreme level: choose drugs, shocks and procedures and watch the monitor answer.'},
        {el: tab('meds'), go: click(tab('meds')), t: 'Meds', d: 'Cardiac drugs and drips with doses, what they do to the heart and the numbers, and titratable infusions you can run on the patient.'}]}),
    lungs: body({intro: 'Real 3D lungs, airways and pulmonary vessels that breathe, a live monitor and a working ventilator, with ICU lung patients you can ventilate and treat.',
      afterViews: [{el: sel('#l-vc'), go: click(sel('#l-vc')), t: 'The ventilator', d: 'A working ventilator: modes, settings, pressure, flow and volume waveforms and loops, plateau and auto-PEEP holds, and alarms. Blood gases answer every change you make.'}],
      explore: 'Search any lobe, segment, airway or vessel, turn layers on and off, and try CT-style slices. Picking a result lights it up on the model.',
      cases: 'Each case has <b>🎬 Step by step</b>, a walkthrough that animates on the model, and <b>🩸 Draw an ABG</b>.',
      extra: [{el: tab('vent'), go: click(tab('vent')), t: 'Ventilator tab', d: 'Set up and troubleshoot the ventilator: lung protection for ARDS, obstructive lungs, the DOPE checklist, proning and weaning trials.'},
        {el: tab('chal'), go: click(tab('chal')), t: '🎯 Treat', d: 'Manage a patient at Easy, Medium or Extreme level: oxygen, airway, ventilator, drugs and drains, with the monitor and gases responding.'},
        {el: tab('meds'), go: click(tab('meds')), t: 'Meds', d: 'Breathing, sedation and paralysis drugs and drips, with onset and offset you can watch on the patient.'}]}),
    vascular: body({intro: 'Every named artery and vein head to toe on a real 3D body, with a pulse wave you can watch, blood flowing through each vessel, lines and devices, and vascular emergencies.',
      afterViews: [{el: sel('#regSel'), t: 'Close-ups', d: 'Jump to a region (circle of Willis, carotid, arch, gut, kidneys, groin, knee and more) to see its vessels up close. The small body map lets you travel up and down the body.'}],
      explore: 'Search any vessel by name, abbreviation or everyday word, see what it supplies and why it matters, and turn layers (skin, bone, organs, arteries, veins) on and off.',
      cases: 'Each case has a <b>🎬 Step by step</b> player that shows what happens over time on the model.',
      extra: [{el: tab('pulse'), go: click(tab('pulse')), t: 'Pulses', d: 'Feel each pulse, listen with a Doppler, and work out an ABI or an Allen test, with the anatomy around each pulse point.'},
        {el: tab('lines'), go: click(tab('lines')), t: 'Lines', d: 'Central lines, arterial lines, ECMO cannulas, IABP, IVC filters and grafts, placed in the right vessel with how they go in and what can go wrong.'},
        {el: tab('chal'), go: click(tab('chal')), t: '🎯 Treat', d: 'Manage a case at Easy, Medium or Extreme level and watch the pulses, pressures and limb respond.'},
        {el: tab('quiz'), go: click(tab('quiz')), t: 'Questions', d: 'Exam-style vascular questions with an explanation for each answer.'}], qs: 'Questions'}),
    'nervous-system': body({intro: 'Every spinal root, plexus, peripheral and cranial nerve traced on a real 3D body with the spinal cord inside the spine, with a bedside neuro exam you can do yourself.',
      explore: 'Search any nerve, root, dermatome or muscle; turn on dermatome, cutaneous nerve and myotome maps; open the cord cross-section and plexus map. Picking a result lights it up on the model.',
      cases: 'The lesion appears on the body and the skin and muscles show the deficit.',
      extra: [{el: tab('exam'), go: click(tab('exam')), t: '🔨 Bedside exam', d: 'Test the patient yourself with pin, cotton, a tuning fork and a reflex hammer, grade power, and work out the ASIA score and the level of the lesion.'},
        {el: tab('chal'), go: click(tab('chal')), t: '🎯 Treat', d: 'Choose the next tests and treatments for the patient and see what each one does.'},
        {el: tab('quiz'), go: click(tab('quiz')), t: 'Questions', d: 'Exam-style questions on roots, nerves, cord syndromes and cranial nerves, with explanations.'}],
      treatStep: 'Do the <b>🔨 Bedside exam</b> to find the level, then choose a treatment.', qs: 'Questions'}),
    musculoskeletal: [
      {t: 'What this simulator is for', d: 'The whole skeleton with its muscles, tendons and ligaments in 3D, with fractures, dislocations, tears, spine and pelvis injuries and the conditions around them, and how each is treated.<br><br>This tour takes about a minute. Use <b>Next</b>, or tap <b>Show me</b> to open each part. You can reopen it any time from <b>🧭 Start here</b>.'},
      {el: sel('canvas'), t: 'The 3D model', d: '<b>Drag</b> to turn it, <b>pinch or scroll</b> to zoom, two-finger drag to move (or turn on <b>Move</b>). <b>Tap any bone, muscle or ligament</b> for an info card with a best view. Double-tap a spot to zoom there.'},
      {el: sel('#viewbar'), t: 'Views', d: 'Front, back and side views, layer buttons and region close-ups (shoulder, hand, hip, knee, ankle, spine and more) with labels you can turn on and off.'},
      {el: tab('pA'), go: click(tab('pA')), t: 'Explore', d: 'Every bone, joint, muscle, tendon and ligament, searchable by name or everyday word. Picking one lights it up on the model.'},
      {el: tab('pS'), go: click(tab('pS')), t: 'Cases', d: 'Search injuries and diseases by name, sign or body part (\"ACL\", \"boxer\'s fracture\", \"foot drop\"), or filter by region, type and urgency. Picking one shows the injury on the model.'},
      {el: tab('pD'), go: click(tab('pD')), t: 'Clinical', d: 'The case you picked: the story, exam findings, imaging with real published images, complications to watch for and the treatment, with the injury progressing on the model.'},
      {pre: openCases, el: sel('.sdock button.cv, .studyrow button.cv'), go: () => window.CellView && window.CellView.open(), t: '▶ What\'s happening', d: 'Animated close-ups of bone healing, cartilage, muscle injury and more at the cell and tissue level. The one that matches your case is at the top.'},
      {pre: openCases, el: txt('.sdock button, .studyrow button', /anatomy and physiology/i), t: 'Anatomy and physiology, and Exam review', d: '<b>🔬 Anatomy and physiology</b>: every part with what it does and why it matters. <b>📝 Exam review</b>: exam-style questions with explanations, scored by topic.'},
      {el: tab('pB'), go: click(tab('pB')), t: 'Build', d: 'Make your own injury: pick the structure, the type and the severity, and see it on the model.'},
      {el: tab('pQ'), go: click(tab('pQ')), t: 'Questions', d: 'Quick questions on the injuries and anatomy in this simulator, with explanations.'},
      {t: 'A good way to work through a case', d: '<ol style="margin:4px 0 0 18px;padding:0"><li>Open <b>Cases</b> and pick one.</li><li>Read <b>Clinical</b> and look at what lights up on the model.</li><li>Open the region close-up and <b>▶ What\'s happening</b>.</li><li>Check the treatment and what to watch for.</li><li>Finish with <b>Questions</b> on the same topic.</li></ol>'}],
    'brain-sim': [
      {t: 'What this simulator is for', d: 'A 3D brain with its arteries, veins, ventricles and deep structures, and patients with stroke, bleeds, venous thrombosis, trauma and herniation, infection, MS and dementia. Each case changes the brain, the vitals and the exam.<br><br>This tour takes about a minute. Use <b>Next</b>, or tap <b>Show me</b> to open each part. You can reopen it any time from <b>🧭 Start here</b>.'},
      {el: sel('canvas'), t: 'The 3D brain', d: '<b>Drag</b> to turn it, <b>pinch or scroll</b> to zoom. <b>Tap any part</b> for an info card with a best view.'},
      {el: sel('#wholeBtn'), t: 'Views', d: '<b>Whole brain</b>, front and side views, <b>See-through</b> and <b>Slice</b> (CT- and MRI-style slices you can move through). <b>🔎 Symptoms</b> turns symptoms into a likely place, artery and side.'},
      {el: sel('#gsq'), t: 'Search everything', d: 'Type a structure, artery, case or symptom (\"Broca\", \"PICA\", \"neglect\"). Typos and abbreviations are fine.'},
      {el: btab('explore'), go: click(btab('explore')), t: 'Explore', d: 'Every structure by layer: lobes, gyri, deep nuclei, ventricles, arteries and veins, plus brain devices such as an EVD. Picking one lights it up.'},
      {el: btab('scen'), go: click(btab('scen')), t: 'Cases', d: 'Patients grouped by problem: ischemic stroke by artery, hemorrhages by location, venous thrombosis, trauma and herniation, infection and more. Picking one shows the lesion on the brain.'},
      {el: btab('clin'), go: click(btab('clin')), t: 'Clinical', d: 'The patient you picked: vitals, NIHSS and exam, imaging numbers, treatments with a clear before and after, <b>📚 Go deeper</b> and <b>🩺 At the bedside</b>, and a quiz on the case.'},
      {pre: openCases, el: sel('.sdock button.cv, .studyrow button.cv'), go: () => window.CellView && window.CellView.open(), t: '▶ What\'s happening', d: 'Animated close-ups of what is going on at the cell and tissue level (the ischemic penumbra, edema, vasospasm and more), many with a treatment switch.'},
      {pre: openCases, el: txt('.sdock button, .studyrow button', /anatomy and physiology/i), t: 'Anatomy and physiology, and Exam review', d: '<b>🔬 Anatomy and physiology</b>: every part with what it does and why it matters. <b>📝 Exam review</b>: exam-style questions with explanations, scored by topic.'},
      {pre: click(btab('clin')), el: sel('#ntbar'), t: 'Neuro ICU tools and herniation', d: 'The <b>🧠 Neuro ICU tools</b> button at the top of the case opens ICP and CPP, pupils, the stroke workup, imaging compare, EEG and TCD, and scores. For a mass or a bleed, <b>🧠 Herniation views</b> shows how the brain shifts.'},
      {t: 'A good way to work through a case', d: '<ol style="margin:4px 0 0 18px;padding:0"><li>Open <b>Cases</b> and pick one.</li><li>Look at the lesion on the brain and the slices.</li><li>Read <b>Clinical</b>: the exam, the scores and the imaging.</li><li>Choose a treatment and compare the result with and without it.</li><li>Finish with the case quiz or <b>📝 Exam review</b>.</li></ol>'}],
    digestive: body({intro: 'The whole digestive tract from mouth to anus, plus the liver, bile ducts, pancreas and their blood supply, with GI emergencies you can see and treat.',
      extra: [{el: tab('treat'), go: click(tab('treat')), t: 'Treat', d: 'Search any treatment or procedure (scopes, drains, drugs, surgery). Each one shows what it does to this patient, with the result before and after.'},
        {el: tab('img'), go: click(tab('img')), t: 'Images', d: 'Real CT, X-ray, endoscopy and pathology images, matched to the structure or case you are looking at.'}]}),
    renal: body({intro: 'Kidneys, ureters, bladder and urethra down to the single nephron, with acid–base, electrolytes, dialysis and devices such as catheters and nephrostomies.',
      cases: 'Each case has a ⏭ Next-step timeline showing what happens hours and days later.',
      extra: [{el: tab('labsp'), go: click(tab('labsp')), t: 'Labs and gas', d: 'Blood results and blood gases for the case, with what each abnormal value means and the calculation behind it (anion gap, osmolal gap, FENa).'},
        {el: tab('dial'), go: click(tab('dial')), t: 'Dialysis', d: 'How hemodialysis and CRRT work, with a running circuit you can change.'},
        {el: tab('chal'), go: click(tab('chal')), t: 'Treat', d: 'Choose treatments for the patient and see what each does in the nephron and to the labs.'}]}),
    reproductive: body({intro: 'Female and male reproductive organs, the menstrual cycle, pregnancy, labor and delivery, with obstetric, gynecological and urological emergencies.',
      extra: [{el: tab('cyc'), go: click(tab('cyc')), t: 'Cycle and pregnancy', d: 'Move through the menstrual cycle day by day and pregnancy week by week; the organs, hormones and baby change on the model.'},
        {el: tab('chal'), go: click(tab('chal')), t: 'Treat', d: 'Choose treatments for the patient and see the result.'}]}),
    endocrine: body({intro: 'Every endocrine gland, the hormones they make, the feedback axes that control them, and endocrine emergencies such as DKA, adrenal crisis and thyroid storm.',
      extra: [{el: tab('hor'), go: click(tab('hor')), t: 'Hormones and Axes', d: 'Every hormone with where it is made, what it does and what happens with too much or too little; the Axes tab shows each feedback loop moving.'},
        {el: tab('cell'), go: click(tab('cell')), t: 'Cells', d: 'Step-by-step animations inside the hormone-making cells and their target cells, with drugs you can switch on.'},
        {el: tab('chal'), go: click(tab('chal')), t: 'Treat', d: 'Choose treatments for the patient and watch glucose, sodium, potassium, blood pressure and the glands respond.'}]}),
    surgery: [
      {t: 'What this simulator is for', d: 'Whole operations on a real 3D body, from the first cut to closing. Every step moves, and every step tells you what is done, why, and what can go wrong.<br><br>This tour takes about a minute. Use <b>Next</b>, or tap <b>Show me</b> to open each part as we go. You can reopen it any time from <b>🧭 Start here</b>.'},
      {el: sel('#cv'), t: 'The operating field', d: '<b>Drag</b> to turn it, <b>pinch or scroll</b> to zoom. <b>Tap any part</b> for a card with what it is and why the surgeon cares. A dashed line on a label means the part lies behind something.'},
      {el: sel('#play'), t: 'The step player', d: '<b>Play</b> runs the step. Drag the <b>slider</b> to move it by hand, forward or back. The <b>colored bar</b> jumps to any step, and an orange line marks a safety step. <b>Auto</b> goes on by itself and <b>Read</b> says each step aloud.'},
      {el: sel('#views'), t: 'Views', d: '<b>Best view</b> returns to the clearest angle. <b>See through</b> takes the drapes and the wall of the body away. <b>Bigger</b> fills the screen.'},
      {el: tab('cases'), go: click(tab('cases')), t: 'Cases', d: 'Pick a patient. The case card has the story, the tests, why surgery is the right choice, every step of the operation, and what can go wrong afterward. <b>🎬 Step by step</b> starts the operation.'},
      {el: tab('exp'), go: click(tab('exp')), t: 'Explore', d: 'Search any structure and see it in an operation. The incisions are listed here with every layer.'},
      {el: tab('tools'), go: click(tab('tools')), t: 'Instruments', d: 'More than 50 instruments. Tap one to turn it around in 3D, learn how to recognize it, and watch it at work.'},
      {el: tab('treat'), go: click(tab('treat')), t: '🎯 Operate', d: 'You are the surgeon: choose the next move and the right instrument, make the hard decisions, and tap the structures on the body. <b>Guided</b> names each step, <b>Expert</b> does not.'},
      {el: tab('quiz'), go: click(tab('quiz')), t: 'Questions', d: 'Exam-style questions on surgery, with an explanation for each answer.'},
      {t: 'A good way to work through a case', d: '<ol style="margin:4px 0 0 18px;padding:0"><li>Open <b>Cases</b> and read the story.</li><li>Watch it with <b>🎬 Step by step</b>.</li><li>Do it yourself in <b>🎯 Operate</b>.</li><li>Finish with the <b>Questions</b>.</li></ol>'}],
    senses: [
      {t: 'What this simulator is for', d: 'The eye, the ear, the nose and sinuses, the throat and the skin, cut open in 3D. Pick a patient and every step changes the model: what goes wrong, what you find, and what each treatment does.<br><br>This tour takes about a minute. Use <b>Next</b>, or tap <b>Show me</b> to open each part as we go. You can reopen it any time from <b>🧭 Start here</b>.'},
      {el: sel('#cv'), t: 'The model', d: '<b>Drag</b> to turn it, <b>pinch or scroll</b> to zoom. <b>Tap any part or label</b> for a card with what it is and why it matters.'},
      {el: sel('#play'), t: 'The steps', d: '<b>Next</b> and <b>Back</b> go through the case. The <b>colored bar</b> jumps to any step. <b>Auto</b> goes on by itself. <b>Without treatment</b> shows what happens if nothing is done.'},
      {el: sel('#views'), t: 'Views', d: '<b>Best view</b> returns to the clearest angle for this step. The others look from outside, through the pupil or the otoscope, or close up. <b>Bigger</b> fills the screen.'},
      {el: tab('cases'), go: click(tab('cases')), t: 'Cases', d: 'Pick a patient: eyes, ears, nose and sinuses, throat, or skin. The case card has the story, the findings, the tests and every step.'},
      {el: tab('exp'), go: click(tab('exp')), t: 'Explore', d: 'Short lessons on how each organ works, and a search box for every part.'},
      {el: tab('treat'), go: click(tab('treat')), t: '🎯 Treat', d: 'Choose the treatments for the open patient. Right ones play on the model, wrong ones tell you why.'},
      {el: tab('quiz'), go: click(tab('quiz')), t: 'Questions', d: 'Exam-style questions with an explanation for each answer.'},
      {t: 'A good way to work through a case', d: '<ol style="margin:4px 0 0 18px;padding:0"><li>Open <b>Cases</b> and read the story.</li><li>Go through it with <b>🎬 Step by step</b>.</li><li>Do it yourself in <b>🎯 Treat</b>.</li><li>Finish with the <b>Questions</b>.</li></ol>'}],
    whole: [
      {t: 'What this simulator is for', d: 'Real patients rarely have one problem. Here a head injury, a broken thigh and a weak heart sit in <b>one body</b>, and every treatment is checked against all of them.<br><br>This tour takes about a minute. Use <b>Next</b>, or <b>Skip</b> to leave it.'},
      {el: sel('#cv'), t: 'The body', d: '<b>Drag</b> to turn it, <b>pinch or scroll</b> to zoom. The skin is see-through at the start. <b>Tap any part or label</b> for what it does for the whole patient. Injuries, blood, air and devices are drawn from the state of the patient.'},
      {el: sel('#views'), t: 'Views and layers', d: 'Jump to a region, and switch skin, muscle, bones, organs and vessels between off, see-through and solid. <b>Bigger</b> fills the screen.'},
      {el: tab('cases'), go: click(tab('cases')), t: 'Cases', d: 'Patients with several problems at once: injuries on top of long-term conditions, medical illness in several organs, special patients. Search by any problem.'},
      {el: sel('#play'), go: () => { try { if (window.__wb && !window.__wb.c) window.__wb.openCase(window.WB.CASES[0]); } catch (e) { } }, t: 'Step by step', d: 'After you open a case, <b>Next</b> and <b>Back</b> go through the care in the order it should happen, with this patient’s own numbers. <b>What if we skip this?</b> shows the same patient without that step.'},
      {el: tab('build'), go: click(tab('build')), t: '🧱 Build', d: 'Make your own patient. Describe them in your own words, or tap long-term conditions, injuries and illnesses. The plan is worked out for exactly that combination.'},
      {el: tab('sys'), go: click(tab('sys')), t: '🧩 Systems', d: 'A map of the body systems. Bright arrows are acting right now in the open patient: which organ is harming which, why, and what breaks the link.'},
      {el: tab('treat'), go: click(tab('treat')), t: '🎯 Treat', d: 'Treat the open patient yourself. You choose every treatment and when time passes, with a warning when a choice would harm another problem, and a debrief against the ideal plan.'},
      {el: tab('quiz'), go: click(tab('quiz')), t: 'Questions', d: 'Exam-style questions on how the systems affect each other, with an explanation for each answer.'},
      {t: 'A good way to start', d: '<ol style="margin:4px 0 0 18px;padding:0"><li>Open a case and read the story.</li><li>Go through it with <b>Step by step</b>.</li><li>Open <b>🧩 Systems</b> at a step where things go wrong.</li><li>Treat the same patient yourself in <b>🎯 Treat</b>.</li><li>Then <b>🧱 Build</b> a patient of your own.</li></ol>'}
    ],
    blood: [
      {t: 'What this simulator is for', d: 'A laboratory, not a body: full blood results for real-style patients, the blood film under the microscope, every calculation, and the reasoning written out step by step.<br><br>This tour takes about a minute. Use <b>Next</b>, or tap <b>Show me</b> to open each part.'},
      {el: sel('[data-v="report"]'), go: click(sel('[data-v="report"]')), t: 'Lab report', d: 'The patient\'s results laid out like a real report. Abnormal values are colored; <b>tap any result</b> for what it means, common causes up and down, and the next test to order. <b>Only abnormal</b> hides the normal ones; the units button switches to SI units.'},
      {el: sel('[data-v="read"]'), go: click(sel('[data-v="read"]')), t: 'Interpretation', d: 'The results read for you in order of danger: sample problems first, then acid–base, oxygen, sodium and water, potassium and calcium, kidney, liver, blood cells and clotting, each with the reasoning steps.'},
      {el: sel('[data-v="calc"]'), go: click(sel('[data-v="calc"]')), t: 'Calculations', d: 'Anion gap, Winter\'s formula, osmolal gap, corrected sodium and calcium, A–a gradient, MELD, DIC score and more, filled in with this patient\'s numbers.'},
      {el: sel('[data-v="film"]'), go: click(sel('[data-v="film"]')), t: 'Microscope', d: 'The blood film for this patient (schistocytes, spherocytes, blasts, sickle cells and so on), with labels you can turn on and off.'},
      {el: sel('[data-v="anim"]'), go: click(sel('[data-v="anim"]')), t: 'Animations', d: 'Animated scenes of what is happening in the blood: clotting, hemolysis, acid–base buffering, potassium shifts, iron, transfusion and more. The one matching your case is suggested first.'},
      {el: tab('cases'), go: click(tab('cases')), t: 'Cases', d: 'Pick a patient by group, or search by disease, sign or test. The whole report changes to that patient\'s results.'},
      {el: tab('treat'), go: click(tab('treat')), t: 'Treat', d: 'Give treatments and watch the results change, with harms flagged when a choice is wrong for this patient.'},
      {el: tab('learn'), go: click(tab('learn')), t: 'Learn', d: 'Short lessons on each lab and stepwise approaches (how to read a gas, how to work up anemia).'},
      {el: tab('quiz'), go: click(tab('quiz')), t: 'Questions', d: 'Exam-style questions on labs and blood disorders, with an explanation for each answer.'},
      {t: 'A good way to work through a case', d: '<ol style="margin:4px 0 0 18px;padding:0"><li>Pick a case and read the story.</li><li>Scan the <b>Lab report</b>, tapping anything abnormal.</li><li>Try to explain it yourself, then open <b>Interpretation</b> to check.</li><li>Look at the <b>Microscope</b> and <b>Animations</b>.</li><li>Choose treatments in <b>Treat</b>, then do the <b>Questions</b>.</li></ol>'}]
  };
  const steps = TOURS[here]; if (!steps) return;

  const css = `#gdring{position:fixed;z-index:9997;pointer-events:none;border:3px solid #ffd24a;border-radius:12px;box-shadow:0 0 0 4px rgba(255,210,74,.25),0 0 24px rgba(255,210,74,.6);transition:all .35s ease;animation:gdp 1.4s ease-in-out infinite;display:none}
@keyframes gdp{50%{box-shadow:0 0 0 9px rgba(255,210,74,.12),0 0 34px rgba(255,210,74,.85)}}
#gdcard{position:fixed;z-index:9998;left:calc(50% - 190px);top:90px;width:380px;max-width:calc(100vw - 16px);min-width:260px;min-height:180px;max-height:calc(100vh - 16px);display:none;flex-direction:column;background:rgba(9,14,20,.98);color:#e6eef4;border:1px solid #c9a53a;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.65);font:15px/1.5 system-ui,-apple-system,sans-serif;overflow:hidden;resize:both}
#gdcard.on{display:flex}
#gdcard .hd{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#2a2410;border-bottom:1px solid #4a3e1a;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#gdcard .hd b{flex:1;min-width:0;color:#ffd24a;font-size:15px}
#gdcard .bd{padding:10px 13px;overflow-y:auto;flex:1 1 auto;overscroll-behavior:contain}
#gdcard .bd h4{margin:0 0 6px;font-size:16.5px;color:#fff}
#gdcard .ft{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 10px;border-top:1px solid #2a3540}
#gdcard .dots{flex:1;display:flex;gap:4px;justify-content:center;min-width:60px;flex-wrap:wrap}
#gdcard .dots i{width:8px;height:8px;border-radius:50%;background:#3a4650;cursor:pointer}#gdcard .dots i.on{background:#ffd24a}#gdcard .dots i.done{background:#8a7a3a}
#gdcard button{background:#1c2c38;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:6px 11px;font:14px system-ui,sans-serif;cursor:pointer;min-height:34px}
#gdcard button.go{border-color:#5fd08a}#gdcard button.nx{border-color:#ffd24a;background:#3a3010}#gdcard button:disabled{opacity:.4}
#gdcard .x{padding:2px 9px;min-height:28px}
#gdcard .nomore{flex-basis:100%;display:flex;align-items:center;gap:8px;font-size:14px;color:#c9d6df;cursor:pointer;padding:2px 2px 4px;user-select:none;-webkit-user-select:none}
#gdcard .nomore input{width:20px;height:20px;margin:0;accent-color:#ffd24a;cursor:pointer;flex:none}
.sdock button.gd{border-color:#ffd24a!important}.gdrow{margin:0 0 10px}.gdrow button{width:100%;min-height:38px;border-radius:9px;background:#2a2410;color:#ffe9a0;border:1px solid #ffd24a;font:600 14px system-ui,-apple-system,sans-serif;cursor:pointer}.gdrow button:hover{background:#3a3010}.sdock button.gd:hover{background:#3a3010!important}
@media(max-width:600px){#gdcard{left:6px!important;right:6px;width:auto!important;top:auto!important;bottom:6px;max-height:55vh;max-height:55dvh;resize:none}#gdcard.top{top:6px!important;bottom:auto;max-height:40vh;max-height:40dvh}}`;

  // Opens by itself each time the simulator loads, until "Don't show this again" is ticked.
  const OFF = 'guide:off:' + here;
  const isOff = () => { try { return !!localStorage.getItem(OFF); } catch (e) { return false; } };
  let card, ring, i = 0;
  function build() {
    if (card) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    ring = document.createElement('div'); ring.id = 'gdring'; document.body.appendChild(ring);
    card = document.createElement('div'); card.id = 'gdcard'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Start here guide');
    card.innerHTML = `<div class="hd"><b>🧭 Start here</b><span class="n" style="font-size:13px;color:#c9b680"></span><button type="button" class="x" aria-label="Close guide">✕</button></div><div class="bd" aria-live="polite"></div>
<div class="ft"><label class="nomore"><input type="checkbox"> Don't show this again when I open this simulator</label><button type="button" class="bk">◀ Back</button><span class="dots"></span><button type="button" class="go" hidden>Show me</button><button type="button" class="nx">Next ▶</button></div>`;
    document.body.appendChild(card);
    const q = s => card.querySelector(s);
    const cb = q('.nomore input'); cb.checked = isOff();
    cb.onchange = () => { try { cb.checked ? localStorage.setItem(OFF, '1') : localStorage.removeItem(OFF); } catch (e) {} };
    q('.x').onclick = close; q('.bk').onclick = () => show(i - 1); q('.nx').onclick = () => i < steps.length - 1 ? show(i + 1) : close();
    q('.go').onclick = () => { const s = steps[i]; try { s.go && s.go(); } catch (e) {} setTimeout(place, 350); };
    card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') q('.nx').click(); else if (e.key === 'ArrowLeft') show(i - 1); });
    drag(q('.hd'));
    addEventListener('resize', place); addEventListener('scroll', place, true);
  }
  function drag(hd) {
    let sx, sy, ox, oy, on = false;
    hd.addEventListener('pointerdown', e => { if (innerWidth <= 600 || e.target.closest('button')) return; on = true; const r = card.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; hd.setPointerCapture?.(e.pointerId); e.preventDefault(); card.dataset.moved = '1'; });
    hd.addEventListener('pointermove', e => { if (!on) return; card.style.left = Math.max(4 - card.offsetWidth + 80, Math.min(innerWidth - 80, ox + e.clientX - sx)) + 'px'; card.style.top = Math.max(0, Math.min(innerHeight - 40, oy + e.clientY - sy)) + 'px'; });
    const up = () => { on = false; }; hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
  }
  function target() { const s = steps[i]; try { const e = s.el && s.el(); return vis(e) ? e : null; } catch (e) { return null; } }
  function place() {
    if (!card || !card.classList.contains('on')) return;
    card.classList.toggle('top', innerWidth <= 600 && !!document.querySelector('#cvpan.on'));
    const e = target();
    if (!e) { ring.style.display = 'none'; return; }
    const r = e.getBoundingClientRect(), pad = 5;
    Object.assign(ring.style, {display: 'block', left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + 2 * pad) + 'px', height: (r.height + 2 * pad) + 'px'});
    if (innerWidth > 600 && !card.dataset.moved) { // keep the card beside, not on top of, what it points at
      const cw = card.offsetWidth, ch = card.offsetHeight; let L, T;
      if (r.left > cw + 24) { L = r.left - cw - 16; T = r.top; } else if (innerWidth - r.right > cw + 24) { L = r.right + 16; T = r.top; } else { L = Math.min(innerWidth - cw - 8, Math.max(8, r.left)); T = r.bottom + 14 + ch < innerHeight ? r.bottom + 14 : Math.max(8, r.top - ch - 14); }
      card.style.left = Math.max(8, Math.min(innerWidth - cw - 8, L)) + 'px'; card.style.top = Math.max(8, Math.min(innerHeight - ch - 8, T)) + 'px';
    }
  }
  function show(n) {
    build(); i = Math.max(0, Math.min(steps.length - 1, n)); const s = steps[i], q = x => card.querySelector(x);
    q('.bd').innerHTML = `<h4>${esc(s.t)}</h4><div>${s.d}</div>`; q('.bd').scrollTop = 0;
    q('.n').textContent = (i + 1) + ' / ' + steps.length;
    q('.dots').innerHTML = steps.map((_, k) => `<i class="${k === i ? 'on' : k < i ? 'done' : ''}" title="${esc(steps[k].t)}"></i>`).join('');
    q('.dots').querySelectorAll('i').forEach((d, k) => d.onclick = () => show(k));
    q('.bk').disabled = i === 0; q('.nx').textContent = i === steps.length - 1 ? 'Done ✓' : 'Next ▶';
    q('.go').hidden = !s.go;
    if (s.pre) try { s.pre(); } catch (e) {}
    const e = target(); if (e && (e.getBoundingClientRect().bottom > innerHeight || e.getBoundingClientRect().top < 0)) e.scrollIntoView({block: 'center', behavior: 'smooth'});
    setTimeout(place, 30); setTimeout(place, 450);
  }
  function open() { build(); card.querySelector('.nomore input').checked = isOff(); card.classList.add('on'); show(0); card.querySelector('.nx').focus({preventScroll: true}); }
  function close() { card?.classList.remove('on'); if (ring) ring.style.display = 'none'; }
  window.SimGuide = {open, close};

  function addBtn() {
    const ex = document.querySelector('#p-exp, #p-explore, #pA, #p-learn');
    const hasDock = !!document.querySelector('.sdock, .studyrow');
    if (ex && hasDock) { const g = ex.querySelector(':scope > .gdrow'); if (g) g.remove(); }
    else if (ex && !ex.querySelector('.gdrow')) { const d = document.createElement('div'); d.className = 'gdrow'; const b = document.createElement('button'); b.type = 'button'; b.className = 'gd'; b.textContent = '🧭 Start here: a one-minute tour'; b.onclick = open; d.appendChild(b); ex.insertBefore(d, ex.firstChild); }
    for (const row of document.querySelectorAll('.sdock, .studyrow')) {
      if (row.querySelector('.gd')) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gd'; b.textContent = '🧭 Start here';
      b.title = 'A one-minute guided tour of this simulator and a good way to work through a case';
      b.onclick = open; row.insertBefore(b, row.firstChild);
    }
  }
  const boot = () => {
    setInterval(addBtn, 1500); addBtn();
    if (!isOff() && !/[?&](case|cell|part|find|ekg|guide=0)/.test(location.search) && !/^#./.test(location.hash)) setTimeout(() => { if (!document.querySelector('#cvpan.on')) open(); }, 3500);
    if (/[?&]guide=1/.test(location.search)) setTimeout(open, 1500);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
