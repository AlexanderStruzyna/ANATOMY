# Longer texts beside the close-ups

The first version of these texts is in `../words/` (tool `../words.mjs`). This folder is the second layer and is put on top.
If you run `words.mjs` for a simulator, run `put.mjs` for it again, or the longer texts are gone.

One file for each simulator. `node tools/cellview/deeper/put.mjs <simulator>` writes the texts into `<simulator>/cellscn*.js`
(running it again changes nothing). After it run `node tools/institution/build.mjs`, because the lessons keep a copy.

    @scene-id
    0+ text added at the end of step 0          tx+ added to the treatment
    0= text that replaces step 0                tx= replaces the treatment
    0~ old words => new words                   tx~ the same in the treatment

` // ` starts a new paragraph, `*words*` are bold, `[[A|B;;1|2;;3|4]]` is a small table (first row = heading).

What a text needs: the name and unit of every value the picture shows, the normal range, what the value means for the patient,
the name of the treatment (never "the treatment"), and the reason behind each rule.

Sources belong in `../words/sources.lst` (tool `../srcs.mjs`): only sources that were opened.
