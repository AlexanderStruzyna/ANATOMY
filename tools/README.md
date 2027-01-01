# Model packing (faster loading)

Each simulator's 3D model `.bin` also ships as a `.mpk` file: the same data coded with meshoptimizer and gzipped,
about half the download. `meshpack.js` (copied into each simulator folder) unpacks it in the browser into a buffer with
the exact `.bin` layout, so each simulator's parser is unchanged. If the `.mpk` is missing or fails, the page falls back to
the `.bin`, then to the packed `*bin.js`. Positions keep 14 of 16 bits per part (invisible).

After changing a `.bin`, rebuild its `.mpk` (the script checks the result against the `.bin`):

    cd tools && npm i meshoptimizer@1.3.0
    node meshpack.mjs ../heart heart.bin          # writes ../heart/heart.mpk
    node meshpack.mjs --lib                        # only if meshpack-src.js changed; then copy meshpack.js to each sim

Then bump the `?v=` on the `.mpk` in both the sim's `core.js` and the preload link in its `index.html`.

Smaller still (heart, 2026-12-30: 2.0 instead of 2.7 MB with three times the shapes):

- `node meshsort.mjs ../heart heart.bin` puts triangles and points into the order the graphics chip likes best before packing (about 30 to 45 %
  less). Only for a model where no other file keeps point numbers; the heart hands over `flow/outer.bin` as well, which is sorted along.
  The tendon shares count points too, and the sorter carries them along (2026-12-30, every model is sorted now): `TEN=../fine/lungs.ten node
  meshsort.mjs ../lungs lungs.bin` (also renal, digestive, reproductive, endocrine) rewrites that file; the bones and nerves simulators share
  `musculoskeletal/tendon.js`, so sort the bones first with `PERMOUT=/tmp/perm.json TENJS=../musculoskeletal/tendon.js`, then the nerves with
  `PERMIN=/tmp/perm.json` (their muscles are the same meshes in the same order and get the same order). Then `STEP=0.001 node meshpack.mjs`,
  `node packjs.mjs` where a `*bin.js` copy exists, and new stamps on `.mpk`, `.bin`, `*bin.js`, `tendon.js` (both simulators) and `TENV` in
  real3d.js. The detailed shapes (`fine/`) find their part by its number of points and triangles and where it lies, so they need no change.
- `STEP=0.001 node meshpack.mjs ...` (in cm) drops position bits that are finer than that step, part by part.
- `unpackMesh(address | bytes, onProgress, expect)` also takes the packed bytes themselves, so `heart/heartbin.js` (the copy for a page opened
  without a server) is now the base64 of `heart.mpk`.

