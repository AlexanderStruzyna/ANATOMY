# Skill lessons

One text file for each group of lessons. `node tools/institution/build.mjs` (from the repository root) checks them and writes
`institution/skills.js` and `institution/skills/<id>.json`; `--check` only says whether they are up to date. Files that start with `ekg`
go into the category EKG, all others into Skills and devices. One lesson for each heart rhythm is made by `../ekg.mjs` from `../ekg/*.txt` (README there). Every lesson must be in a module of `../library/skills.txt` or `../library/ekg.txt`.

```
=== skill-chest | Chest tube for air | 2 | 25 | lungs:ptx-secondary | Drains and tubes
    id          | name               | level 1 to 3 | minutes | the simulator case behind it | group
goal: One sentence.
stands: lungs:normal-vent                this lesson is played wherever the guided lesson of that case would be (optional)

# Stage                                  the steps along the top of the page
# Stage | 62-year-old man, barber        the same, and from here on the line "Your patient" names this person; # Stage | -  names nobody
@patient                                 the page that introduces the patient (from ../patients/<sim>.txt) and what the numbers on arrival say
@patient copd | HR 112, BP 154/86, SpO2 99%, RR 30    a second patient of the lesson: another case of the simulator and the numbers on arrival. From here
                                         on, the line "Your patient" names this one.
## Page title | g4b;g4                   a page and its pictures, the first one opens
A paragraph. - list item                 (each on its own line; everything stays in the order it is written)
h: Heading                               a heading inside a page
why: | tip: | watch: | warn:             a box under the text
how: a ; b                               how it is done, step by step; open in a skill lesson, folded in the guided lesson of a case
num: value | what it is | why it matters for this patient | codes     one number with its reason and its source
err: mistake | why it is dangerous | what to do instead               one common mistake
sum: what is worked out | the sum | what it means                      a sum on a line of its own
[code]                                   a source right behind the sentence it belongs to; codes (small letters and two digits) are in ../notes/sources.txt, one per bracket
table: head | head      row: cell | cell      one table on a page; where it is too wide for a phone, it is shown row by row
src: name | https://...                  under a question it goes to the page before

? Question | topic | pictures            one "+ right || why" and three "- wrong || why"; the build shuffles them
~ Match these | topic | pictures         a => b, at least three, each with its reasons below it
> Put in order | topic | pictures        one item on each line, each with its reasons below it
+ why it is right here                   shown after the right tap
- why it is not, elsewhere               shown when it is tapped too early or for another item; -3 only when it is tapped for item 3
*3 why the answer of number 3 is not right here   (match only) the same reason, written under the item where it is shown. Use this one: `-3` is easily written the wrong way around
! Title | exercise | topic               hands on: an exercise of institution/hands.js

@cut c:chest 0-3 | name                  pages from an insertion cutaway, one for each step; +1 watch: ... adds to step 1
@cell heart/reentry 0-2 | name           pages from a close-up; "2" instead of "0-2" takes one step only
@walk 0 1 7                              pages from the case itself, as in the guided lesson
```

Pictures: `g3` step 3 of the case on the 3D model, `g3p` the step's own picture, `g3b` both side by side on a large screen, otherwise one after the other as two buttons, `c:chest/2` a cutaway at step 2,
`heart/hf-neuro/1` a close-up at step 1 (`1+` with treatment). Cases mostly run: 0 the patient, 1 the cause, 2 the organ, then body, findings,
treatments, and last what to watch.
- `g1@renal:postobs` the same from another case, also of another simulator (`g2@reproductive:sui`); it opens beside the lesson in a frame of its own.
- `x:dev/foley` a device on the whole 3D body, live and not a picture; `@vascular` after it takes it from another simulator (`x:dev/swan@vascular`).
  The names are in `LIVE` of `institution/live.js` (`dev` devices, `ins` devices going into the heart, `evdin` and `evdtip` a brain drain).
  `LIVE_CUT` there says which of them opens before an insertion cutaway in the guided lessons ("See it in the body first"), `LIVE_TX` which
  one a treatment step shows. `institution/eye.js` moves the camera on when a page would open on the same 3D view as the page before.

- `x:vent/<state>` the ventilator screen beside the breathing lungs in one given state (`VENT` in `institution/live.js`: vc, big, small, hold, pc, ps, stiff, tight,
  trap and more; `ards…` and `asth…` are the patients of those two lessons). A button can have its own name: `x:vent/stiff=Stiff lungs;x:vent/vc=His lungs`.
- `x:scan/<state>` a slice through the chest as on a CT scan, large and with names (healthy, ards, ards12, supine, prone; from the front: chest, chestfull, chestok, chestcopd, chestwet). It is the live 3D model: more PEEP opens the gray
  part of the slice, and in the belly position the back opens (`lungVolumes()` in lungs/phys.js, `updateVisuals` in lungs/path.js).
  chest, chestfull, chestok and chestcopd are cut from side to side: healthy, too full of air, after the air is out, and emphysema.
