# School pages

Everything here is for the version schools sign in to. It is left out of the App Store app
(`xcode/copy-web.sh`) and off the public GitHub Pages site (`_config.yml`), and the simulators don't know about it.

`case.html` plays a case with questions built in. It shows a simulator in a frame, hides the parts that
would give the answer away, and pauses at each question. What the learner picks is done to the patient in the 3D model.

- `cases.js`: the cases, as data (patient, tests, questions, what each answer does, why).
- `case.js`: plays any case from `cases.js`. Address: `/school/case.html?case=tamponade`.

This is a sample. Answers and times stay on the page and are gone when it closes: nothing is saved or sent yet.
