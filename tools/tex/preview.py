"""Contact sheet of the tissue pictures as they would look lit on a flat surface: python3 tools/tex/preview.py out.png [kind ...]"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tex')
# base colour (sRGB) and second colour per tissue, the same table real3d.js uses
BASE = dict(muscle=((0.62, 0.20, 0.17), (0.93, 0.80, 0.76)), tendon=((0.86, 0.83, 0.76), (0.90, 0.80, 0.55)), bone=((0.89, 0.85, 0.75), (0.85, 0.62, 0.55)),
            cartilage=((0.80, 0.86, 0.88), (0.70, 0.82, 0.92)), fat=((0.93, 0.78, 0.36), (0.70, 0.16, 0.12)), organ=((0.50, 0.17, 0.14), (0.25, 0.06, 0.08)),
            gland=((0.85, 0.66, 0.50), (0.93, 0.80, 0.42)), gut=((0.88, 0.62, 0.58), (0.60, 0.10, 0.10)), mucosa=((0.85, 0.42, 0.42), (0.55, 0.08, 0.10)),
            brain=((0.89, 0.64, 0.68), (0.62, 0.10, 0.12)), vessel=((0.72, 0.15, 0.12), (0.95, 0.85, 0.80)), wall=((0.88, 0.70, 0.61), (0.95, 0.87, 0.80)), nerve=((0.95, 0.88, 0.60), (0.70, 0.18, 0.14)),
            skin=((0.85, 0.66, 0.55), (0.80, 0.42, 0.38)), lung=((0.88, 0.60, 0.60), (0.20, 0.18, 0.19)), membrane=((0.85, 0.88, 0.90), (0.65, 0.14, 0.12)),
            heart=((0.60, 0.16, 0.14), (0.93, 0.78, 0.36)), clot=((0.30, 0.03, 0.04), (0.62, 0.45, 0.35)))
def lin(c): return np.asarray(c, float) ** 2.2
def show(kind, size=384, rep=1.5):
    C = np.asarray(Image.open(os.path.join(TEX, kind + '_c.webp')).convert('RGB'), float) / 255 * 2
    S = np.asarray(Image.open(os.path.join(TEX, kind + '_r.webp')).convert('L'), float) / 255   # three gray pictures one above the other, each with a rim of 16 points
    w = S.shape[1]; R = np.stack([S[i * w + 16:(i + 1) * w - 16, 16:w - 16] for i in range(3)], -1)
    n = C.shape[0]; R = R.repeat(n // R.shape[0], 0).repeat(n // R.shape[1], 1); idx = (np.arange(int(n * rep)) % n)
    C = C[np.ix_(idx, idx)]; R = R[np.ix_(idx, idx)]
    base, over = BASE[kind]
    alb = lin(base)[None, None, :] * C
    alb = alb * (1 - R[..., 2:3]) + lin(over)[None, None, :] * R[..., 2:3]
    nx = (R[..., 0] * 2 - 1); ny = (R[..., 1] * 2 - 1); nz = np.sqrt(np.clip(1 - nx * nx - ny * ny, 0.05, 1))
    L = np.array([-0.45, -0.5, 0.74]); L /= np.linalg.norm(L)
    nl = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    Hh = np.array([L[0], L[1], L[2] + 1.0]); Hh /= np.linalg.norm(Hh)
    nh = np.clip(nx * Hh[0] + ny * Hh[1] + nz * Hh[2], 0, 1)
    spec = nh ** 60 * 0.35
    col = alb * (0.28 + 0.9 * nl[..., None]) + spec[..., None]
    col = np.clip(col, 0, 1) ** (1 / 2.2)
    im = Image.fromarray((col * 255).astype(np.uint8)).resize((size, size), Image.LANCZOS)
    ImageDraw.Draw(im).text((8, 6), kind, fill=(255, 255, 255))
    return im
if __name__ == '__main__':
    out = sys.argv[1]; kinds = sys.argv[2:] or list(BASE)
    cols = min(len(kinds), 6); rows = (len(kinds) + cols - 1) // cols; S = 384
    sheet = Image.new('RGB', (cols * S, rows * S), (0, 0, 0))
    for i, k in enumerate(kinds): sheet.paste(show(k, S), ((i % cols) * S, (i // cols) * S))
    sheet.save(out)
