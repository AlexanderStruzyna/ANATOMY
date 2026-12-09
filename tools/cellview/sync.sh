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
