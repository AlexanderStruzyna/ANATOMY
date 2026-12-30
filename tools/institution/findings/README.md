# What was found, and what it means

A guided lesson (`/institution/case.html?guide=<simulator>:<case>`) shows these texts right after "Meet your patient": each thing that the examination, the scan or the story shows, with the patient's own words and the reason behind it, two questions about them, and then a page "What it adds up to".

`node tools/institution/build.mjs` looks for every entry in the introduction of each patient (`../patients/<simulator>.txt`: first "on arrival", then "what happened") and writes the result into `institution/patients/<simulator>.json`. Files are read in the order of their names.

```
=== /pattern/i | not: /pattern/i | sim: brain-sim lungs | if: gcs < 9 | name: Both eyes are turned to one side
why: what it is, why the body does it, and what one does with it
ask: one question about it (may be missing)
+ the right answer || why it is right
- a wrong answer || why it is not the best, without giving away the right one      (three of these)
```

- `/pattern/i` is tested on the introduction. The part of the sentence around the match becomes the line "In this patient: …", so let the pattern match words that say it.
- A line `@sim brain-sim` at the top of a file says for which simulators its entries are written, unless an entry has its own `sim:` (`sim: all` for every simulator). The reasons of the brain file are true for a sick brain only: a patient with a stomach ulcer does not vomit because of the pressure in the skull. So never leave this line out.
- `not:` is tested on the whole introduction, `if:` on `gcs`, `nih` (the scores in the text) and `age` in years.
- In `name:`, `{gcs}` and `{nih}` stand for the scores.
- A source inside a sentence is `[code]`, from `../notes/sources.txt`. Read the source before you use it. Every number that is not common knowledge needs one.

```
=== all | on: /^lvo-left\b/i | not: … | sim: … | name: What it adds up to
why: how the findings fit together, what else could look like this, and what follows
```

- An entry `all` is not looked for in the words. `on:` is tested on "`<group> <id> <name of the case>`"; the group stands in `<simulator>/ddxdata.js`. The first one that fits is shown, so put the special case above the general one.

Write for a complete beginner, in full sentences, and give the reason for every statement. No dashes, no arrows, no "Doctors call this …". A text can appear with many patients: say "the patient", not "she", unless the entry belongs to one case only.

After a change, look at who gets what:

```
node tools/institution/findings.mjs brain-sim count          how many patients get each finding
node tools/institution/findings.mjs brain-sim name "pupil"   the patients of one finding, with their own words: read the list, wrong matches are easy to see
node tools/institution/findings.mjs brain-sim few            patients with fewer than two findings
node tools/institution/findings.mjs brain-sim case lm1,ich   everything for these patients
node tools/institution/findings.mjs brain-sim sum            who gets which "What it adds up to"
```
