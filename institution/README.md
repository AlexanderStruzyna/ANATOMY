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
