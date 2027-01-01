# Cases with pages of their own

Every simulator case has a guided lesson that `institution/guide.js` puts together from the case data. Those lessons share much of
their text with the other cases of the same simulator. A case that is written here gets pages of its own instead: its condition, its
patient, its numbers. `node tools/institution/build.mjs` (from the repository root) checks the files and writes
`institution/lessons/<sim>/<case>.json` and the list `window.CASE_LESSONS` at the end of `institution/skills.js`. The player
(`institution/case.js`) plays these pages for `case.html?guide=<sim>:<case>`; a case that is not written here keeps its old lesson.

One text file for each group of cases (`heart-1-atria.txt`). The lines are those of the skill lessons (`../skills/README.md`):
`# Stage`, `## Page | pictures`, paragraphs, `table:` and `row:`, `why: tip: watch: warn: how:`, `num:`, `err:`, `sum:`, questions
(`? … | topic | picture`, then `+ right || why` and three `- wrong || why`), `match`, `order`, and sources as `[code]` from
`../notes/sources.txt`. Only these are different:

```
=== heart:holiday | 18                   the simulator case and the minutes it takes. No id, name, level or group: they come from the case
@patient                                 the page of the patient, from ../patients/<sim>.txt
find: Thyroid hormone (TSH) | Normal | Too much thyroid hormone drives the heart day and night …
                                         one finding: what is checked | in this patient | why it is checked and what it changes.
                                         Lines that follow each other make the pages "What you check, and why"; more than four are
                                         split into pages "1 of 2", "2 of 2", each with its own picture
@alike What else makes a young heart race? | pictures
dx: Name | what gives it away | why      one look-alike (at least four; "! Name" marks one that must not be missed). The page shows a
                                         table, and the matching task after it is made from the same lines
settle: What settles it.                 one sentence under the table
trap: The mistake that is made here.     one sentence under the table
>> Put his weekend in the right order | How it happens | picture
                                         an ordering task made from the titles of the pages of this stage (three to six pages)
@bank                                    the questions of the simulator's exam about this problem (../bank-map.txt)
@bank | picture;picture                  the same, with these neutral pictures in turn in place of the picture of the problem
```

## Rules

- A case teaches what the other cases do not: why it happens in this patient, what these numbers mean, what helps this patient and
  why. For what is the same everywhere (how a shock is given, how a pacemaker is set) link to the skill lesson.
- A picture stands in one or two cases of a simulator, not in all of them. Pictures of the patient's own EKG are `x:leads/<case>-<leads>`.
- An exam question may be asked in one written case only. `../bank-map.txt` shows which cases share a question; leave `@bank` out
  where another written case of the group already asks it.
- Stage names are short (about 24 letters): a phone shows the name of the open stage beside the numbers of the others.
- A question (`? …`) is plain text. The right answer is not the longest one, and no picture or caption gives it away.
- Numbers need a source that was read (`[code]`). Clinical names are written out with their short form and their unit where a page
  first uses them: `python3 tools/institution/names_check.py` must say "0 to fix".
- After a change: `node tools/institution/build.mjs`, new `?v=` stamps for `institution/skills.js` and `institution/know.js`
  (`python3 tools/check_stamps.py` must say 0 stale), `node tools/quiz_check.mjs`, and `npm test` in `accounts`.
- `photo: heart/img/lyme.jpg | what it shows | credit | link to the original` puts a real photo between the paragraphs of a page. Only photos with a free license that stand in a simulator's `img` folder.
