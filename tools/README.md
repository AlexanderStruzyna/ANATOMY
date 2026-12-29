# Model packing (faster loading)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Each simulator's 3D model `.bin` also ships as a `.mpk` file: the same data coded with meshoptimizer and gzipped,

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
about half the download. `meshpack.js` (copied into each simulator folder) unpacks it in the browser into a buffer with

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
the exact `.bin` layout, so each simulator's parser is unchanged. If the `.mpk` is missing or fails, the page falls back to

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
the `.bin`, then to the packed `*bin.js`. Positions keep 14 of 16 bits per part (invisible).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
After changing a `.bin`, rebuild its `.mpk` (the script checks the result against the `.bin`):

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
    cd tools && npm i meshoptimizer@1.3.0

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
    node meshpack.mjs ../heart heart.bin          # writes ../heart/heart.mpk

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
    node meshpack.mjs --lib                        # only if meshpack-src.js changed; then copy meshpack.js to each sim

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Then bump the `?v=` on the `.mpk` in both the sim's `core.js` and the preload link in its `index.html`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Organ parts explorer (organparts.js)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Root `organparts.js` (copied into each sim folder; brain uses `../`) adds the 🔬 Parts button/panel and an entry in the

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Simulators menu. Data per sim: `components.js` (organs → groups → parts with description, function, clinical note and an

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
optional Commons image search), `partsimg.js` (images fetched by `tools/partsimg/fetch.py`, Wikimedia Commons, slow because

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
of rate limits) and `partsreuse.js` (parts linked to images the sim already ships: edit `tools/partsimg/reuse-map.json`,

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
run `node tools/partsimg/reuse.mjs <sim>`; MSK pictures are single files in `musculoskeletal/img/oi`, so the old sprite cropper `tools/partsimg/oicrop.py` is no longer needed. Check a picture's license in the article record, `license_code` in the PMC open-data bucket: only CC BY, CC BY-SA and CC0).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
After editing organparts.js copy it into every sim folder and bump its `?v=`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Forgiving search (smartfind.js)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Root `smartfind.js` (copied into each sim folder; brain uses `../`) defines `window.SMARTFIND`, loaded by a plain

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`<script>` at the end of each `<head>`. Every search box uses it: typos, partial words, British/US spelling, joined words

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
("footdrop"), ~1,400 abbreviations/lay terms/synonyms (two-way `SYN` lines) and drug-class shorthands (one-way `MORE`).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`SMARTFIND.rank(q, items, textOf, nameOf)` returns best matches first (`.partial`/`.fuzzy` when nothing matched exactly);

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`SMARTFIND.test(q, text)` is the drop-in for `text.toLowerCase().includes(q)`. After editing it, copy it into every sim

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
folder. Add new synonyms as a `SYN` line (all words in a line mean the same thing) and keep hyper/hypo forms on separate lines.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Home page search and case counts (homefind.js)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`index.html` loads `caseindex.js` (every simulator's cases) and, the first time someone types, `findindex.js` (every

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
simulator's Anatomy and physiology topics and parts, and the names of the parts in its 3D model). `homefind.js` fills in

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
the case counts and runs the search with smartfind.js. Rebuild both indexes after adding cases or parts:

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`python3 -m http.server 8765 & NODE_PATH=$(npm root -g) node tools/crosslink/build-index.js`. Links: a case opens with

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`?case=<id>` (skeletal `#<id>`); a structure with `?part=<topic>|<part>` or `?find=<3D part name>`, handled by root

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`deeplink.js` (loaded by every simulator).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Start here tour (guide.js)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Root `guide.js` holds a tour per simulator (TOURS, keyed by folder); copy it into every simulator folder except the

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
brain, which loads `../guide.js`. Tab names and order are the same everywhere: Explore, Cases, (Clinical), the

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
simulator's own tabs, 🎯 Treat, Meds, Questions, About.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Insertion cutaways: view in body, What / Why / How / When / Complications

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Root `cutaway.js` + `cutlib.js` + `cutlib2.js` are copied into nine sim folders (the kidney sim has its own `renal/cutaway.js`

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
+ `cutspecs.js`). These root files are shared by all ten and loaded from the root, so they are NOT copied:

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `cutbody.js` zooms out of the close-up into a whole body. Sites, device paths and labels per scene: `cutsites.js`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `cutfx.js` draws the tabs and plays the complication animations. Text and animation recipes per scene: `cutwhy.js`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `cutbody.mpk` / `cutbody.json` are the body model, built from the other simulators' models: `cd tools && node cutbody/build.mjs`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
A new cutaway scene needs an entry in `cutsites.js` and one in `cutwhy.js` (kidney keys start with `k:`); without them the

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
cutaway still works, only without the body view or the tabs. After an edit bump every `?v=` on these files.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Surgery simulator (surgery/)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Deeper layer: `surgery/deep.js` holds, per operation id, the pathophysiology chain (`p`), physiology on the table (`ph`), key anatomy (`an`), technique (`te`) and trouble on the table (`ba`). Every operation needs an entry. `opslib.js` adds fixed named vessels and nerves to a field (table `X` in `OP`); only add lines for structures that do not move during that operation, because center lines do not follow retracted organs.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Models: `cd tools && npm i meshoptimizer@1.3.0 && node surgery/build.mjs` (packs `skin, belly, pelvis, chest, neck, head, spine, leg, arm` +

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`parts.json`, `lines.json`). All parts share the BodyParts3D body coordinates in cm.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `stage.js` engine: opens the body wall layer by layer, moves soft tissue with handles, cuts parts, drapes, scope view, labels.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  The format of an operation is written at the top of the file.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `tissue.js` wet tissue shader, `tools3d.js` instrument shapes, `opslib.js` shared layers and steps.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `ops1.js` to `ops12.js` the operations (spine: `ops5.js`, `ops7.js`, `ops10.js` neck, `ops11.js` mid back, `ops12.js` low back; these share the `SPINEKIT` helpers in `ops10.js` and load in that order). Every step is a function of its time 0 to 1, so it can be dragged both ways.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `cases.js` patient, decisions and complications per operation; `instruments.js` instrument guide; `pinfo.js` structure cards;

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  `qx.js` exam questions; `ui.js` the page.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`notes.js` holds extra technical detail for single steps, keyed by operation id and step title (shown under the step as "In detail"). New operations should carry that level of detail in the step text itself, as in `ops7.js`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Direction arguments `d` are in field coordinates [right, up, toward the surgeon], not body coordinates. A part takes at most two box or plane cuts. A state key `vis.<part>` between 0 and 1 draws that part see-through (used to show a cage inside the disk space).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
A tool moves with every soft handle at its place. Give the operation `ton`, or a step `on`, the key of a part so tools follow only the handles that move that part.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
A new operation needs an entry in an `ops*.js` file and one in `cases.js`. Then run `node tools/crosslink/build-index.js surgery`

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
and update the count on the home page card.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
### Surgery simulator: instruments and tissue

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Three checks live in `tools/surgery/` and run inside a Playwright page that loads `surgery/stage.js` with every ops file: `toolcheck.js` (shafts passing through tissue), `toolvisible.js` (tool tips off screen or hidden from the step camera) and `toolfix-gen.js`, which writes `surgery/toolfix.js`. That file moves a buried or hidden tool tip onto the surface the step camera sees. Regenerate it, with an empty `toolfix.js` in place, after changing an operation's steps, cameras or anatomy, and bump its `?v=` stamp. After that run `tooldir-gen.js` (mode `fix`) and `tooldir-merge.py`: for five moments of each instrument's use they cast a ray along the shaft against the deformed organs (`Stage.solid`), and where it runs through an organ, or within 0.45 cm of another instrument, they pick the nearest clear direction and store it as numbers 16 to 30 of that tool's entry. A tip buried 0.8 to 2 cm is lifted to the surface. In mode `measure` the same script only counts what is left.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
### Surgery simulator: cutaway

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`surgery/cutview.js` (class `CutView`, used through `Stage.setCut(mode, off)`) draws a solid slice across or along the incision at any step. It clips every tissue material with one plane, fills each cut structure by stencil (hollow classes get a wall and a lumen from the `WALL` and `FILL` tables), and draws skin, fat, muscle band and filling from the outline of the body surface. Structures of the region that the operation does not show are taken from the packs as cut faces only. Per operation, `cut:{no:/regex/, wall:{key:[thickness, color]}, fill:{...}}` in the `OP` entry overrides what is drawn. Each cut face is a quad sized to its own section, which keeps weak graphics cards fast; structures that move with soft handles get a wider margin.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
### Surgery simulator: tissue reacting to instruments

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`stage.js` passes up to four contact points per frame to the tissue shader (`G.uTc` centre and reach, `G.uTv` push or lift and kind). By instrument kind the tissue dents (suction, retractors), rises into the jaws (forceps, graspers), blanches (clamps, staplers) or darkens (cautery), and a pushing tip sinks with the dent. `S.noTouch = 1` turns it off for a side-by-side check.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Skin, eyes, ears, nose and throat simulator (senses/)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `stage.js` shows one model at a time. Models: `eye.js`, `ear.js`, `throat.js`, `face.js` (skull from `../surgery/head.mpk`), `skin.js`, `body.js`. Each exports `build()` with numeric states (`def`), `set`, `tick`, named label points (`anc`) and views (`cams`).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Cases: `cases-eye.js`, `cases-ent.js`, `cases-skin.js`. A step names the model `m`, the view `cam`, state changes `s` (they add up on the same model; `prop` does not carry over) and labels `lb: [[text, point]]`. A label is dropped when its point is outside the view, so check each new step.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `images.js` + `img/`: real photos per case, `[file, caption, credit, page, license, short name]`; run `node tools/refs/build.mjs` after adding some.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `body.js`: one skin scan reshaped by `who` in the case's `base` (man, woman, child, teen, heavy, old), plus `top` (1 sports top, 2 T-shirt), `hair` color and `cut` (1 short, 2 long, 3 fringe). Painting uses the resting shape (`p0`), so rashes follow the body.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Real meshes live in `senses/m/*.mpk` (`face`, `skull`, `fig`, `ear`; index `parts.json`). `kit.js` `pack(name)` loads one as `{part: geometry}` with baked shading (`ao`) and optional vertex color. `tissue()` is the shared wet-tissue material (mottling, bump, glow at grazing angles; `hook` adds shader code), `skinM()` paints lips, brows, hair and up to 6 spots on the real head, `head()` gives the real head with eyeballs. `throat.js`, `face.js`, `ear.js` and `body.js` build on these; `build()` may be async and may return `view(name)`, which `stage.js` calls when the view changes.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- The packs were made with Blender (bpy) and numpy from BodyParts3D and Z-Anatomy (no NC parts): the ear block is a sculpted distance field (marching cubes) around the real skull base. Scripts are kept outside the repo in the project files folder `senses-mesh-pipeline/`. After changing a pack, bump `?v=` in `kit.js` `pack()`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `info.js`: part cards, healthy lessons, labels per view. `qx.js`: questions. Differentials: `tools/ddx/src/senses.txt`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- After adding cases: `node tools/crosslink/build-index.js senses`, `node tools/ddx/build.js`, update the home card count.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Case builder (casebuild.js + `<sim>/buildkit*.js`)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
"🧱 Build a case" unfolds inside the Cases tab (never a pop-up). The shared part is `casebuild.js` (form, the reader

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
for loosely typed descriptions, the patient, the result box with reports, cutaway and patient notes, `?build=` links).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Each simulator adds:

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `<sim>/buildkit.js`: sets `window.CASEBUILD_KIT = {title, intro, examples, fields(spec), fit, name, make, reports, cut, notes}`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  `make()` returns a case in that simulator's OWN case format, so the 3D model, Step by step, the monitor and the

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  treatments follow it with no special code. The header of `casebuild.js` lists the field types.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- a hook in its `ui.js`: `window.__simBuild = {put(case), load(id), cur(), list(), ready()}`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- in `index.html`: the kit scripts, then `../casebuild.js` with `data-sim`, `data-pane`, `data-before`, `data-title`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Vascular: `buildkit.js` (operations, closures, complications, vessel problems, all the text), `wound.js` (incisions and

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
closures drawn on the skin from a case's `wounds` list), `buildkit2.js` (picture drawing: CT slices, duplex, X-ray),

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`buildkit3.js` (cutaways), `buildkit4.js` (report text). A case with `wounds` is shown on solid skin with nothing under

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
it (`S.woundOn` in core.js, `window.__anat3dCover` for anat3d.js).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Check after any change: `/mnt/project-files/case-tools/build-sweep.js <sim> all` builds every combination the form offers,

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
runs every report and cutaway drawing and prints text with `undefined`/`NaN`, marks off the picture and page errors.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`build-gallery.js <sim> <out> <list.json>` saves the pictures of chosen builds for looking at.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
### Other simulators: casekit.js (a build rides on an existing case)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Every simulator except vascular uses the small engine `casekit.js`: `CaseKit.define({title, intro, examples, native(x, sum),

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
what: {key: {n, al, side, f, calc, base, title, story, find, plan, pearl, patch, reports, cut}}})`. A build names one of the

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
simulator's own cases as `base` and returns `patch`, the fields to change (vital signs, the 3D state, the diagnosis

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
flags). `casebuild.js` changes them in place and puts them back when another case is opened (`loadCase` calls

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`window.__cbLeave()`), so Step by step, treatments and the differential of the base case keep working. The simulator

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
hook is `window.__simBuild = {ready(), get(id), cur(), list(), load(id)}`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Shared pictures: `caseimg.js` (CT, duplex, limb X-ray, head) and `caseimg2.js` (`cxr` chest X-ray, `ecg` 12-lead from

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
rhythm, rate and ST changes, `echo`). `CaseKit.pic(kind, seed, draw, opts)` returns `{draw, A, ratio, M}`: `M('anchor',

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
name, text)` makes a numbered mark at an anchor point the drawing returned. Kits: `heart/buildkit*.js` (heart attack,

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
tamponade, heart failure, valves, rhythms, potassium, lung clot, after heart surgery), `lungs/buildkit*.js` (pneumothorax,

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
effusion, pneumonia, ARDS, asthma and COPD). Check with `/mnt/project-files/case-tools/build-sweep.js <sim> all`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
### Brain: non-injury builder

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`brain-sim/nibuild.js` (loaded after `mixui.js`) adds a second builder under the injury builder in the Cases tab: 10 problems (7 tumors, bacterial meningitis, HSV encephalitis, acute hydrocephalus) at 3 stages. A build calls `start()` with the engine's own preset (found by id in `PRE`) and `setT()` to the stage; lesion places are fixed by the engine. Link `?nib=<problem>.<0-2>`, test hook `window.NIBUILD`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Whole-patient simulator (whole/)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Many problems in one body. Nothing in a case is scripted: a case is only a patient plus a list of problems, and everything shown is worked out from that.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `engine.js`: one shared physiology (`WB.start`, `WB.run`, `WB.give`, `WB.stop`): blood volume, heart, vessels, lungs, skull, kidneys, clotting, temperature. Plain script, also runs in node.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `shots.js`: the picture for each step. `SHOT[treatmentId]` = camera, layers, hidden parts and labels for that treatment or test; `PV` = side-specific views for problems; a repeated picture is turned to a new angle (`turn`). `ui.js` `reveal()` then makes see-through any solid part between the camera and a label's target (`Stage.hits`), ends each label on the visible surface (`Stage.surf`), takes devices off the picture when they cover the target, and drops a label whose target cannot be seen. A new treatment should get a `SHOT` entry.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `scan.js` and `tests.js`: test pictures made from the patient's own 3D body at that step (`xray` adds a density per tissue; `ct` fills every part where a plane cuts it, by stencil), the "How to read it" text per test (`READ`), the lab table, and the list of pictures per test (`pictures`). A new imaging test needs a branch in `pictures` and its id in `hasPictures`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `more.js`: `MORE[treatmentId] = [how it is done, what to watch for]`, shown on treatment steps. `capFor` in fx.js draws the level surface of a blood collection (stencil cap); lesion kind `crack` paints fracture lines (w 1 = a line across at the lesion's x, w 2 = a network).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `moreinfo.js`: the ⓘ More info text and the list of cutaway scenes for every treatment, test (`TX`) and problem (`PB`); `scenes.js` loads a scene from the other simulators only when it is tapped. A new treatment or problem needs an entry in `moreinfo.js`, a new scene a line in `SCN` or `CUTN`; `node tools/whole/checkscenes.mjs` checks both. `cutaway.js`, `cutlib.js` and `cutlib2.js` in this folder are the shared copies.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- The bar `#narg` over the step player moves the text box up and down (`boxSet` in `ui.js`). The travel bar is the shared `../bodyctl.js`, driven through `window.__simAd` in `ui.js`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `lib-comp.js` (loaded after `tx.js`): complications of heart failure, diabetes and kidney failure and of their devices (ICD, CRT pacemaker, CRRT). It adds problems, the treatments they need and system rules in one file; device `gen` in `fx.js` draws the generator and leads.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `lib-trauma.js`, `lib-med.js`: the problems (`WB.P`, added with `add(id, {...})`): names, aliases for the builder, options, `init`, `fx` (what it does to the shared numbers each step), `vis` (what is drawn on the body), `view`, labels, findings, tests, and `tx` = `[[treatment id, phase 0-4, note]]`. `chronic: 1` marks a long-term condition.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `tx.js`: treatments and tests (`WB.T`): effects, duration, devices drawn, `warn(s)` for this patient.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `sim.js`: `WB.RULES` (system to system interactions, each with a test on the state), `WB.no` / `WB.unneeded` (when a usual treatment is wrong or not needed in this patient), `WB.plan`, `WB.walk(case)` (the ideal plan run through the engine: the steps of Step by step), `WB.scene(s)` (state to pictures).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `cases.js`: `WB.CASES` `{id, g, n, pt, who, hx, pr, t}` and `WB.GROUPS`. Adding a case = adding one entry; check it with a node sweep (walk every case, no arrest, no NaN).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `body.js` (tissue shaders), `stage.js` (scene, views, layers, labels, picking), `fx.js` (injuries, blood, air, devices), `monitor.js` (bedside monitor), `ui.js` (page, cases, step player), `ui2.js` (Explore, Build, Systems map, Treat, About), `info.js` (part cards), `qx.js` (questions).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Body model: `node tools/whole/build.mjs` writes `whole/body.mpk` + `body.json` from the BodyParts3D meshes (89 parts). Coordinates are cm, y up, +x is the patient's LEFT.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Stage is padded on the right for the monitor (`S.pad(px)`); on phones the monitor is a strip of numbers on top.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- After adding cases: `node tools/crosslink/build-index.js whole`, update the home card count.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Step by step scenes per case (casescn.js)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Blood, digestive, endocrine and renal pick the "What goes wrong" pictures and the "Inside the cells" treatment from the table in `casescn.js` (format in its header), or from the case's own `sc`. A case with no line gets a drawn mechanism picture and no scene. Add a line for each new case, and use the star only when the scene's treatment is right for that case.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Heart step by step: one picture and one 3D view per step

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `heart/walkmap.js` holds `H.prog` (the scene for each stage of every case, same order as `course` in the study files), `TX` (scenes for single treatments) and the 3D views (`S`, `POOL`). `H.assign` gives every step a view that the walkthrough has not used yet.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Scenes are drawn in `heart/walkheart8.js`, `walkheart9.js` and `walkheart10.js` (names end in 8). `H.mgmt` in walkmap.js covers cases that have general management and no single treatment. No heart case should end on `tx_generic`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Lungs: `lungs/walklung10.js` has scenes for single treatments; `LUNG7.own['case:treatment']` gives one case its own picture. A new heart case with a `course` needs one line in `H.prog`; without it the stages fall back to the four-chamber picture.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Animations whose rate changes while they play must use `G.turn(key, turnsPerSecond)`. Never write `(G.t * rate) % 1`: when the rate changes, every beat since the window opened is replayed at once and the heart seems to race.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
### senses/tex/ (photo surfaces, 2026-12-28)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`senses/tex/*.jpg` are real photographs used as surfaces: `fundus.jpg` (retina, Mikael Häggström, CC0), `iris.jpg`

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
(gray structure map from "Eye I", Thomas Tolkien, CC BY 2.0), `skin.jpg` (seamless skin relief tile, "Human Skin", CC0),

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`dermis.jpg` and `epi.jpg` (mirror tiles cut from "Histology of collagen of skin - low magnification", Mikael Häggström,

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
CC0). `kit.js` loads them with `tex()`, `img()` and `texI()`; `tissue({det})` samples the skin tile on three planes so it

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
needs no UVs. The fundus picture is placed so the optic disc sits on the model's nerve head (629, 512 in a 1024 canvas).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
`stage.js` gives every model soft shadows (off in light mode); a mesh opts out with `userData.noShadow`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Only CC BY, CC BY-SA or CC0 pictures; credit them in the About text (`ui.js`) and in `references.html`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Version stamps (`?v=`)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
Browsers keep every stamped file, so a changed file needs a new stamp everywhere it is asked for, and so does every module that imports it. If only `core.js` gets a new stamp, a returning visitor runs two copies of it and the simulator stops ("Cannot read properties of null"). After changing a module, run `python3 stamp.py <new number>` in the simulator's folder, then `python3 tools/check_stamps.py` from the root: it lists files that changed but kept their old stamp.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Questions: a reason for every choice (tools/quiz_check.mjs)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- After a wrong pick the student reads why that choice is not the best answer, without being told the right one. After the right pick they read why it is right. `../deal.js` does this for every quiz (`QPICK` for one question, `QREVIEW` for the list at the end); do not build another one.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- So every wrong choice needs a reason of its own: a short full sentence in plain words that never names the right answer. Where it goes: `<sim>/qx.js` 5th element `{1:…, 2:…, 3:…}`; `qbank.js` of digestive, renal, vascular 5th element `[…3]`, of endocrine and reproductive `ww:[…3]`; `musculoskeletal/quizbank.js` `w:[[choice, reason]…]`; `nervous-system/quiz.js` the same as 4th element; questions in nerve cases `w:[…4]` in the order of `a`, `''` at the right one; brain quiz (`index.html`, `cases*.js`, `mixlab.js`) 6th element `[…3]`; lessons: `tools/institution/skills/README.md`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Run `node tools/quiz_check.mjs` after changing questions. It lists choices without a reason and reasons that name the right answer.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Add new questions at the END of a bank, and do not reword a question or its right answer: saved answers point to them.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.


Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
## Bones: cuts, implants, casts and repairs (musculoskeletal/)

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
The bones simulator draws every treatment on the real model. Which file does what:

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `opening.js` `setWindow({...})`: the oval opening in skin and muscles over an injury. `bonecut.js`: bones cut open along the shaft or flat at any

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  place, with real cut faces (cortex, marrow, dead, dense, cyst, pus, crack spots) and callus. `cutcap.js` (root, shared with digestive and nerves) paints the faces.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `implants.js`: nails, plates, screws, spine rods, joint replacements, frames, binder, traction splint. `repairs.js`: tendon, ligament and

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  meniscus repairs, one entry per case. `struct.js`: drawn ligaments and menisci (bone geometry is INDEXED: read it with `soup()`).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `casts.js`: casts, splints, boots, slings and other garments, measured on the skin (`fromSkin` cuts a garment out of the skin itself).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  `pose.js`: bends an arm (sling, long cast) or a baby's legs (harness, hip cast) with everything worn on them. `aids.js`: braces, collars, IV pole,

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  drains, tablets, traction with weights, Pavlik harness. `stump.js`: amputation.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- `skin.mpk`: the whole skin, one closed surface at the detail of the original scan, with smooth neutral hips under the painted shorts. Built by

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  `tools/skin/bones.mjs` (its head tells how; put the numbers it prints into `SKIN` in `core.js`). `../head3d.js` lays ears, hair, brows, lashes, eyes

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  and nails on it and lets them follow when points of the skin move (`userData.base` = the unmoved points). A place that is no skin, such as

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  the shorts, is named to `../real3d.js` with `#define R3D_NOT <condition>`; `material.userData.open(shader)` cuts the hair open together with the skin.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Fields of a case (`scn-*.js`): `sect` (a flat cut with spots), `cut:['x', v]` (cut through the whole body), `open`, `wound`, `veil:[part, words]` (a part

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  stays see-through until the repair), `noLig`, `hide`, `eye`, `zoom`, `rodLevels`, `txReduce`, `txn` (own name and reason of a treatment).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- Words of the treatments: `txguide.js` (general), `txfit.js` (own name, reason and steps for one case). `guideOf()` in `ui.js` picks them, and

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
  the guided lessons read them through `window.__txGuide` (institution/drive.js).

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
- After any change: `python3 musculoskeletal/stamp.py <n>`, then `python3 tools/check_stamps.py`.

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.