## Organ parts explorer (organparts.js)
Root `organparts.js` (copied into each sim folder; brain uses `../`) adds the 🔬 Parts button/panel and an entry in the
Simulators menu. Data per sim: `components.js` (organs → groups → parts with description, function, clinical note and an
optional Commons image search), `partsimg.js` (images fetched by `tools/partsimg/fetch.py`, Wikimedia Commons, slow because
of rate limits) and `partsreuse.js` (parts linked to images the sim already ships: edit `tools/partsimg/reuse-map.json`,
run `node tools/partsimg/reuse.mjs <sim>`; MSK pictures are single files in `musculoskeletal/img/oi`, so the old sprite cropper `tools/partsimg/oicrop.py` is no longer needed. Check a picture's license in the article record, `license_code` in the PMC open-data bucket: only CC BY, CC BY-SA and CC0).
After editing organparts.js copy it into every sim folder and bump its `?v=`.

## Forgiving search (smartfind.js)
Root `smartfind.js` (copied into each sim folder; brain uses `../`) defines `window.SMARTFIND`, loaded by a plain
`<script>` at the end of each `<head>`. Every search box uses it: typos, partial words, British/US spelling, joined words
("footdrop"), ~1,400 abbreviations/lay terms/synonyms (two-way `SYN` lines) and drug-class shorthands (one-way `MORE`).
`SMARTFIND.rank(q, items, textOf, nameOf)` returns best matches first (`.partial`/`.fuzzy` when nothing matched exactly);
`SMARTFIND.test(q, text)` is the drop-in for `text.toLowerCase().includes(q)`. After editing it, copy it into every sim
folder. Add new synonyms as a `SYN` line (all words in a line mean the same thing) and keep hyper/hypo forms on separate lines.

## Home page search and case counts (homefind.js)
`index.html` loads `caseindex.js` (every simulator's cases) and, the first time someone types, `findindex.js` (every
simulator's Anatomy and physiology topics and parts, and the names of the parts in its 3D model). `homefind.js` fills in
the case counts and runs the search with smartfind.js. Rebuild both indexes after adding cases or parts:
`python3 -m http.server 8765 & NODE_PATH=$(npm root -g) node tools/crosslink/build-index.js`. Links: a case opens with
`?case=<id>` (skeletal `#<id>`); a structure with `?part=<topic>|<part>` or `?find=<3D part name>`, handled by root
`deeplink.js` (loaded by every simulator).

## Start here tour (guide.js)
Root `guide.js` holds a tour per simulator (TOURS, keyed by folder); copy it into every simulator folder except the
brain, which loads `../guide.js`. Tab names and order are the same everywhere: Explore, Cases, (Clinical), the
simulator's own tabs, 🎯 Treat, Meds, Questions, About.

## Insertion cutaways: view in body, What / Why / How / When / Complications
Root `cutaway.js` + `cutlib.js` + `cutlib2.js` are copied into nine sim folders (the kidney sim has its own `renal/cutaway.js`
+ `cutspecs.js`). These root files are shared by all ten and loaded from the root, so they are NOT copied:

- `cutbody.js` zooms out of the close-up into a whole body. Sites, device paths and labels per scene: `cutsites.js`.
- `cutfx.js` draws the tabs and plays the complication animations. Text and animation recipes per scene: `cutwhy.js`.
- `cutbody.mpk` / `cutbody.json` are the body model, built from the other simulators' models: `cd tools && node cutbody/build.mjs`.

A new cutaway scene needs an entry in `cutsites.js` and one in `cutwhy.js` (kidney keys start with `k:`); without them the
cutaway still works, only without the body view or the tabs. After an edit bump every `?v=` on these files.

## Surgery simulator (surgery/)

Deeper layer: `surgery/deep.js` holds, per operation id, the pathophysiology chain (`p`), physiology on the table (`ph`), key anatomy (`an`), technique (`te`) and trouble on the table (`ba`). Every operation needs an entry. `opslib.js` adds fixed named vessels and nerves to a field (table `X` in `OP`); only add lines for structures that do not move during that operation, because center lines do not follow retracted organs.

Models: `cd tools && npm i meshoptimizer@1.3.0 && node surgery/build.mjs` (packs `skin, belly, pelvis, chest, neck, head, spine, leg, arm` +
`parts.json`, `lines.json`). All parts share the BodyParts3D body coordinates in cm.

- `stage.js` engine: opens the body wall layer by layer, moves soft tissue with handles, cuts parts, drapes, scope view, labels.
  The format of an operation is written at the top of the file.
- `tissue.js` wet tissue shader, `tools3d.js` instrument shapes, `opslib.js` shared layers and steps.
- `ops1.js` to `ops12.js` the operations (spine: `ops5.js`, `ops7.js`, `ops10.js` neck, `ops11.js` mid back, `ops12.js` low back; these share the `SPINEKIT` helpers in `ops10.js` and load in that order). Every step is a function of its time 0 to 1, so it can be dragged both ways.
- `cases.js` patient, decisions and complications per operation; `instruments.js` instrument guide; `pinfo.js` structure cards;
  `qx.js` exam questions; `ui.js` the page.

`notes.js` holds extra technical detail for single steps, keyed by operation id and step title (shown under the step as "In detail"). New operations should carry that level of detail in the step text itself, as in `ops7.js`.

Direction arguments `d` are in field coordinates [right, up, toward the surgeon], not body coordinates. A part takes at most two box or plane cuts. A state key `vis.<part>` between 0 and 1 draws that part see-through (used to show a cage inside the disk space).

A tool moves with every soft handle at its place. Give the operation `ton`, or a step `on`, the key of a part so tools follow only the handles that move that part.

A new operation needs an entry in an `ops*.js` file and one in `cases.js`. Then run `node tools/crosslink/build-index.js surgery`
and update the count on the home page card.


### Surgery simulator: instruments and tissue
Three checks live in `tools/surgery/` and run inside a Playwright page that loads `surgery/stage.js` with every ops file: `toolcheck.js` (shafts passing through tissue), `toolvisible.js` (tool tips off screen or hidden from the step camera) and `toolfix-gen.js`, which writes `surgery/toolfix.js`. That file moves a buried or hidden tool tip onto the surface the step camera sees. Regenerate it, with an empty `toolfix.js` in place, after changing an operation's steps, cameras or anatomy, and bump its `?v=` stamp. After that run `tooldir-gen.js` (mode `fix`) and `tooldir-merge.py`: for five moments of each instrument's use they cast a ray along the shaft against the deformed organs (`Stage.solid`), and where it runs through an organ, or within 0.45 cm of another instrument, they pick the nearest clear direction and store it as numbers 16 to 30 of that tool's entry. A tip buried 0.8 to 2 cm is lifted to the surface. In mode `measure` the same script only counts what is left.

### Surgery simulator: cutaway
`surgery/cutview.js` (class `CutView`, used through `Stage.setCut(mode, off)`) draws a solid slice across or along the incision at any step. It clips every tissue material with one plane, fills each cut structure by stencil (hollow classes get a wall and a lumen from the `WALL` and `FILL` tables), and draws skin, fat, muscle band and filling from the outline of the body surface. Structures of the region that the operation does not show are taken from the packs as cut faces only. Per operation, `cut:{no:/regex/, wall:{key:[thickness, color]}, fill:{...}}` in the `OP` entry overrides what is drawn. Each cut face is a quad sized to its own section, which keeps weak graphics cards fast; structures that move with soft handles get a wider margin.

### Surgery simulator: tissue reacting to instruments
`stage.js` passes up to four contact points per frame to the tissue shader (`G.uTc` centre and reach, `G.uTv` push or lift and kind). By instrument kind the tissue dents (suction, retractors), rises into the jaws (forceps, graspers), blanches (clamps, staplers) or darkens (cautery), and a pushing tip sinks with the dent. `S.noTouch = 1` turns it off for a side-by-side check.

## Skin, eyes, ears, nose and throat simulator (senses/)
- `stage.js` shows one model at a time. Models: `eye.js`, `ear.js`, `throat.js`, `face.js` (skull from `../surgery/head.mpk`), `skin.js`, `body.js`. Each exports `build()` with numeric states (`def`), `set`, `tick`, named label points (`anc`) and views (`cams`).
- Cases: `cases-eye.js`, `cases-ent.js`, `cases-skin.js`. A step names the model `m`, the view `cam`, state changes `s` (they add up on the same model; `prop` does not carry over) and labels `lb: [[text, point]]`. A label is dropped when its point is outside the view, so check each new step.
- `images.js` + `img/`: real photos per case, `[file, caption, credit, page, license, short name]`; run `node tools/refs/build.mjs` after adding some.
- `body.js`: one skin scan reshaped by `who` in the case's `base` (man, woman, child, teen, heavy, old), plus `top` (1 sports top, 2 T-shirt), `hair` color and `cut` (1 short, 2 long, 3 fringe). Painting uses the resting shape (`p0`), so rashes follow the body.
- Real meshes live in `senses/m/*.mpk` (`face`, `skull`, `fig`, `ear`; index `parts.json`). `kit.js` `pack(name)` loads one as `{part: geometry}` with baked shading (`ao`) and optional vertex color. `tissue()` is the shared wet-tissue material (mottling, bump, glow at grazing angles; `hook` adds shader code), `skinM()` paints lips, brows, hair and up to 6 spots on the real head, `head()` gives the real head with eyeballs. `throat.js`, `face.js`, `ear.js` and `body.js` build on these; `build()` may be async and may return `view(name)`, which `stage.js` calls when the view changes.
- The packs were made with Blender (bpy) and numpy from BodyParts3D and Z-Anatomy (no NC parts): the ear block is a sculpted distance field (marching cubes) around the real skull base. Scripts are kept outside the repo in the project files folder `senses-mesh-pipeline/`. After changing a pack, bump `?v=` in `kit.js` `pack()`.
- `info.js`: part cards, healthy lessons, labels per view. `qx.js`: questions. Differentials: `tools/ddx/src/senses.txt`.
- After adding cases: `node tools/crosslink/build-index.js senses`, `node tools/ddx/build.js`, update the home card count.

## Case builder (casebuild.js + `<sim>/buildkit*.js`)

"🧱 Build a case" unfolds inside the Cases tab (never a pop-up). The shared part is `casebuild.js` (form, the reader
for loosely typed descriptions, the patient, the result box with reports, cutaway and patient notes, `?build=` links).
Each simulator adds:

- `<sim>/buildkit.js`: sets `window.CASEBUILD_KIT = {title, intro, examples, fields(spec), fit, name, make, reports, cut, notes}`.
  `make()` returns a case in that simulator's OWN case format, so the 3D model, Step by step, the monitor and the
  treatments follow it with no special code. The header of `casebuild.js` lists the field types.
- a hook in its `ui.js`: `window.__simBuild = {put(case), load(id), cur(), list(), ready()}`.
- in `index.html`: the kit scripts, then `../casebuild.js` with `data-sim`, `data-pane`, `data-before`, `data-title`.

Vascular: `buildkit.js` (operations, closures, complications, vessel problems, all the text), `wound.js` (incisions and
closures drawn on the skin from a case's `wounds` list), `buildkit2.js` (picture drawing: CT slices, duplex, X-ray),
`buildkit3.js` (cutaways), `buildkit4.js` (report text). A case with `wounds` is shown on solid skin with nothing under
it (`S.woundOn` in core.js, `window.__anat3dCover` for anat3d.js).

Check after any change: `/mnt/project-files/case-tools/build-sweep.js <sim> all` builds every combination the form offers,
runs every report and cutaway drawing and prints text with `undefined`/`NaN`, marks off the picture and page errors.
`build-gallery.js <sim> <out> <list.json>` saves the pictures of chosen builds for looking at.

### Other simulators: casekit.js (a build rides on an existing case)

Every simulator except vascular uses the small engine `casekit.js`: `CaseKit.define({title, intro, examples, native(x, sum),
what: {key: {n, al, side, f, calc, base, title, story, find, plan, pearl, patch, reports, cut}}})`. A build names one of the
simulator's own cases as `base` and returns `patch`, the fields to change (vital signs, the 3D state, the diagnosis
flags). `casebuild.js` changes them in place and puts them back when another case is opened (`loadCase` calls
`window.__cbLeave()`), so Step by step, treatments and the differential of the base case keep working. The simulator
hook is `window.__simBuild = {ready(), get(id), cur(), list(), load(id)}`.

Shared pictures: `caseimg.js` (CT, duplex, limb X-ray, head) and `caseimg2.js` (`cxr` chest X-ray, `ecg` 12-lead from
rhythm, rate and ST changes, `echo`). `CaseKit.pic(kind, seed, draw, opts)` returns `{draw, A, ratio, M}`: `M('anchor',
name, text)` makes a numbered mark at an anchor point the drawing returned. Kits: `heart/buildkit*.js` (heart attack,
tamponade, heart failure, valves, rhythms, potassium, lung clot, after heart surgery), `lungs/buildkit*.js` (pneumothorax,
effusion, pneumonia, ARDS, asthma and COPD). Check with `/mnt/project-files/case-tools/build-sweep.js <sim> all`.


### Brain: non-injury builder
`brain-sim/nibuild.js` (loaded after `mixui.js`) adds a second builder under the injury builder in the Cases tab: 10 problems (7 tumors, bacterial meningitis, HSV encephalitis, acute hydrocephalus) at 3 stages. A build calls `start()` with the engine's own preset (found by id in `PRE`) and `setT()` to the stage; lesion places are fixed by the engine. Link `?nib=<problem>.<0-2>`, test hook `window.NIBUILD`.

## Whole-patient simulator (whole/)
Many problems in one body. Nothing in a case is scripted: a case is only a patient plus a list of problems, and everything shown is worked out from that.
- `engine.js`: one shared physiology (`WB.start`, `WB.run`, `WB.give`, `WB.stop`): blood volume, heart, vessels, lungs, skull, kidneys, clotting, temperature. Plain script, also runs in node.
- `shots.js`: the picture for each step. `SHOT[treatmentId]` = camera, layers, hidden parts and labels for that treatment or test; `PV` = side-specific views for problems; a repeated picture is turned to a new angle (`turn`). `ui.js` `reveal()` then makes see-through any solid part between the camera and a label's target (`Stage.hits`), ends each label on the visible surface (`Stage.surf`), takes devices off the picture when they cover the target, and drops a label whose target cannot be seen. A new treatment should get a `SHOT` entry.
- `scan.js` and `tests.js`: test pictures made from the patient's own 3D body at that step (`xray` adds a density per tissue; `ct` fills every part where a plane cuts it, by stencil), the "How to read it" text per test (`READ`), the lab table, and the list of pictures per test (`pictures`). A new imaging test needs a branch in `pictures` and its id in `hasPictures`.
- `more.js`: `MORE[treatmentId] = [how it is done, what to watch for]`, shown on treatment steps. `capFor` in fx.js draws the level surface of a blood collection (stencil cap); lesion kind `crack` paints fracture lines (w 1 = a line across at the lesion's x, w 2 = a network).
- `moreinfo.js`: the ⓘ More info text and the list of cutaway scenes for every treatment, test (`TX`) and problem (`PB`); `scenes.js` loads a scene from the other simulators only when it is tapped. A new treatment or problem needs an entry in `moreinfo.js`, a new scene a line in `SCN` or `CUTN`; `node tools/whole/checkscenes.mjs` checks both. `cutaway.js`, `cutlib.js` and `cutlib2.js` in this folder are the shared copies.
- The bar `#narg` over the step player moves the text box up and down (`boxSet` in `ui.js`). The travel bar is the shared `../bodyctl.js`, driven through `window.__simAd` in `ui.js`.
- `lib-comp.js` (loaded after `tx.js`): complications of heart failure, diabetes and kidney failure and of their devices (ICD, CRT pacemaker, CRRT). It adds problems, the treatments they need and system rules in one file; device `gen` in `fx.js` draws the generator and leads.
- `lib-trauma.js`, `lib-med.js`: the problems (`WB.P`, added with `add(id, {...})`): names, aliases for the builder, options, `init`, `fx` (what it does to the shared numbers each step), `vis` (what is drawn on the body), `view`, labels, findings, tests, and `tx` = `[[treatment id, phase 0-4, note]]`. `chronic: 1` marks a long-term condition.
- `tx.js`: treatments and tests (`WB.T`): effects, duration, devices drawn, `warn(s)` for this patient.
- `sim.js`: `WB.RULES` (system to system interactions, each with a test on the state), `WB.no` / `WB.unneeded` (when a usual treatment is wrong or not needed in this patient), `WB.plan`, `WB.walk(case)` (the ideal plan run through the engine: the steps of Step by step), `WB.scene(s)` (state to pictures).
- `cases.js`: `WB.CASES` `{id, g, n, pt, who, hx, pr, t}` and `WB.GROUPS`. Adding a case = adding one entry; check it with a node sweep (walk every case, no arrest, no NaN).
- `body.js` (tissue shaders), `stage.js` (scene, views, layers, labels, picking), `fx.js` (injuries, blood, air, devices), `monitor.js` (bedside monitor), `ui.js` (page, cases, step player), `ui2.js` (Explore, Build, Systems map, Treat, About), `info.js` (part cards), `qx.js` (questions).
- Body model: `node tools/whole/build.mjs` writes `whole/body.mpk` + `body.json` from the BodyParts3D meshes (89 parts). Coordinates are cm, y up, +x is the patient's LEFT.
- Stage is padded on the right for the monitor (`S.pad(px)`); on phones the monitor is a strip of numbers on top.
- After adding cases: `node tools/crosslink/build-index.js whole`, update the home card count.

## Step by step scenes per case (casescn.js)
Blood, digestive, endocrine and renal pick the "What goes wrong" pictures and the "Inside the cells" treatment from the table in `casescn.js` (format in its header), or from the case's own `sc`. A case with no line gets a drawn mechanism picture and no scene. Add a line for each new case, and use the star only when the scene's treatment is right for that case.

## Heart step by step: one picture and one 3D view per step

- `heart/walkmap.js` holds `H.prog` (the scene for each stage of every case, same order as `course` in the study files), `TX` (scenes for single treatments) and the 3D views (`S`, `POOL`). `H.assign` gives every step a view that the walkthrough has not used yet.
- Scenes are drawn in `heart/walkheart8.js`, `walkheart9.js` and `walkheart10.js` (names end in 8). `H.mgmt` in walkmap.js covers cases that have general management and no single treatment. No heart case should end on `tx_generic`.
- Lungs: `lungs/walklung10.js` has scenes for single treatments; `LUNG7.own['case:treatment']` gives one case its own picture. A new heart case with a `course` needs one line in `H.prog`; without it the stages fall back to the four-chamber picture.
- Animations whose rate changes while they play must use `G.turn(key, turnsPerSecond)`. Never write `(G.t * rate) % 1`: when the rate changes, every beat since the window opened is replayed at once and the heart seems to race.

## Lungs step by step: the 3D chest acts out every step (lungs/stage3d.js, 2026-12-31)

`walklung.js` registers the player with `own3d: true` and calls `LungStage.step(steps, i, walk)` at the end of its `sync`, after the step's treatment has been given and the view set. The stage adds what the model should do and a caption over the 3D view (`#lsCap` in `#stage`: a title, a sentence, a color key; on phones only the title and the key).
- The patient and "How the body reacts": breathing shown larger (`VS.big`) for eight seconds.
- "What went wrong": the disease is replayed from a clear chest. The VS disease targets are zeroed and `snapVS()` snaps the drawn state to them; 350 ms later the targets are put back and the shader eases up to them. When the simulator's own focus for the case is a slice, the slice is put away here (the imaging step still shows it) and the view is the one in `CAUSE[mech].view`, else the focus view or the case view. The cause step carries `mech: m.key`, the reaction step `comp: m.comp`.
- Treatments: a slice or CT left on by the imaging step is cleared (`APP.view(case view)`), then per key: `turn` 0/1 rotates the whole `root` group over 2.5 s (prone, supine; `VS.posture` already flips gravity in the shader), `flush` pulses the emissive color of the aorta and pulmonary artery materials with the heart beat for a few seconds (pressors), `paralyse`/`sedate` zero the accessory muscles. The camera never flies on its own at a treatment step: a flight from the back to the front passes through the chest.
- Captions come from `CAUSE` (by mechanism key) and `TX` (by treatment key, with a generic fallback). `LungStage.stop()` on close, reset and "3D follows" off puts the rotation, breathing size and vessel colors back.

### senses/tex/ (photo surfaces, 2026-12-28)

`senses/tex/*.jpg` are real photographs used as surfaces: `fundus.jpg` (retina, Mikael Häggström, CC0), `iris.jpg`
(gray structure map from "Eye I", Thomas Tolkien, CC BY 2.0), `skin.jpg` (seamless skin relief tile, "Human Skin", CC0),
`dermis.jpg` and `epi.jpg` (mirror tiles cut from "Histology of collagen of skin - low magnification", Mikael Häggström,
CC0). `kit.js` loads them with `tex()`, `img()` and `texI()`; `tissue({det})` samples the skin tile on three planes so it
needs no UVs. The fundus picture is placed so the optic disc sits on the model's nerve head (629, 512 in a 1024 canvas).
`stage.js` gives every model soft shadows (off in light mode); a mesh opts out with `userData.noShadow`.
Only CC BY, CC BY-SA or CC0 pictures; credit them in the About text (`ui.js`) and in `references.html`.

## Version stamps (`?v=`)

Browsers keep every stamped file, so a changed file needs a new stamp everywhere it is asked for, and so does every module that imports it. If only `core.js` gets a new stamp, a returning visitor runs two copies of it and the simulator stops ("Cannot read properties of null"). After changing a module, run `python3 stamp.py <new number>` in the simulator's folder, then `python3 tools/check_stamps.py` from the root: it lists files that changed but kept their old stamp.

## Questions: a reason for every choice (tools/quiz_check.mjs)

- After a wrong pick the student reads why that choice is not the best answer, without being told the right one. After the right pick they read why it is right. `../deal.js` does this for every quiz (`QPICK` for one question, `QREVIEW` for the list at the end); do not build another one.
- So every wrong choice needs a reason of its own: a short full sentence in plain words that never names the right answer. Where it goes: `<sim>/qx.js` 5th element `{1:…, 2:…, 3:…}`; `qbank.js` of digestive, renal, vascular 5th element `[…3]`, of endocrine and reproductive `ww:[…3]`; `musculoskeletal/quizbank.js` `w:[[choice, reason]…]`; `nervous-system/quiz.js` the same as 4th element; questions in nerve cases `w:[…4]` in the order of `a`, `''` at the right one; brain quiz (`index.html`, `cases*.js`, `mixlab.js`) 6th element `[…3]`; lessons: `tools/institution/skills/README.md`.
- Run `node tools/quiz_check.mjs` after changing questions. It lists choices without a reason and reasons that name the right answer.
- Add new questions at the END of a bank, and do not reword a question or its right answer: saved answers point to them.

## Bones: cuts, implants, casts and repairs (musculoskeletal/)
The bones simulator draws every treatment on the real model. Which file does what:
- `opening.js` `setWindow({...})`: the oval opening in skin and muscles over an injury. `bonecut.js`: bones cut open along the shaft or flat at any
  place, with real cut faces (cortex, marrow, dead, dense, cyst, pus, crack spots) and callus. `cutcap.js` (root, shared with digestive, nerves, reproductive and hormones) paints the faces of the slice tool (see below).
- `implants.js`: nails, plates, screws, spine rods, joint replacements, frames, binder, traction splint. `repairs.js`: tendon, ligament and
  meniscus repairs, one entry per case. `struct.js`: drawn ligaments and menisci (bone geometry is INDEXED: read it with `soup()`).
- `casts.js`: casts, splints, boots, slings and other garments, measured on the skin (`fromSkin` cuts a garment out of the skin itself).
  `pose.js`: bends an arm (sling, long cast) or a baby's legs (harness, hip cast) with everything worn on them. `aids.js`: braces, collars, IV pole,
  drains, tablets, traction with weights, Pavlik harness. `stump.js`: amputation.
- `skin.mpk`: the whole skin, one closed surface at the detail of the original scan, with smooth neutral hips under the painted shorts. Built by
  `tools/skin/bones.mjs` (its head tells how; put the numbers it prints into `SKIN` in `core.js`). `../head3d.js` lays ears, hair, brows, lashes, eyes
  and nails on it and lets them follow when points of the skin move (`userData.base` = the unmoved points). A place that is no skin, such as
  the shorts, is named to `../real3d.js` with `#define R3D_NOT <condition>`; `material.userData.open(shader)` cuts the hair open together with the skin.
- The creases of the hands (2026-12-31) are drawn by the skin shader itself (`../real3d.js`, the body block of section 12: `r3hC` a crease
  across the palm, `r3hJ` a finger joint): the distal and proximal palmar creases, the thenar crease, two wrist creases, the flexion creases of
  every finger joint and faint folds over the knuckles. A crease is a narrow groove: the color darkens and the surface tilts into it
  (`r3dCg`, added to the relief in `F_NORMAL`); a groove narrower than a point of the picture is widened and faded, so nothing sparkles at a
  distance. The palm's frame and the joints are constants in the shader, printed by `tools/skin/hands.py` from the knuckle spots of
  `fine/head.bin` (paste them again after `head.py` made a new head.bin). The wrist creases sit at the wrist joint (the distal ends of the
  radius and the scaphoid lie at y 81.6 to 82.2 in the bones model). Both hands are alike (x mirrored, like the spots).
- Fields of a case (`scn-*.js`): `sect` (a flat cut with spots), `cut:['x', v]` (cut through the whole body), `open`, `wound`, `veil:[part, words]` (a part
  stays see-through until the repair), `noLig`, `hide`, `eye`, `zoom`, `rodLevels`, `txReduce`, `txn` (own name and reason of a treatment).
- Words of the treatments: `txguide.js` (general), `txfit.js` (own name, reason and steps for one case). `guideOf()` in `ui.js` picks them, and
  the guided lessons read them through `window.__txGuide` (institution/drive.js).
- After any change: `python3 musculoskeletal/stamp.py <n>`, then `python3 tools/check_stamps.py`.

### The step "Cut through at the problem" (cutstep.js, 2026-12-31)

Step by step in the bones, digestive, hormone, kidney, vessels and reproductive simulators has a step after the cause that cuts the 3D body at the problem (the nerves simulator has its own in
`nervous-system/stage3d.js`). `cutstep.js` (root) adds the step (`sy.k = 'cut'`), names up to seven parts that the plane crosses, copies the live 3D picture into the
step box and writes the color key; each simulator's `ui.js` moves its own slice tool there in `cutHere()` and puts everything back in `uncut()` / `cutLeave()`.
- Load `cutstep.js` before `ui.js`: the player can open before later files have arrived, and the step would be missing.
- Bones: `CUTAX`, `CUTR` and `CUTSAY` in `musculoskeletal/ui.js` choose plane, reach and text for a region. Digestive: `cutSpot(c)` (lesion, named region, else the
  organ's middle). Hormones: `CUTV` per gland; cases without a gland to cut (gdm, fh, paget) have no such step.
- `window.__CUTCAP.empty` (1 trunk, 2 skull, 3 both): the space of organs that a model does not draw is hatched gray on the cut face, not painted as fat.
- The names on the model come from `walkact.js` (`window.__WALKACT.labels(kind)`). On phones the 3D view is lifted to z-index 9990, so the label layer must sit above it.
- Nerves: `POWER` in `nervous-system/cases.js` sets the painted power grades of 36 cases, so that they match the exam text of the case.
- Muscles: the kidney, vessels and reproductive models have few muscles, so their cut faces would be mostly fat. `cutmuscle.js` loads the muscles of the bones
  simulator once (`cutmuscle.json`, `cutmuscle.mpk`, 1.1 MB, all models share one body frame) and shows those that the plane crosses. Rebuild: `tools/cutmuscle/build.py`.
- Kidney: `cutSpot` / `cutSay` in `renal/ui.js` (kidney, stone, graft, bladder or prostate). `cutcap.js` kind `kidney` paints capsule, cortex, pyramids and the fatty middle
  open to the hilum; it needs a true face (one-sided material), two-sided kidneys stay a plain organ. A bluish second color means polycystic.
- Vessels: `vascular/vsteps.js` has a player of its own (step `k: 'cut'`, `cutAt`, `cutZone`, `cutKey`). `vascular/cutlook.js` paints every vessel's face from the real
  cross-section of its lesion (`lesions3d.js`: wall, plaque, clot, flap, blood) and draws the enlarged slice; those meshes carry `userData.nocap`. `S.cutThru` keeps the
  body solid. No step where no vessel is damaged: neuro, anaph, air, sepsis, htn, cardio, tamp, tension.
- Reproductive: `reproductive/cutview.js` (`plan`, `on`, `off`, `frame`), called by `timeline.js` for the stage with `cut3`. `plan(c)` takes the zone from the first highlighted
  part (`hl`): down the middle, pregnancy, across, liver, breast, testes, penis, vulva; `OWN` overrides zone, part, plane and name for a case, `TXT` says what to look for.
  For the moment of the cut `solid()` makes every material opaque and one-sided, closes open shapes, pushes the skin out over a pregnant womb (`bulge`), fills the womb
  with fluid or blood (`room`), packs a molar pregnancy with sacs, seats the breast on the chest; `loose()` puts all of it back. Findings get their color from their name
  (`FIND`). No step: ppsych, pnd, pdph, contramig, magtox.
- `cutcap.js` hooks for these: `userData.nocap` (the simulator paints this face), `userData.capHole` (a box in which the face is left out), `userData.capV` (order of painting: small
  = on top), `CutCap.forget(mesh)` after a part changed its color or shape.
- `cutstep.js` marks: `[name, point, mesh, reach, 1]` puts the name on the cut face of that mesh, and the 1 keeps other names out of it; `hid(point)` drops names behind something.
- During the step `body.cuton` hides the body map, the level list and the clock (they would lie under the names). `walkact.js` keeps a column of names on each side of the 3D view.
- `reproductive/babyback.js` lays a smooth sheet over the back of the baby model, which was made of separate rings with slits.
- Check every case: no-op `renderer.render` first, then 145 cases take under a minute in four pages; compare layers, materials, shapes and outlines before and after.

### Cut faces of the slice tools (cutcap.js, 2026-12-30)

`cutcap.js` (root) paints the cut faces of the slice tools of the bones, nerves, digestive, reproductive and hormone simulators (the lungs, heart,
brain and kidney simulators have faces of their own; the kidney's are described below). A closed part gets a true face on the plane (stencil count of the surfaces behind the plane);
a two-sided organ material (digestive organs that move) paints its inside faces instead (`wrap()`); the rest paint their back faces.
- Every face knows its distance to its own outline (section 3 of the file): the triangles the plane crosses give the outline, drawn into a grid of
  up to 150 cells across the face (at least 0.6 mm a cell), two chamfer sweeps give each cell its distance, the inside is filled row by row, and
  the grid is a texture the painting reads (`ccDT`, `ccDR`). Made again when the plane rests after a move (90 ms) or the part moved; stale while the
  slider moves; dropped when the plane turned or moved more than 1.2 cm. `CutCap.fields()` counts the faces that have one, `CutCap.queue()` the
  ones still waiting (each part takes about a millisecond; 12 ms of work per scan, 9 ms per picture).
- `ccPart` carries the half width of the face, a thickness and a mode per kind: a long bone (box more than 2.2 times longer than wide, or named
  femur, tibia, humerus...; never a rib, vertebra, skull... see `FLAT`) gets a cortex of 0.45 of its half width (at most 0.68 cm) that thins towards
  its ends, with a cavity of yellow marrow in the middle of the shaft and red marrow in a honeycomb of spongy bone at the ends; flat and short
  bones a thin cortex (0.6 to 1.6 mm) round spongy bone with red marrow. `ccAux` holds the middle of the face and, for a long bone, its length
  direction in the plane (`md = 10 + f0`, f0 = where along the bone the plane crosses), so a bone cut lengthwise is painted right too.
- Kinds (`KINDS`, `BY_C` maps a part class to a kind and two colours): organ (grain, cut vessels, capsule), bone, muscle (bundles 3 mm wide in
  thin pale perimysium, rare septa with some fat, a thin gray-white sheath), fat (lobules in white septa under the dermis), hollow (bowel: serosa,
  muscle coat, submucosa and lining with folds reaching into dark contents; vessel: adventitia, media, intima round blood; wall thickness by class and
  width), lob (lobules in septa: pancreas, prostate, breast), lung, cart (glassy; a disc shows the rings of its annulus round the nucleus), nerve
  (fascicles in epineurium), brain (a gyrus: the ribbon of gray matter round the white), cord (the butterfly of gray matter, central canal, front fissure;
  the front of the body is given in `ccAux.zw`).
- Colours in the shader are written as seen and passed through `ccS()` (the simulators run three.js with colour management on, so a literal vec3
  would be read as linear and come out too light). The part's own number (`ccPart.w`) shifts the pattern so neighbouring parts do not share one.
- Per simulator: `window.__CUTCAP.kind(mesh)` can return false (no face: the bones simulator's metal, the hormone simulator's glands, which paint
  their own zona layers), `skip(mesh)` keeps a face away while the part has one of its own (bone cuts). The reproductive simulator keeps the part
  object in `mesh.userData.p` (`.part` is the id); `partOf()` reads either.
- The uterus is its own kind (`myo`, 2026-12-30): whorls of smooth muscle whose direction turns slowly across the face, paler fibrous strands
  between the bundles, cut arcuate vessels and the serosa; the endometrium is a red `organ`, the vagina a thin `hollow` wall round a collapsed slit
  (md 0.5), the bladder a layered wall round pale urine. The reproductive simulator paints its own back faces after dithering, so `wrap()` keeps
  the finished colour (`ccFin`) and writes it back at the end of the shader; without that a simulator's own flat colour covers the painting.
- Testing: slice, wait about a second for the fields, then shoot; one page at a time on the cloud machine.

### The cut kidney of the kidney simulator (renal/core.js `SHADE`, 2026-12-30)

The kidney close-up is cut in the coronal plane: `k_cortex` (cortex and columns), `k_om` (the outer medulla, 15 pyramids, `aPy` = the pyramid of
each point) and `k_im` (inner medulla and papillae) are separate meshes, so the painting makes them read as one tissue. The uniforms `uAp`, `uAx`
and `uAl` hold the apex, axis and length (apex to base, measured from `k_om` when the model loads) of every pyramid.
- The pyramids are striped by the ducts and vessels that converge on the papilla: the stripes vary with the angle round the apex *within the face*
  (`atan(dot(r, e1), t)`, e1 the in-plane direction across the axis); the earlier angle round the axis was 0 or pi everywhere on the face and gave no
  stripes. The outer stripe near the base is darker (vascular bundles), the base blends unevenly into the cortex, the inner medulla is a little
  paler than the outer (its colour 0x87383a against 0x7a1f22, not the old pale pink that showed as flat triangles) and the papilla tip is pale.
- The cortex is granular (glomeruli as fine dark-red dots, `cells` at 22 per cm); for each point the shader finds the nearest pyramid and draws faint
  medullary rays running on from its base and the arcuate vessels along the base. The case effects (pale ATN, congestion, abscesses, the infarct
  wedge, scars, papillary necrosis) are unchanged.

### The thyroid of the hormone simulator (endocrine/thyroid3d.js, 2026-12-30)

The model's thyroid lobes were unions of blobs with lumpy seams, drawn with the coarse lobules of the pancreas. `thyroid3d.js` replaces the
geometry of `thyR`, `thyL` and `thyI` when the model loads: each lobe is one smooth cone-shaped ovoid in the model part's own box (upper pole
pointed and leaning out and back onto the larynx, lower pole blunt), its inner face moulded round the airway (per level and side, how far the
trachea and the thyroid cartilage reach from the airway's middle line, plus 1.2 mm for the capsule); the isthmus is a flat bridge over the front
of the trachea with its ends buried in the lobes. The pyramidal lobe keeps the model's mesh. Surfaces: `real3d.js` kind `thyroid` (the gland
picture at 1.6 cm a tile, weaker relief and septa) for the thyroid, parathyroids, pituitary and pineal (`mesh.userData.look`); the simulator's own
gland shader takes `uLob` (how coarsely lobulated: 1 the pancreas, 0.28 the thyroid; `LOB` in core.js) for the lobule lines and the bumps.

### Insertion cutaways

Step texts of the insertion cutaways: edit `tools/cellview/words/cuts.txt`, then run `node tools/cellview/cutwords.mjs` (writes cutlib.js, cutlib2.js and renal/cutspecs.js) and `node tools/institution/build.mjs`.

## Turning, zooming and sliding a model (OrbitControls.js, perf.js)
`tools/OrbitControls.js` is the master of the camera control; copy it into brain-sim, digestive, endocrine, heart, lungs, musculoskeletal,
nervous-system, renal, reproductive, surgery and vascular after an edit (whole and senses use the one in surgery) and raise every `OrbitControls.js?v=`,
also in the `cutaway.js` copies. It has the names of three.js' own control, but moves the camera once per picture by the time that has gone by, not with
every signal of the finger. Call `controls.update()` before anything that places names over the model. `tools/perf.js` is the master of the
sharpness copies; where real3d.js draws, its section 14 looks after the sharpness instead. `lite.js` section 6 keeps a turn or a pinch from
counting as a tap. Switches for a test: `?pace=0` always full sharpness, `?pace=0.6` always this share, `?near=0` without the moved front plane.

### What a picture may cost (2026-12-30)
A finger turning a model needs a new picture every 8 to 16 ms, so the program itself has 2 to 5 ms for each on a phone. What cost most, and the rules that came out of it:
- **Never ask the page for a size after something was written in the same picture** (names over the model, numbers, alarms). `clientWidth`, `innerWidth`,
  `getBoundingClientRect` and even `ctx.font = ...` on a canvas of the page make the browser lay out the whole page again. Draw monitors first, then place the
  names; take the size of an element from `__lite.size(element)` (lite.js keeps it with a ResizeObserver).
- **Repeating jobs** (`setInterval` of 150 ms and longer) that take more than 1 ms wait while the model is moved, at most 5 s, then run one by one (lite.js
  section 7). `__lite.moving()` tells whether the view is moving. A job should still look only at what has changed.
- **Bundles** (real3d.js section 9): parts whose shaders and own values are the same are drawn in one step. While pictures follow each other quickly, the bundles
  are asked in turns (3 to 6 pictures for all), so a change of color or place can show up to 0.1 s late. Parts in a bundle are taken out of their parents for the
  picture and put back after it. Bones, reproductive and hormones have extra lists (`SIMS.<sim>.see`, `CFG.own`). Test with `?bunch=0`.
- **Windows** (real3d.js section 8, `SIMS.<sim>.win`): a part of a listed tissue that the simulator fades (opacity at or above the listed floor) is drawn solid, and opened to
  glass only where a part that is not listed lies behind it. So list the body around the subject, never the subject: bones, muscles, tendons, cartilage in the bones
  simulator (faded muscles show the nerves and vessels behind them in real depth, 2026-12-31); in the digestive simulator also the organs, gut and glands (the "see into
  the lumen" look, where the stomach and liver were a pale ghost over the vessels and ducts behind them). Vessels stay off the digestive list: they are the subject there.
- **Small computers** (2027-01-01): while a simulator starts, a picture that took the program over 12 ms is followed by a rest (lite.js section 9), so bundles and simpler
  shapes are ready sooner. Below 30 pictures a second the moving picture may shrink to half its points (real3d.js section 14, `PC.lo2`); light mode only starts when that is
  still over 80 ms. A processor that is slow never starts it. Never call `renderer.compile(scene, camera)` on a whole simulator: it builds the programs of every hidden part
  (60 in the heart); pass only the parts that need it. `Real3D.quickNormals` makes `computeVertexNormals()` 3 times faster with the same result.
- **Blood cells** (`vascular/cells.js`): the course of every vessel lies in a small picture, the graphics chip places the cells; a cell is four numbers.
- See-through parts with two sides made three.js look up their shader again twice in every picture; `twoSides()` in real3d.js keeps both ready.

## True course of nerves and vessels (tools/inside/)

The paths in `vascular/vessels.json` and `nervous-system/nerves.json` are measured against the original skin, bones and muscles of BodyParts3D, so that every part lies at its real depth. Needs numpy, scipy, trimesh and the STL folder of the data in `BODYPARTS3D`; work files go to `/tmp/anatomy-inside/`. Everything starts from the paths as they were before (`OLD` in `lib.py`).

1. `solids.py`, `lib.py`, `solid.py`: distance to skin, bone and muscle at any point. `outer.bin` marks the outer side of the double skin and comes from `tools/fine/`.
2. `course.py`, `hand.py`, `limb.py`, `leg.py`, `prox.py`, `trunk.py`, `face.py`, `chest.py`: courses laid by landmarks (between which muscles, on which side of which bone).
3. `fit.py V|N`: moves each path into its layer. `join.py V|N write`: branches start on their parent. `motor.py`: branches to muscles end at the motor point. `twigs.py`: end branches.
4. Vessels only, after step 3: `extra.py`, `lymph.py` (lymph vessels and nodes under the skin), `scan1.py`, `scan2.py`, `scan3.py` (middle line and width of the scanned great vessels), `smoothj.py in out` (even joints), then copy to `vascular/vessels.json`.
5. `stagevess.py`: the vessels around the nerve step pictures.
6. `audit.py V|N` lists what lies outside the skin (must be 0), what runs through bone, the sharpest bends and branches that do not touch their parent.

Raise `vessels.json?v=` in `vascular/core.js` AND `ecmo.js`, `nerves.json?v=` in `nervous-system/core.js`, `stagevess.json?v=` in `nervous-system/stage3d.js` after a change.

- `vesseltree.js` (root): one continuous wall for the whole tree. Branches leave their parent through a rounded edge (`lip`), and nothing ends flat.
- `vascular/lesions3d.js`: what a disease does to a vessel. A lesion in a case says with `how` what it looks like (plaque, ulcer, calc, scar, wall, web, shelf, beads, imh, pau, aaa, popa, bare, cto, embolus, red, white, septic, chol, tear, flap, berry, sac, dil, varix, micro, spasm, small, soft, press, none) and with `dir` where it points in the body. `cross(X, w)` gives the cross-section at any place; the opened vessel in 3D and the slice in `xsec.js` are both drawn from it.
- `vascular/blood3d.js` bleeding, hematomas, tumors; `stent3d.js` stents, grafts, catheters, balloons; `skinfx.js` findings on the skin (white, blue, black, ulcers, cords, lace, stains), worked out per point from a list `sk` in the case.
- `teeth3d.js` with `fine/teeth.bin` (`tools/skin/teeth.py`): enamel, necks and gums for the teeth of the vessel and nerve simulators.

### Brain: its shapes, its arteries and veins

- Parts of the brain that the models lacked (inferior frontal gyrus, occipital lobes, for the nerves also the deep parts): `node fine/part.mjs <STL folder>` puts the light copies into
  the models, `ADD=brain07,brain08 node fine/build.mjs <STL folder>` makes the detailed shapes as files of their own (`KEEP=1`: only packed anew). `fine/model.mjs` reads and writes a model part by part.
- `BODYPARTS3D=<STL folder> python3 inside/brain.py` lays the vessels of the head anew (5 minutes) and writes `vascular/vessels.json`: a few landmarks for each vessel (`ARTERIES`, `VEINS`), between them the
  easiest way through the space between brain and skull, over the gyri and through the canals of the bone; then smoothed, moved off everything it touches and laid down on the surface. It prints how
  every vessel lies. `brain.py R ica_R mca_R` only looks. Fine side branches grow by themselves.
- `node inside/brainfeed.mjs` afterwards: every point of the brain gets the artery that feeds it, as a place in the list `brain` of `vessels.json` (lost flow and territories are painted from it).
  Then pack: `STEP=0.001 node meshpack.mjs ../vascular vasc.bin` and `node packjs.mjs ../vascular vasc.mpk vascbin.js`.
- In `vessels.json`: `e` = how the ends look, 3 x start + end (0 round, 1 opens into another vessel, 2 thins out); `cereb` = a vessel of the brain, drawn nearly as thin as it is;
  `tw` = fine side branches that belong to its wall, `[where 0 to 1, radius, points, number of the side branch it leaves from]`.
- A place on a vessel in a case (`u`) is a share of its length: when a path becomes longer, the same place has another share.
- `meshsort.mjs` carries the tendon lists along (`TEN=`, `TENJS=`, see the top of this guide); `SKIP=muscle` is only for a quick try.

### The wall of a vessel

`real3d.js`, tissue `vessel`: picture `tex/wall_c.webp` and `wall_r.webp` (fibers around and along, fine vessels in the wall), and `F_COAT`: blood shines through, and where one looks along the wall more of
the milky coat lies in between. Thick pale coat with flecks of fat on large arteries, red ones where they are thin, blue-violet veins. The simulator's own color decides what is artery and vein; any other
color (a mark, a clot) stays. `vesseltree.js` gives the direction of the wall (`r3dAx`), bulges over the valves of a vein (`v.valve`) and the side branches (`tw`). Walls are solid tissue, never glass.

- Forks (`lean`, `side`, `fork`, `part` in `vesseltree.js`): a branch starts with the last ring of the trunk and in its direction, moves to the side over two and a half widths and is oval meanwhile, so
  the outer wall runs on without a shoulder. Along the middle between two branches each one ends, so nothing lies double. The picture of the wall runs on over the fork (`run0`, `axisOf` in `vascular/core.js`).
- Roots of side branches (`rim`, `settle`): the first ring lies on the real, bent wall of the parent. It exists twice: one ring moves with the parent (`seat`), the other one with the branch.
- What lies inside a vessel (line, sheath, stent, graft, balloon, filter) opens it like a specimen: `g.userData.open` of a device in `addDevice()` is a list of stretches `{v, u, len, how: 'open'}`, which
  `sickTubes()` treats like a sick stretch (`lesions3d.js`, `IN.open`).
- A vessel that stops because its neighbors are hidden gets a cut end (`cutEnds()`, `ends()` in `lesions3d.js`): the layers of the wall as a ring and dark blood. In focus mode the sister branches of a fork
  always stay (`setIso`), because they share a wall.
- Best view of a device (`devbest.js`): focus mode with the vessels on its way (`around`), the bones faint, the line in its own color.
- A color of a wall that shall not be repainted: any hue other than artery red and vein blue-violet stays as it is (`F_COAT`).
- Light mode has the same colors without pictures (`F_PALE`). A vessel has a shader of its own (the letter `v` in its name in `take()`): several simulators give nerves and vessels one common shader function.
- Devices are no tissue: `mesh.userData.look = 'none'`. Without it a part of a device is judged by its color, and blue plastic became a vein. `look = '<tissue>'` says what a part is where its name does not.
- What a person wears (tourniquet, pelvic binder, needle in the shin): `vascular/wear3d.js` lays a strap around the outline of the skin at its height.
- Step pictures of the nerve simulator: `vline()` in `nervous-system/stageobj.js` draws a vessel with its wall and moving blood, gray and empty behind a block.

### The vessels of the hormone, digestive and reproductive simulators (vesselkit.js, 2026-12-30)

Until now these three drew their thyroid, adrenal, mesenteric, portal and pelvic vessels as straight tubes with blunt ends that floated beside their trunks. `vesselkit.js` (root) draws them as branches
of one joined wall with the same planner as the vessels simulator (`vesseltree.js`: `plan`, `samples`, `tube`), grown out of the simulator's own meshes of the aorta, cava, iliac and renal vessels:

- `VK.tree(base)` fetches `vascular/vessels.json` once (null when it cannot be had: every simulator then falls back to its old straight tubes, `buildVesselSticks()` and the stick loop in `build()`).
- `VK.build(THREE, by, {own, draw, ghosts, edit, bold, snap})`: `draw` = keys of the tree drawn here, `ghosts` = keys whose course only places the roots (the simulator's own mesh stays; `v.stiff`, the
  planner does not bend them), `own` = the simulator's hand-placed vessels `{k, n, kind 'a'|'v'|'p', pts, r, parent, dir, e, ...}`. Returns `[{v, geo}]`; `geo` carries `aC` and `r3dAx` for the wall shader.
- The trunk of an own vessel: named (`parent: 'iia_L'`), or found: the nearest vessel of its family (arteries; veins and portal veins) whose wall one of its ends touches within `snap` cm (1.2; the
  reproductive simulator uses 2). Another own vessel counts as a trunk only when it is clearly wider (`1.25 x`): two of one width took each other as parent and both vanished (the two hypophyseal portal
  veins). The course is led to the trunk's middle line (`nearest`), so the planner can make a real root. `parent: null` = a free vessel (the marginal artery of the colon).
- `v.n` is the number of samples once planned; the name lives in `v.name`.
- Hormones (`endocrine/core.js`, `VTREE`): 32 tree vessels (carotids, jugulars, thyroid, renal, adrenal, phrenic, hepatic, splenic, gastric, pancreatic) plus the pituitary vessels and the inferior
  suprarenal arteries of the simulator; the tree's ICA is cut at y 151 and the simulator's own carotid siphon goes on from it (`edit`). The model's stubs of the carotids, jugulars and renal arteries are
  hidden (`VTREE.hide`); old stick keys (`staR`, `msaL` ...) still name the tree vessel (`VTREE.alias`), because `ui.js` lists use them.
- Digestive (`digestive/core.js`, `VNAME`, `VTREE`): 54 tree vessels of the gut and the neck in place of 40 sticks, named as the cases know them (`userData.key`), and `bowelArcades()`: from the
  superior mesenteric artery (`VKT.sma2`) a feeding artery to every second loop of the small bowel (`lm.cl_jej`, `lm.cl_ile`), which forks into an arcade 2 cm inside the loop with vasa recta into the
  wall, and a vein back into `smv2`; about 190 vessels, 0.15 s. The paraumbilical vein is led from the umbilicus into the left portal vein.
- Reproductive (`reproductive/core.js`, `VPARENT`, `VGHOSTS`, `VDRAW`): the 50 own vessels of `lines.js` with named trunks (the testicular artery had taken the ovarian artery, the penile arteries the
  vaginal artery), the renal vessels from the tree for the left gonadal vein. Ligament and nerve tubes get round closed ends (`capped()`); they showed as open pipes.
- The great vessels at the heart of the hormone and digestive models: `tools/heart/greatves.mjs` copies the pulmonary trunk, arteries and veins of `vascular/vasc.bin` (made lighter) and, for the
  digestive model, the ascending aorta, arch, trunk, superior vena cava and brachiocephalic veins of `endo.bin`; then pack both models anew and raise their version numbers (it prints the commands).
- `stamp.py`: a bare `import './x.js?v=..'` (no `from`) was not stamped; `tools/check_stamps.py` finds such a case.
- Not measured on a real phone or on the Mac.

### Rings on the trachea and bronchi (real3d.js kind `airway`, 2026-12-31)

The trachea and bronchi took the `cartilage` kind and came out as a smooth pearly hose. The new kind `airway` (same picture, warmer, less wet)
draws the rings in the shader: `ring: [period cm, share of it that is cartilage, depth, pinkness of the soft wall]` (0.6, 0.74, 0.16, 0.55).
The place along the tube is `vR3dP.y`, which the fiber course (section 5, `fib: 1, ax: 1`) lays along the tube; each ring is a rounded
ridge (`r3rh`) whose edge slope goes into the normal in F_NORMAL (`r3dRg`), the narrow wall between rings (`r3dRm`) is pinker, duller and
keeps its color (no `pale`), and where the surface faces the back of the body (world -z, `vNormal` against `viewMatrix * (0, 0, 1)`) the
rings fade out: the back wall of the trachea is all soft wall. Rings also fade when one period is under about 15 points of the screen.
Names decide this before the category words (PRE), since the hormone simulator's trachea carries `cart2` like the costal cartilages; the
lungs are left out (`SIM === 'lungs'`), they band their own airway in lungs/core.js. One shared material takes one look, so the hormone
simulator gives the trachea and bronchi their own `MAT.airway`. The heart's trachea and bronchi take the kind by name; the whole-body
and lungs simulators were opened to check that the shader still compiles with the new uniform `r3dR`.

### Outline shells stay outside the part (endocrine/core.js `outline`, heart3d.js fallback noise, 2026-12-31)

The hormone simulator's outline is a copy of the part pushed out along its normals (back faces only). On a lumpy part such as the pancreas the
shell crosses the surface in the crevices and showed there as cyan speckles. Now a mask pass marks the part's own pixels in stencil bit 7
(the bit selglow.js uses and clears before its own pass; the cut faces use bits 0 to 6) and the shell draws only where the bit is clear, then
a full-screen pass clears the bit. Without a stencil buffer the old look comes back by itself.
heart3d.js: with no noise picture (`?r3d=0`, or real3d.js in its safe mode) the heart shaders called `vn`, `rnd3` and `lobes` that only the
R3D_NZ branch defined, so every heart material failed to compile. The `#else` branch now defines the three from a hash.

### The uterus as a flattened pear (reproductive/core.js `shapeUterus`, 2026-12-31)

The packed uterus in repro.bin is a ball (4.6 wide, 5 tall, 4.9 deep). `shapeUterus()` reshapes it and the endometrium once at load, in the
body's own frame (long axis (0.04, 0.74, 0.68), already leaning over the bladder): half as thick, wider at the fundus, narrower at the
isthmus, the fundus 0.5 cm higher. The cervix junction and the corners where the tubes enter stay put, so no saved view or step moves.
The pouches of peritoneum and the inguinal canals in reproductive/more3d.js use the new anat3d.js kind `sheath` (see-through film, 0.32),
and the pouch rows follow the flattened body. To re-fit a row, cast a ray at the uterus mesh (`new THREE.Raycaster()`) from the midline.

### Sides of thin vessels and cords (vesseltree.js `sides`, anat3d.js `tubeGeo`, 2026-12-31)

A seven-sided vein showed its corners on its outline in the close-ups of the hormone simulator. Thin vessels of the tree now get 9, 11 or 14 sides
(radius up to 0.06, 0.1 and 0.18 cm; 7, 9, 12 before) and the cords of the extra parts (anat3d.js, one copy per simulator, keep them identical to the
root file) 10, 14, 18 or 24 (8, 11, 15, 20 before). The vessels simulator draws about 9 percent more triangles (0.95 to 1.04 million at the opening view).

### Faint surroundings as glass rims (ghostglass.js, 2026-12-31)

Focus mode "ghost" ("Surroundings faint": the vessel views of the digestive simulator, a tapped part in the reproductive one, the tool in the kidney one)
used to swap every other part's material for one flat pink-gray tint at 7 to 10 percent. Where bowel loops, liver and stomach lay behind each other the tints
stacked into gray slabs with hard edges: the Gut arteries view showed a gray block over the pelvis. `ghostMaterial(THREE, {color, opacity, clippingPlanes})`
in the root `ghostglass.js` is a ShaderMaterial that is clear where a surface faces the camera and visible along its rim (Fresnel, `op * (0.22 + 2.2 * f^2.6)`),
so each organ reads as a thin shell and nothing stacks. `real3d.js` leaves a ShaderMaterial alone. The simulators keep comparing by identity (`mesh.material === GHOST`)
and the material answers `.color` and `.opacity` like a standard one. Digestive 0.1, kidney 0.08, reproductive 0.09 (with the shared `CLIP` planes).

### Solid skin

A skin that is fully solid must not be `transparent` for three.js: otherwise the depth shade (section 7 of `real3d.js`) comes from the organs under it and shows on it as fine dark scratches. The four body
simulators switch it together with the opacity. Needle-shaped triangles hardly count in `normals()` of `tools/fine/worker-src.js`: one of them turned a point by 30 degrees and made a bright fleck.

## The brain simulator (brainlook.js, brainves.js, brainbase.js, tools/brain/)

What the page is made of, besides `brain.mpk` (the shape of cerebrum, cerebellum and brainstem):

| file | holds | made by |
| --- | --- | --- |
| `brainves.js` | course and width of every named vessel, 0.001 cm steps | `emit.py` |
| `brainnet.bin` | about 12,000 fine arteries and veins of the pia (ribbons that turn toward the eye) | `emit.py` |
| `brainbase.js` | cranial nerves with every rootlet (table), chiasm, pituitary, sinuses (smooth bodies from simple shapes) | `mkbase.py` from `brainbase.src.js` + `nerves.py` |
| `brainskin.bin` | distance to the closed outline: where the membrane spans a groove | `skin.py` |
| `brainmap.bin` | which artery and which vein serve every point, so that the page does not work it out at every start | `map.mjs` |
| `brainlook.js` | how all of this is drawn: closed vessel walls, moving blood, membrane, folds of the cerebellum | by hand |

Rules:

- The arteries follow the grooves they are named for (`courses.py`: landmarks; `route.py`: the easiest way between them along the grooves), the vessels of the base lie in the free space under the brain
  (`under.py`), nerves run from the brainstem to their hole in the skull (`nerves.py`). `outside.py` lists inner parts that poke out of the brain.
- `BL.course(e)` hands a vessel its real course. A vessel without one keeps the old line in the drawing frame, which `warp()` bends into the model. Geometry that is already in the frame of the model carries
  `geometry.userData.real = 1`, so that `warpGeo` leaves it alone.
- The surface is the tissue `pia` of `real3d.js` (`tex/pia_c.webp`, `pia_r.webp`, made by `tools/tex/gen.py`); `kinds` in the `SIMS` table of `real3d.js` gives a simulator its own shade of a tissue (nerves and glands here).
- Colors are written as they show on the screen: three.js r128 without color management. The lamps turn with the camera (`LAMPS`), so the right half and the underside get the same light.
- What a cut takes away: `BL.wedge(true)` for the pie wedge, `CLIPS` for the flat cuts. Every new material that is cut needs `clippingPlanes: CLIPS`.
- In light mode the net shows only its thicker threads and is blended (`edge()` in `brainlook.js`).

Making it anew (Python with numpy, scipy, scikit-image; `BRAIN_WORK` = a folder for 1 GB of fields; order matters):

    cd tools/brain; export BRAIN_WORK=/tmp/brain-work
    git show a27f9e7:brain-sim/brain.bin > $BRAIN_WORK/brain0.bin      # the scan before its grooves were closed
    python3 plump.py $BRAIN_WORK/cer2.npy <half gap> <from> <to> <lip> <depth>; python3 outline.py $BRAIN_WORK/cer2.npy; python3 grooves.py
    python3 smooth.py; python3 foldaxis.py; python3 cord.py; python3 fields.py; python3 put.py $BRAIN_WORK/{cer2,cb1,bs1}.npy       # writes brain.bin
    python3 under.py; python3 cereb.py; python3 half.py R & python3 half.py L; wait; python3 twigs.py R & python3 twigs.py L; wait; python3 twigsc.py
    python3 emit.py; python3 nerves.py; python3 mkbase.py; python3 skin.py
    cd ..; node brainpack.mjs; NODE_PATH=$(npm root -g) node brain/map.mjs http://127.0.0.1:8123      # with the repository served there

Then raise `?v=` of what changed in `brain-sim/index.html` (`brain.mpk` stands there three times: preload, loader, and `brain.bin` as the way out). `map.mjs --check` says whether the map still fits; if it does not, the
page notices and works it out itself (1 to 2 s slower).

### The inside (brainin.webp, brainin.bin, tools/brain/inside.py)

The cut faces are painted from a real brain: the 7 Tesla scan of a human brain at 100 µm (Edlow et al. 2019, OpenNeuro ds002179, CC0), in its 0.5 mm copy in
MNI space, with the FreeSurfer labels of the MNI152NLin2009cAsym template (TemplateFlow) to tell the parts apart. `inside.py` does it all (about 2.5 minutes):

| step | what | where it shows |
| --- | --- | --- |
| fit | the scan's brain is fitted to the model part by part (cerebrum, cerebellum, brainstem: three affine fits blended over 4 mm), 2.4 to 2.8 mm mean surface distance | `inside_affine.json` |
| levels | brightness evened out (local median), fluid, white and gray levels by Otsu on the scan itself; stored as 0 = fluid, 0.63 = white, 1 = gray | `brainin.json` |
| slice look | every tissue voxel that touches fluid or the outside is cortex; each sulcus is thinned to its middle sheet (a real slice shows a cleft, not a pool); the ventricles are painted as white matter and the page draws its own ventricles as dark holes, so they can swell and shrink with the case | `brainin.webp`: 188 slices of 148 x 178 mm as tiles, 16 per row |
| shapes | ventricles (dark voxels inside the label), deep nuclei, corpus callosum, hippocampi and amygdalae from the labels; smoothed, 500 to 2,400 triangles each; the aqueduct is a tube between the third and fourth ventricle; 33 landmarks (nuclei of the midbrain, commissures, foramen of Monro...) | `brainin.bin` (gzip): 20 shapes and a `marks` entry |

In the page: `brainin.bin` is read at start (`BRAIN_IN`); `ventMesh()` and `deepMesh()` take the real shape when there is one (`inGeo`, `userData.real`), and the hand-placed
small parts settle on the landmarks (`settle()` in `structs.js`, `DEEPDY` in `index.html`; the bleed sites in `ICHSITE` follow the real nuclei). The face shader in `cutreal.js`
(`volAt`, `scanCol`) reads `brainin.webp` as a 3D texture; it is fetched 2.5 s after start or at the first cut (`?inside=0` turns it off). Mass effect: `DF()` is tabulated on a
16 x 20 x 20 grid whenever it changes (`dspFill`) and the face samples the scan where the tissue came from, so the ventricles on the face move with the model.
The pie wedge gets faces on both planes (`secTwo()`: the stencil copies are clipped by both planes, the second face keeps the stencil and is drawn first), and the midline (medial view) is
painted too. The scan-to-model mapping mirrors one axis: `inside.py` turns every face so the shapes face outward (watertight, positive volume).

    BRAIN_WORK=/tmp/brain-work BRAIN_MRI=/tmp/mri OUT=. python3 -I tools/brain/inside.py      # needs $BRAIN_WORK/f.npz from fields.py and the scan files in $BRAIN_MRI

Scan files (in `$BRAIN_MRI`): `flash_mni_500.nii.gz` (OpenNeuro ds002179, `derivatives/.../Synthesized_FLASH25_in_MNI_v2_500um.nii.gz`) and the TemplateFlow files
`tpl-MNI152NLin2009cAsym_res-01_{desc-brain_mask,seg-aseg_dseg}.nii.gz`. Then raise `brainin.bin?v=` in `index.html` and `brainin.webp?v=` in `cutreal.js`.

After `inside.py`, run `python3 tools/brain/clean.py` (4 s, in place): it fills the isolated dark specks and the 1 to 4 mm gaps inside gray matter (the cut
lenticulostriate vessels and the iron-dark voxels of the putamen and pallidum showed on the faces as a cluster of dark holes with pale rims), leaving every
sulcus alone (its sheet of fluid reaches the outside), and paints the outside up to 8 mm from the brain with the nearest gray matter (the nearest solid
tissue around the brainstem), so that where the model's surface bulges past the fitted scan the face shows cortex, not a ragged rim of dark blocks (2026-12-30).
Run `clean.py` on the scan as `inside.py` wrote it (the git version before the first clean), never on its own output: the outside would grow by
another 8 mm each time. The faces of the volume stay empty: `volAt()` in `cutreal.js` repeats the last voxel beyond the volume (clamped sampling)
and now answers "outside" there, but a filled face would still paint a band of tissue running off the brain in a slice. The stroke overlay
(the core and penumbra colors laid on a slice, `SECI` in index.html) is gated by the scan since 2026-12-31: its voxels are filled outward from the
brain's points without a stop, and where the model bulged past the scan the amber penumbra ran off the frontal pole as a band while the step played.

Painting order of the lesions (index.html `secRegister`): the swelling (`PM.ede`, "edema" in the name) is painted before every other lesion, whatever its
size, because it encloses the clot and its face (kd 8, opaque paler brain) would otherwise cover the clot's face while the clot is still growing in an act
(a blob's bounding sphere can be larger than the swelling's sphere at 70% of the volume). Seen as "no blood" in the ICH lessons (2026-12-30).

Which side the camera is on (index.html `secFacing`, 2026-12-31): the painted faces, the stroke overlay, the hull, the skull rings and the deep cut
all live on layer `SECL`. A cut face belongs to the kept half and points away from it, so a camera on the kept side (`clipPlane.distanceToPoint(camera.position) > 0`)
cannot see it; drawn anyway, the face peeped out under the brain as a thin coloured ledge wherever the slice was wider than the brain nearer the camera
(the camera flying from the stroke close-up to the "from the feet" slice view in the left M1 case). `secFacing()` in `secLoop` turns the layer off on the
camera while it is on the kept side (with a wedge, on the kept side of both planes). The slice thumbnails render with their own camera and keep their faces.

## The heart (heart3d.js, heart/valves3d.js, tools/heart/)

The model in `heart/heart.bin` is built from the original scan of BodyParts3D by `tools/heart/run.sh` (about 6 minutes; the order of the steps and what
each one does is written there). `heart3d.js` in the root paints it and can be used by every simulator that shows a heart.

- Coronary arteries and veins: middle lines of the scan (`a2.py`, `a3.py`), laid as trees of branches into the grooves (`b1.py`), tubes from
  `vesseltree.js` (`b2.mjs`). `b3.py` grows the fat around them, `b5.py` the 1,500 fine vessels on the muscle (`fine/heartnet.bin`), `b4.py` works out
  how deep every point lies in fat and shade. Bytes per point of the wall: fat, groove, chamber (left, right, atria), light.
- Aorta, great veins, lung artery and lung veins: `g2.py` to `g6.py`. Every one is a wall with thickness, a lining and straight cut ends.
- Inside: `w1.py` to `w3.py` find the four cavities, `trab.py` and `trab2.py` grow papillary muscles, muscle ridges and the comb muscles of the right
  atrium on their real inner surface.
- Valves: `heart/valves3d.js` works out leaflets and cords while the page starts. `mitralShape({fish, lost, dome, thick})` in `heart/core.js` gives the
  sick shapes: a rheumatic funnel, torn heads of a papillary muscle, a floppy valve. `v2.py`, `r2.py`, `r3.py` measure where a valve hangs.
- Bypass grafts: `graft.py` lays their course over the finished heart.
- `window.__X3D.deform` is the beat of the wall as shader text plus its values; whatever lies on the heart rides with it.
- `mesh.userData.also = ['old name', ...]`: further names that search and "Anatomy and physiology" may use for a part.
- What lies inside the closed heart is not drawn (`inside()` in `heart/core.js`): a new part inside goes on the same list.
- The vessel, lung, hormone and digestive simulators and the ECMO window borrow this heart. `node heart/borrow.mjs` (in `tools/`) takes it from `heart/heart.bin`:
  the fine shape goes to `fine/heart01.bin` (wall and 20 coronary vessels as parts of their own, for the vessels) and `fine/heart02.bin` (one shape, for
  the others), a light copy into the model of each simulator, and the lines into `fine/<simulator>.json`. Every point carries 8 bytes (fat, inside, light,
  chamber; for a vessel its direction and how high it stands over the fat); the script explains them. Afterwards pack the four models with the commands
  it prints, and raise the numbers of the `.mpk`, `.bin`, `meta.json` and backup copy in `core.js`, `index.html` and `ecmo.js`.
- To show it: `H3.dress(THREE, geometry, bytes, a)` when the shape is loaded, `H3.wear(shader, {at, beat, move, loss, cut})` in the material,
  `H3.ready(THREE, renderer)` once. `at` = where the zero of the heart simulator lies (body: 2, 123.7, 12.2). `beat` = 0..1 from `H3.pulse(phase, rate)`.
  Simulators that paint cut faces take `H3.CUT` (`heartCut(place)`: fibers that turn from the outside to the inside of the wall). A second drawing window
  needs a copy of its own (`heart3d.js?v=..&own=ecmo`), because pictures belong to one graphics context.
- Backup copies for places that cannot fetch files (`vascbin.js`, `lungsbin.js`, `endobin.js`, `gibin.js`, `heartbin.js`) are the packed model as text:
  `node packjs.mjs ../<simulator> <pack>.mpk <file>.js`, after every change of the `.mpk`.
- `tools/fine/build.mjs --worker` writes only `fine/worker.js` (after a change of `tools/fine/worker-src.js`).

## Look, names and first start of the 3D simulators (real3d.js, names.js, fitview.js, preload.py)
- `names.js`: the names stand in two columns left and right of the body, each with a thin line to its place. `const N = names(host)`, then per
  picture `N.begin(); N.add(element, x, y, {pri, to}); N.end({box, proj})`. It keeps off buttons and cards by itself; `spot(object, direction)` finds a
  good end for the line. `fitview.js`: how far away the camera must stand so that a body or a part fills the picture, also on a phone held upright.
- `python3 tools/preload.py` writes the list of all program files of a page into its `index.html` (between `<!--mods-->`), so that they load side by
  side. Run it after every stamping; `--check` tells which pages are out of date. A program can now be there before the model: a part that needs the
  model or the camera has to wait for it (bodymap.js in the bones simulator).
- Tissue pictures: `tools/tex/gen.py` makes `tex/<kind>_c.webp` (color) and `<kind>_r.webp` (height and slope as three gray pictures, put together in
  the browser), `tools/tex/rough.py` measures how much relief each distance loses; raise `TEXV` in real3d.js. A relief needs the slope: heights that are
  the same for 2 x 2 points (`dFdx`) show as small blocks. The two pictures of a tissue are fetched when a part of that tissue is first drawn
  (`want()`, from the part's `onBeforeRender`, which steps aside after the first drawing), not when its material is made: a simulator makes every
  part at start, also those of layers that are off, and that was 1 to 2 MB of pictures per simulator (2026-12-30).
- `scans/base.bin` (0.5 MB, the real scan slices behind cases and test pictures) is fetched when a case opens (crosslink.js), when a scan is asked for
  (`RealScan.walk/show/get`), or 15 s after the page is up and idle, no longer 2.5 s after start in every simulator.
- A simulator can tell real3d.js in its own shader: `R3D_LAID` (code that lays the picture along its own fibers), `R3D_BARE <condition>` (no tissue
  picture there, wet film and light stay), `R3D_SOFT <0..1>`, `R3D_NOT <condition>` (leave this place alone), `R3D_WET(n)` (its own normal for the wet
  film). A mesh that real3d.js takes for a device but is tissue (a bypass graft) names its kind with `mesh.userData.look = 'vessel'`.
- `node --check file.js` does not find faults in module files: use `node --input-type=module --check < file.js`.
- Lungs: after a change of `lungs.bin` run `lungs/tools/marks.py` (fissures, tube radius, shade), then `meshpack.mjs`.
- Switches for a test: `?sharp=0|1|3` full sharpness on phones, `?line=0` thin lines, `?far=0`, `?fine=0`, `?r3d=0`.

## Reproductive: what the 3D model acts out (reproductive/acts3d.js)

Every step of every reproductive case is cut into sentences, and each sentence becomes a short scene on the 3D model.

- `RULES` (words -> acts) decides what a sentence shows; the first two lines that fit play together. A sentence that names nothing falls back on the illness of the case (`ill`) or its recovery (`heal`).
- New act: add it to `FX.B` as `{tick(t, u), done()}`. An act that moves parts must take them with `hold()`, so that the next scene can take over softly (`blends` in stepfx.js).
- `todo()` writes "What to do" and "Do not" from the treatment plan of the case. The simulator shows them in the step bar, the guided lesson beside the model.
- In a lesson the camera stands at its place at once (`__still`), and the last picture melts into the next one (`swap` in institution/case.js). Keep it so: a flying camera under a fading picture looks like a glitch.
- `window.__acts.scenes(stage, case)` gives the scenes of a step for tests.
