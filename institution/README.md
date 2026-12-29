# Institution pages

Everything here is for the version institutions sign in to. It is left out of the App Store app
(`xcode/copy-web.sh`) and off the public GitHub Pages site (`_config.yml`). The folder was called `school` until 2026-12-28; old addresses are forwarded, and the simulators don't know about it.

`case.html` plays a case in stages: learn first, meet the patient, examine, tests, questions, report.
A simulator runs in a frame beside the text, and each step puts one of the simulator's own pictures on it.

- `cases.js`: the cases, as data (stages, lessons, things to check, questions, what each answer does, what to show).
- `show.js`: puts the simulator's own 3D views, cutaways, close-ups, Step by step pictures, ultrasound, ECG and heart sounds on the screen. Its header lists what a case can ask for.
- `case.js`: plays any case from `cases.js`. Address: `/institution/case.html?case=tamponade` (heart), `?case=breathless` (lungs), `?case=weak` (kidneys); digestive pathway `?case=gut` (healthy) and `?case=bellypain` (appendicitis in a child), driven through the `digestive` entry of KINDS in show.js; third cases `?case=pillows` (heart failure backing up into the lungs, with the lungs and kidneys beside the heart), `?case=flight` (pulmonary embolism, 2026 AHA/ACC categories) and `?case=blocked` (urinary retention with kidney injury, with the kidney simulator's own Foley cutaway one step at a time); second cases `?case=chestpain` (heart attack), `?case=wheeze` (severe asthma), `?case=dry` (kidney injury from fluid loss).
- `index.html`: the pathways, built from `cases.js`. Each category (Heart, Lungs, Kidneys) is one pathway: the entry marked `first: true` is the healthy organ ("Start here": `?case=heart`, `?case=lungs`, `?case=kidneys`, lessons and questions only, no patient), then the cases in the order they are written. The report of each one links to the next.
- A healthy module may open a simulator with no case (`home: ''`, kidneys). On the heart, the simulator's busy corner box is replaced by two fixed words, Filling and Squeezing, with a soft highlight.
- Rule: every step opens on a different picture from the step before (Alex: the 3D must change at every step).

## Guided lessons (every case of every simulator)

`case.html?guide=<simulator>:<case id>` (for example `?guide=heart:hfref`) plays any of the simulators' own cases as a step by step lesson with
questions and a report. No lesson is written by hand: it is put together when the page opens, from what the simulators already teach.

- `drive.js`: opens the case in the simulator in a frame, hides everything but the 3D and the step pictures, and reads the case (steps, vital signs, look-alikes). One adapter for each kind of simulator in `HOW`.
- `guide.js`: writes the lesson from that: The patient, How it happens (close-ups), In this patient, Exam and tests, Tell it apart, Treatment (with device cutaways), Without treatment, Afterward, Remember. It also makes the questions, always the same for the same case, so a class can be compared.
- `stage.html` + `stage.js`: a frame of its own for close-ups and insertion cutaways, over the simulator.
- `scenes.js` and `know.js` are BUILT: `node tools/institution/build.mjs` (`--check` says if they are out of date). `tools/institution/scene-map.txt` says which close-ups explain which diagnosis (and which patients see the page about its treatment), `bank-map.txt` which questions of a simulator's exam bank belong to which case, `own-map.txt` which entry of a shared look-alike list is the patient's own illness, `notes.mjs` how each treatment, test and device is done. Run it again after changing a close-up, a cutaway or `whole/moreinfo.js`.
- The place in an unfinished lesson is remembered on the device only (localStorage `lesson:...`). As a step of a class module the instructor gets each question in words, with the first answer (`detail.g`, read by `welcome/results.js`).
- Rule: no two pages in a row open on the same picture, and the right answer must not be the obviously longest.

## Skill lessons (devices, procedures, EKG)

`case.html?case=skill-defib` plays a lesson about something the student does: a shock, a ventilator setting, a chest tube. The words are
written in `tools/institution/skills/*.txt` (how: `tools/institution/skills/README.md`) and built into `skills.js` (the list, joins `SCHOOL_CASES`)
and `skills/<id>.json` (one lesson each). `guide.js` (`skill`) turns the file into pages, on top of one of the simulators' own cases.

- `hands.js`: the hands-on exercises. The simulator's own device (defibrillator, pacer, ventilator, oxygen) opens beside the 3D model, the page lists the tasks, checks them on the simulator, gives hints and answers mistakes. Done without a hint or a mistake counts as right.
- A new device panel needs an entry in `hands.js` and, if its box has another id, nothing else: `drive.js` (`hands`) puts it in place.

The heart has its own driver in `show.js`. Lungs and kidneys share one (`walker`) that needs only `CaseWalk`, `CellView` and a way to load a case,
so another simulator can be added with a few lines in `KINDS`.

`show.js` works through what the simulator already exposes (`__sim`, `CaseWalk`, `CellView`, `__cut`, `__hbox`, `__hs`) and hides
the simulator's own menus with a style sheet. If one of those is renamed, the pictures stop appearing here, so play the case after changing them.

Opened on its own, a case is a sample: answers and times stay on the page and are gone when it closes. Opened as a step of a
class module (the address has `work=<module>.<step>`, see `accounts/README.md`), the score, the first answer to each question and
the time go to the learner's instructor when the report appears.

Rules the cases follow (Alex, 2026-12-28): the 3D changes at every step and every thing to check; the realistic 3D model comes first and
flat diagrams second; a case may open another body system beside it (`{sim: 'lungs', home: 'normal', ...}`); procedures play one step at a
time (`{proc: 'needle', n: 4, then: [...]}`); medical lines follow current national guidelines, with the sources in the pull request.
