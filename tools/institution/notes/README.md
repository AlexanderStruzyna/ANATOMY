# Explanations for treatments and tests

A guided lesson (`/institution/case.html?guide=<simulator>:<case>`) shows what the simulator says about a treatment. These files add the box
"Why it works", "How it is done, step by step", "Numbers to know", "Easy mistakes" and the source. `node tools/institution/build.mjs`
reads all `*.txt` files here in alphabetical order, then `../notes.mjs` (older entries), and writes `institution/know.js`.
**The first entry whose pattern fits the title of the step is used**, so put the special case above the general one.

```
# Family                     a heading. Wrong answers of "Which mistake is easy to make here?" come from other families
=== /pattern/i | on: /pattern/i | not: /pattern/i | sim: heart lungs | from: key | name: a chest tube
why: two to four short sentences: what happens in the body
how: one step (repeat the line for each step, in order)
num: a number worth knowing, with the trial it comes from
err: the usual mistake (the first one is also asked as a question)
src: Name | https://…
```

- `/pattern/` is tested on the title of the step ("Lumbar drain"), `on:` on the name of the case, `not:` on the title (with `on:` on case name and title). `sim:` limits it to simulators.
- `name:` is needed: it ends the sentence "That mistake is real, but it happens with …" when a student picks this mistake for another treatment.
- `from:` takes why, numbers and mistakes from `TX` in `whole/moreinfo.js`; own lines win.
- Use word boundaries. `PPI` once matched "clipping", `fusion` "transfusion", `iron` "spironolactone", and wrong explanations went live.
  After a change, list every step title under the entry it gets and read the list.
- US English, US drug names, mg/dL. No doses that depend on the patient, unless the same dose is used everywhere. Every number needs a source that was read.

## The full form: a page of its own for numbers and mistakes

New entries use this form (`0-*.txt`; the files are read in the order of their names, so these win over the older ones). The lesson then shows two pages for the treatment: what it is and how it is done, and "The numbers, and the common mistakes".

```
pt: sbp >= 185 || dbp >= 110 => <b>Blood pressure {bp}:</b> over the limit. …
num: value | what it is | why it matters | source code(s)
err: the mistake | why it matters | what to do instead
ask: one question about a new situation
+ the right answer || why it is right
- a wrong answer || why it is not the best, without giving away the right one      (three of these)
```

- `pt:` is a line for this one patient ("For this patient"). Before `=>` stands a condition in JavaScript with the values of page 1: `sbp dbp map hr rr spo2 temp glu age gcs nih` (Glasgow Coma Scale, NIH Stroke Scale) and `is(/words/i)`, which looks in the name of the case, its group and the introduction. After it the words, with `{bp}`, `{map}`, `{temp}` … for the values, also `{map-20}`. A line whose value is missing does not appear.
- Sources stand in `sources.txt`: `code | short name | https://…`. Use the code in `num:` and inside a sentence as `[code]`. Open and read every source (at least its abstract) before you use it.
- `on:` is tested on the name of the case and on its group in `<simulator>/ddxdata.js` (for example `lvo-left`, `sah`, `ich-lobar`), so one title can have several entries: aspirin after a stroke, aspirin in a heart attack.
- Write for a complete beginner, in full sentences: say what a hard word means, and give the reason for every statement. No dashes, no arrows, no "Doctors call this …".
- The right answer of `ask:` must not be the longest one by far, and the reason of a wrong answer must not name the right one.
- Clinical names with abbreviation and unit where an entry first uses them: "mean arterial pressure (MAP) 72 mmHg", "intracranial pressure (ICP) 20 mmHg", "Glasgow Coma Scale (GCS) score". Plain words explain the name, they never replace it. `python3 tools/institution/names_check.py` must say "0 to fix".
