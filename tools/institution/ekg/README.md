# The rhythm lessons of the EKG course

One lesson for each rhythm of the heart simulator's EKG section. `../ekg.mjs` puts them together; `node tools/institution/build.mjs` runs it and
checks the result like every other lesson. Two sources go into a lesson:

- `heart/ekgrhythms.js`: the strip, the answers to the five steps, the sign to look for, the reason, the look-alikes. The practice in the simulator
  uses the same words, so a correction there is a correction here.
- `*.txt` in this folder: the patient, how the rhythm comes about, what to do, mistakes, sources and the questions. One entry for a rhythm; a rhythm
  without an entry has no lesson yet. Every lesson must be in a module of `../library/ekg.txt`.

```
=== pjc | heart:digoxin | 18            rhythm | the case of the heart simulator behind the lesson | minutes
sign: An early narrow beat ...          short, for the matching question and the last page
goal: Tell the three kinds ...          one sentence
feel: An 86-year-old woman ...          first page: the patient, without the name of the rhythm
mech: a ; b ; c                         how the strip comes about; the first one is also the reason for the sign in the matching question
pulse: ...                              what the pulse and the pressure do
look: a ; b                             how to find the cause at the bedside
plan: ...      do: a ; b                what you do and in which order; the first one is repeated on the last page
num: a ; b     err: a ; b               numbers to know, easy mistakes (the first one is repeated on the last page)
warn: | tip: | watch:                   a box on the page "What you do"
tx: g7;g7p                              pictures of that page
src: sp 29939537 Junctional Rhythm ; ekg3     sources: a short name of ../ekg.mjs, "sp <PubMed id> Title" for a StatPearls chapter, "pm <id> Title" for another article
why: find: seen: ask:                   optional: other pictures for "Why the strip looks like this" and "Find the reason", another first view,
                                        other questions for the strip (ask: rate reg p pr qrs, three of them)
# strip | # heart | # patient           from here on lines of ../skills (questions, close-ups), added to that part of the lesson
```

**The deep form (use it for every new or rewritten entry; `svt` is the model).** The reader knows nothing yet, so every statement gets its reason and every
number its source (`[code]` of `../notes/sources.txt`).

```
# start          comes before the strip. One line, "@patient": the page "Meet your patient" from ../patients/heart.txt (write the patient there first)
# strip          more pages after the exercise on the strip
# heart          the steps of "Learn" (learn/*.txt) are the pages of this part. "@after 5": the lines behind it, for example a question, stand after step 5
# patient        own pages ("## Title | pictures") for everything you do: what to ask and why, is the patient stable, each treatment with how, why, num, err,
                 what if it does not fit, afterward. Then the automatic pages "Find the reason" and "What you do" are left out, and the part is called
                 "What you do". Of the keys only these are needed: sign goal feel mech, and first (first step) and slip (easy mistake) for the last page
```

Rules for the words: the patient is introduced before any "she" or "he"; the pages in the heart part speak about "people with this rhythm", not about the
patient; no "Doctors call this"; a wrong answer gets the reason why it does not fit, without naming the right one.

The builder adds by itself: three questions on the strip, the table of the five steps, the exercise on the live strip (`ekg-<id>` in
`institution/hands.js`), a page for every look-alike with the five steps side by side, the matching question, three strips to name, and the four lines to remember.

Pictures of the strip: `x:ekg/<rhythm>-<words>`, words as in `view()` of `heart/ekg.js`: `hide` without the name, `bare` without the letters, `near`
enlarged, `heart` the heart large, `ask` the lines without the number, `lad` ladder diagram, `meas` measurements, `pulse` pressure curve, `v1` second
lead, `half` and `slow` slow motion, `step3` step 3 of "Learn", `sa p pr q t` one moment of the beat, `beat` a normal beat, `odd` the special one, `still` frozen,
`march crr cpp cpr cqrs cqt` the calipers (`odd-crr` puts them on the long pause, for example `x:ekg/spause-odd-crr`).
