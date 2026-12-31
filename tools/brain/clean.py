# Cleans the packed scan of the brain's inside (brain-sim/brainin.webp, made by inside.py) in place, so that the cut faces show no
# speckle: usage  python3 tools/brain/clean.py [brain-sim/brainin.webp]  (env Q = webp quality, default 86).
# 1. Isolated dark specks inside the tissue, and gaps of 1 to 4 mm inside gray matter (the cut lenticulostriate vessels and iron-dark voxels of the putamen and pallidum,
#    1 to 4 mm wide, which the faces painted as a cluster of dark holes with pale rims) are filled from the nearest tissue voxel.
#    A sulcus is left alone: its sheet of fluid reaches the outside, so it belongs to the big outside component.
# 2. The outside, up to 8 mm from the brain, takes the value of the nearest voxel of solid tissue, so that where the model's surface
#    bulges past the fitted scan the face shows cortex, not a jagged dark rim of background blocks. The faces of the volume stay empty.
# Run it on the scan as inside.py wrote it (git: the version before the first clean), not on its own output: the outside would grow again.
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'brain-sim', 'brainin.webp')
M = json.load(open(P[:-5] + '.json')); nx, ny, nz = M['n']; cols, gap = M['cols'], M['gap']
img = np.asarray(Image.open(P).convert('L')); u8 = np.zeros((nx, ny, nz), np.uint8)
for zi in range(nz):
    r, c = divmod(zi, cols); u8[:, :, zi] = img[r * (ny + gap):r * (ny + gap) + ny, c * (nx + gap):c * (nx + gap) + nx].T
FLUID, SOLID, GRAY = 75, 99, 170   # vol * 220: fluid below .34, solid tissue above .45, clearly gray matter above .77 (cutreal.js scanCol)
bg = u8 < 12
lab, n = ndi.label(bg); border = np.unique(np.concatenate([lab[0].ravel(), lab[-1].ravel(), lab[:, 0].ravel(), lab[:, -1].ravel(), lab[:, :, 0].ravel(), lab[:, :, -1].ravel()]))
outside = np.isin(lab, border[border > 0])
dark = (u8 < FLUID) & ~outside
lab, n = ndi.label(dark); sheets = np.isin(lab, np.unique(lab[ndi.binary_dilation(outside, iterations=2) & dark]))   # a sulcus: its sheet of fluid reaches the outside
sizes = ndi.sum(dark, lab, range(1, n + 1)); small = np.isin(lab, 1 + np.flatnonzero(sizes < 120)) & ~sheets
solid = u8 >= SOLID; gm = u8 >= GRAY
idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True); fill = u8[tuple(idx)]
dg, ig = ndi.distance_transform_edt(~gm, return_distances=True, return_indices=True); fillg = u8[tuple(ig)]
out = u8.copy(); out[small] = fill[small]
# 1b. gaps of 1 to 4 mm inside gray matter (the dots of the putamen and pallidum, paler than fluid but darker than gray): closed, unless the gap is a sulcus
r = 2; z = np.arange(-r, r + 1); ball = (z[:, None, None] ** 2 + z[None, :, None] ** 2 + z[None, None, :] ** 2) <= r * r
gaps = ndi.binary_closing(gm, structure=ball) & ~gm & ~outside
lab, n = ndi.label(gaps); sizes = ndi.sum(gaps, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.flatnonzero(sizes < 150)) & ~np.isin(lab, np.unique(lab[gaps & sheets]))
out[keep] = np.maximum(out[keep], fillg[keep])
# 2. the outside near the brain: the nearest gray matter (within 5 mm), else the nearest solid tissue (the brainstem's surface is white)
near = outside & (ndi.distance_transform_edt(outside) <= 8)
out[near] = np.where(dg[near] <= 5, fillg[near], fill[near])
# the faces of the volume stay empty where they were: the shader repeats the last voxel beyond the volume (clamped sampling), so a filled
# face would paint a band of tissue running off to infinity (seen once as an amber band leaving the front of the brain in an axial slice)
face = np.zeros_like(near); face[0] = face[-1] = True; face[:, 0] = face[:, -1] = True; face[:, :, 0] = face[:, :, -1] = True; out[face & near] = 0
print('dark specks filled: %d voxels; gray gaps closed: %d voxels; outside filled: %d voxels' % (small.sum(), keep.sum(), near.sum()))
img2 = np.zeros_like(img)
for zi in range(nz):
    r, c = divmod(zi, cols); img2[r * (ny + gap):r * (ny + gap) + ny, c * (nx + gap):c * (nx + gap) + nx] = out[:, :, zi].T
Image.fromarray(img2).save(P, 'WEBP', quality=int(os.environ.get('Q', '86')), method=6)
print('wrote', P, os.path.getsize(P) // 1024, 'kB')
