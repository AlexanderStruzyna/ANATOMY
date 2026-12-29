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
