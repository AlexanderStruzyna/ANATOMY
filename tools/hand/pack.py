"""Packs the pictures of cramp.js into one sheet: python3 tools/hand/pack.py OUTDIR heart/img/h4/hand.webp [columns=4] [cell width=520]"""
import sys, glob
import numpy as np
from PIL import Image
D, OUT = sys.argv[1:3]; C = int(sys.argv[3]) if len(sys.argv) > 3 else 4; W = int(sys.argv[4]) if len(sys.argv) > 4 else 520
L = sorted(glob.glob(D + '/k*-b.png')); out = []
for f in L:
    b, w = (np.asarray(Image.open(x).convert('RGB'), float) for x in (f, f.replace('-b.', '-w.')))
    a = np.clip(1 - (w - b).mean(2) / 255, 0, 1); rgb = np.clip(b / np.maximum(a, .02)[..., None], 0, 255)
    n = a.shape[1]; x = np.arange(n) / n; a = a * np.clip((1 - x) / .16, 0, 1) ** 1.2          # the forearm fades out at the right
    pm = Image.fromarray(np.dstack([rgb * a[..., None] , a * 255]).round().astype('uint8'), 'RGBA'); h = round(W * a.shape[0] / n)
    s = np.asarray(Image.merge('RGBA', [c.resize((W, h), Image.LANCZOS) for c in pm.split()]), float); q = s[..., 3:] / 255
    out.append(Image.fromarray(np.dstack([np.clip(s[..., :3] / np.maximum(q, .01), 0, 255), s[..., 3]]).round().astype('uint8'), 'RGBA'))
h = out[0].size[1]; sheet = Image.new('RGBA', (W * C, h * -(-len(out) // C)))
for i, m in enumerate(out): sheet.paste(m, (i % C * W, i // C * h))
sheet.save(OUT, quality=86, method=6); print(OUT, sheet.size, len(out), 'cells', W, h)
