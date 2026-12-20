#!/bin/sh
# Copy the shared close-up viewer and each simulator's scenes into the simulator folders.
# Source of truth: /cellview.js and tools/cellview/<sim>.js
cd "$(dirname "$0")/../.." || exit 1
for f in tools/cellview/*.js; do
  sim=$(basename "$f" .js); [ "$sim" = shot ] && continue
  [ -d "$sim" ] || continue
  cp "$f" "$sim/cellscn.js"
  [ "$sim" = brain-sim ] || cp cellview.js "$sim/cellview.js"
done
# Second set of scenes (2026-12-20): tools/cellview/more/<sim>.js -> <sim>/cellscn2.js (loaded after cellscn.js)
for f in tools/cellview/more/*.js; do
  sim=$(basename "$f" .js)
  [ -d "$sim" ] || continue
  cp "$f" "$sim/cellscn2.js"
done
# blood keeps its first set in blood/cellscn.js (no tools source) but still needs the shared viewer
cp cellview.js blood/cellview.js
# 🩸 blood lab links (2026-12-20): every body sim gets a copy of /bloodlink.js (brain-sim loads ../bloodlink.js)
for sim in digestive endocrine heart lungs musculoskeletal nervous-system renal reproductive vascular; do cp bloodlink.js "$sim/bloodlink.js"; done
