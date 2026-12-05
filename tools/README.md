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