- `x:air/<state>` the breathing tube inside see-through lungs, with the air moving at each breath (`lungs/airview.js`), for the same states as `x:vent`. In `leaktest`, `leakno`,
  `throat`, `swell` and `mist` it looks into the voice box, which is cut open from side to side.
- `x:pump/<word>` the muscles that breathe and the two nerves of the diaphragm (`lungs/pumpview.js`): rest, work, free (without a tube), help, tired, flat, nerve, nervehelp and nervesit from the front,
  swing and seesaw from the side. Red is a muscle at work, pale a muscle at rest. `PUMP` in `institution/live.js` says which patient and which setting belong to each word.
- `x:turn/<word>` a patient at the bedside who is turned onto the belly (`lungs/turnview.js`, the body and the bed come from `bedside.js`): back, team, slide, side, check, belly, swim, swimr,
  turn (the whole turn), undo (the way back), inside and opens (the lungs seen through the skin), pads, press (from below), nerve, strain, spine, cpr, shock, awake (a woman without a tube), face, tilt.
  The captions name nobody, so they fit every patient.
- `x:mol/<scene>-<step>` a medicine at work on its real protein, moving, in 3D: the molecule window of the simulators (mol3d.js) fills the picture
  (`x:mol/b2ar-2`: albuterol in its receptor). The names of the scenes and how many steps each has: `MOL` in `institution/live.js`. The line under the
  picture comes from `../molecules.txt` and is written there in plain words; the captions of the molecule window itself are too hard for a beginner.
  The last steps of a scene ("zoom out", "at the bedside") are less good to look at than the steps with the protein.
  The box "What you see in the picture" comes from there too and changes with the picture the student opens, so do not describe the picture again in the text.
  `x:mol/b1ar-2~norepi` is the same picture with the words for another medicine; the words after `~` must exist in `../molecules.txt`.

Hands-on exercises: `institution/hands.js` drives a device panel that a simulator already has (defibrillator, ventilator, drips, dialysis
settings), with `panel` the part of the simulator to show and `also` a second part above it. `institution/bench.js` holds the small working
models we draw ourselves (bladder irrigation, dialysis machine, belly dialysis bags). Both list tasks (what to reach), slips (dangerous choices
that are written in the report) and what to say at the end. Every task needs `say`: what just happened and why, in plain words, with the numbers
of this patient. It stays under the finished task. A task with `pick` is a question with answers inside the exercise (`[answer, why not, right?]`), and
`acts` are buttons; the third entry names the tasks they belong to. `only` names the dials and buttons of the ventilator that the exercise needs; all
others are hidden, and on a phone the dials take the place of the 3D model. `look: 'ax'` keeps the slice through the chest beside the dials, also on a
phone. A `hint` can be a function, so that it names the numbers of the moment. The numbers of `live` stay at the top while the student works; on a phone
only four of them fit, and `key(k)` names the four that matter for step k. `vit: 1` shows heart rate and blood pressure on the ventilator screen. `node tools/institution/build.mjs` does not play the exercises: play each one
to the end after a change in hands.js or in the ventilator model.

Reasons: every answer of every question has one. A wrong pick says why this answer is not the best one here, what it would do or what is
still missing, and never names the right answer ("The heart answers well. More current would only hurt more."). A right pick says why it is
right. The build stops when a reason is missing.

Rules: no page opens on the picture of the page before; the right answer is not the obviously longest; every number follows a current
national guideline or an NIH source; plain words, US drug names and units.

Clinical names: a score or a pressure carries its clinical name, its abbreviation and its unit where a page or a question first uses it, and the
short name after that: "mean arterial pressure (MAP) 72 mmHg", "intracranial pressure (ICP) 20 mmHg", "cerebral perfusion pressure (CPP)",
"Glasgow Coma Scale (GCS) score", "NIH Stroke Scale (NIHSS) score", "systolic pressure (the upper number)". Plain words explain the name,
they never replace it (not "the mean blood pressure", "the pressure in the skull", "the coma score"). `python3 tools/institution/names_check.py`
lists what still breaks this rule in the lessons, the patients, the findings and the notes, and must say "0 to fix".

Numbers of a ventilator lesson: read them from the simulator, never from memory (`x:vent/<state>`, wait a few seconds, read the screen). What a case
can say about its lungs is in `pat` of lungs/cases.js: `trapDead` (trapped air makes useless space, up to a limit), `fall` (airways that fall shut while
breathing out, as in emphysema: then a PEEP below the trapped pressure does no harm), `sedation`, `paralysed`. Weak breaths that the machine does not notice are drawn on
the screen when the patient has to pull against trapped air (`Sx.wave.miss`).
