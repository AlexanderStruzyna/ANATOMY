#!/bin/bash
# The whole heart from the original scan: about 6 minutes on 4 cores. Start it in an empty folder:
#   mkdir /tmp/heart && cd /tmp/heart && BODYPARTS3D=<folder with the BodyParts3D .stl files> bash <repository>/tools/heart/run.sh
# Needs python3 with numpy, scipy, trimesh (embreex), manifold3d, scikit-image, fast_simplification, pillow; node; meshoptimizer in tools/.
set -e; H=$(cd "$(dirname "$0")" && pwd); R=$(cd "$H/../.." && pwd); export BODYPARTS3D
# the wall, the lungs, bones and so on come from the model before the rebuild
git -C $R show 3668861:heart/heart.bin > heart.live.bin; git -C $R show 3668861:heart/meta.json > meta.live.json; git -C $R show 3668861:heart/flow/outer.bin > outer0.bin
cp heart.live.bin heart0.bin; cp meta.live.json meta0.json
step() { echo "== $*"; "$@" > log_$(basename ${2%.*})_${3:-}.txt; }
step python3 $H/a2.py; step python3 $H/a3.py               # middle lines of the scanned coronary arteries and veins, as a tree of branches
step python3 $H/b1.py; step node $H/b2.mjs                 # smooth branches with radii, and their tubes
step python3 $H/b3.py; step python3 $H/b5.py; step python3 $H/b3.py      # fat in the grooves; the 1,500 fine vessels (fine/heartnet.bin); the fat once more around them
step python3 $H/g3.py; step python3 $H/w2.py; step python3 $H/w3.py      # aorta and great veins as smooth trees; the wall and the four cavities as cells
step python3 $H/v2.py                                      # where the leaflets hang and where the papillary muscles end (numbers for heart/valves3d.js)
for g in A V I pa pv; do step python3 $H/g6.py $g; done    # every great vessel as a tube with a wall, a lining and straight cut ends
for g in lv rv ra; do step python3 $H/trab2.py $g & done; wait           # papillary muscles, muscle ridges, comb muscles
step python3 $H/b4.py                                      # light in the grooves, vessels bedded into the fat, everything into heart0.bin
[ -n "$DRY" ] && { cmp heart0.bin $DRY && echo same; exit; }      # DRY=<heart0.bin of an earlier run>: only compare
cp heart0.bin $R/heart/heart.bin; cp meta0.json $R/heart/meta.json; cd $R/tools
node meshsort.mjs ../heart heart.bin $OLDPWD/outer0.bin ../heart/flow/outer.bin 0; STEP=0.001 node meshpack.mjs ../heart heart.bin
echo "now, in tools/: node packjs.mjs ../heart heart.mpk heartbin.js; node heart/borrow.mjs for the simulators that borrow this heart (it prints what to pack anew); and raise the numbers of heart.mpk, heart.bin, meta.json, outer.bin and heartnet.bin"
