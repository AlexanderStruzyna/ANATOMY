"""Packs transparent stills of the simulators' 3D models into /art/<name>.webp for the drawn animations (G.art in cellview.js).
python3 tools/art/pack.py <folder with pngs> [max side]   Keeps the largest pieces, trims the empty rim, softens an edge that was cut by the picture border."""
import sys, os, glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src = sys.argv[1]; M = int(sys.argv[2]) if len(sys.argv) > 2 else 760
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art'); os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(src + '/*.png')):
    a = np.array(Image.open(f).convert('RGBA')).astype(np.float32); al = a[..., 3]
    lab, n = nd.label(al > 60)
    if n > 1:
        sz = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); keep = np.isin(lab, [i + 1 for i in range(n) if sz[i] > sz.max() * .02]); al = al * nd.binary_dilation(keep, iterations=3)
    h, w = al.shape
    for ax, rev in ((0, 0), (0, 1), (1, 0), (1, 1)):   # cut by the border: fade over 7%
        e = np.take(al, -1 if rev else 0, axis=ax)
        if (e > 60).sum() > 12:
            L = al.shape[ax]; r = np.clip(np.arange(L) / (L * .07), 0, 1); r = r[::-1] if rev else r; al = al * (r[:, None] if ax == 0 else r[None, :])
    a[..., 3] = al; ys, xs = np.where(al > 12); im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).crop((xs.min() - 0, ys.min(), xs.max() + 1, ys.max() + 1)); im.thumbnail((M, M), Image.LANCZOS)
    n = os.path.basename(f)[:-4]; im.save(f'{out}/{n}.webp', quality=84, method=6); print(n, im.size, os.path.getsize(f'{out}/{n}.webp') // 1024, 'KB')
