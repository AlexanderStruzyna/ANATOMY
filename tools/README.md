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

## Organ parts explorer (organparts.js)
Root `organparts.js` (copied into each sim folder; brain uses `../`) adds the 🔬 Parts button/panel and an entry in the
Simulators menu. Data per sim: `components.js` (organs → groups → parts with description, function, clinical note and an
optional Commons image search), `partsimg.js` (images fetched by `tools/partsimg/fetch.py`, Wikimedia Commons, slow because
of rate limits) and `partsreuse.js` (parts linked to images the sim already ships: edit `tools/partsimg/reuse-map.json`,
run `node tools/partsimg/reuse.mjs <sim>`; MSK Open-i sprite panels are cropped by `tools/partsimg/oicrop.py`).
After editing organparts.js copy it into every sim folder and bump its `?v=`.

## Forgiving search (smartfind.js)
Root `smartfind.js` (copied into each sim folder; brain uses `../`) defines `window.SMARTFIND`, loaded by a plain
`<script>` at the end of each `<head>`. Every search box uses it: typos, partial words, British/US spelling, joined words
("footdrop"), ~1,400 abbreviations/lay terms/synonyms (two-way `SYN` lines) and drug-class shorthands (one-way `MORE`).
`SMARTFIND.rank(q, items, textOf, nameOf)` returns best matches first (`.partial`/`.fuzzy` when nothing matched exactly);
`SMARTFIND.test(q, text)` is the drop-in for `text.toLowerCase().includes(q)`. After editing it, copy it into every sim
folder. Add new synonyms as a `SYN` line (all words in a line mean the same thing) and keep hyper/hypo forms on separate lines.
