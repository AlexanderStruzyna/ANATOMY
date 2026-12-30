"""Tissue surface pictures for the shared 3D look (real3d.js). Run: python3 tools/tex/gen.py [kind ...]
Writes two seamless pictures per tissue into /tex:
  <kind>_c.webp  colour variation. The simulator's own colour of a part is multiplied by (picture * 2), so mid grey changes nothing.
  <kind>_r.webp  the relief: three gray pictures one above the other, each with a rim of RIM points that repeats the other side.
                 Slope across, slope along (a normal map), and where the tissue's second colour shows (fascia, fat, small vessels).
                 real3d.js puts them together again as red, green and blue of one picture. One coloured webp
                 of the same weight keeps colours at half the resolution and in blocks of 16 points: muscle fibers lost a
                 third of their relief that way, skin three quarters, and wet highlights showed a mosaic.
  <kind>_n.webp  the same as one coloured picture, only for the kinds in FLAT (tissuefx.js, the drawn close-ups, reads those).
Fibres, when a tissue has them, run up the picture (the v axis); real3d.js turns that axis along each muscle.
Everything is made from filtered noise, cell patterns and grown vessel trees in tools/tex/lib.py; no photographs are used."""
import sys, os
import numpy as np
from PIL import Image
from lib import *

N = 512
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tex')

RIM = 16
FLAT = ('clot', 'organ', 'bone', 'vessel')
HALF = ('wall', 'pia')                                            # fine drawing in the color, a relief of half that size
# how finely each relief is stored: a tenth of it may get lost, flat ones need more care than rough ones
FINE = dict(muscle=76, tendon=80, bone=78, cartilage=93, fat=76, organ=88, gland=80, gut=84, mucosa=78, brain=84, pia=84, vessel=90, wall=74, nerve=82, skin=70, lung=80, membrane=84, heart=88, clot=92)

LESS = dict(wall=82, pia=84)                                         # quality of the color picture, 95 if not named here

def save(kind, C, H, O, slope, qn=92):
    os.makedirs(OUT, exist_ok=True)
    C = np.clip(C / 2.0, 0, 1)
    nx, ny = normal_from_height(H, slope)
    R = np.stack([nx, ny, np.clip(O, 0, 1)], -1)
    if kind in HALF: m = R.shape[0] // 2; R = R.reshape(m, 2, m, 2, 3).mean((1, 3))
    Image.fromarray((C * 255 + 0.5).astype(np.uint8)).save(os.path.join(OUT, kind + '_c.webp'), quality=LESS.get(kind, 95), method=6)
    R8 = (R * 255 + 0.5).astype(np.uint8)
    if kind in FLAT: Image.fromarray(R8).save(os.path.join(OUT, kind + '_n.webp'), quality=qn, method=6)
    S = np.concatenate([np.pad(R8[..., i], RIM, mode='wrap') for i in range(3)], 0)
    Image.fromarray(S).convert('RGB').save(os.path.join(OUT, kind + '_r.webp'), quality=FINE[kind], method=6)
    return C, R

def tint(n, lum, warm=0.0, red=0.0):
    """colour multiplier from a luminance change (around 0), a warm/cool shift and a red/pale shift"""
    c = np.ones((n, n, 3))
    c *= (1 + lum)[..., None]
    c[..., 0] *= 1 + warm * 0.5 + red * 0.35; c[..., 1] *= 1 - red * 0.45; c[..., 2] *= 1 - warm * 0.6 - red * 0.35
    return c

# ---------------------------------------------------------------- tissues
def muscle(n=1024, s=11):
    px = n / 512.0
    slow = lambda kx, ky: power(2.4, 1, 7)(kx, ky) * np.exp(-(ky / 2.2) ** 2)
    dx = field(n, slow, s + 7) * 7.0 * px                             # bundles wander a little instead of running ruler-straight
    d1, w1, i1 = strands(n, 17, s, dx)                                # fascicles: long bundles, a few millimeters wide, running the whole length
    d2, w2, i2 = strands(n, 23, s + 1, dx * 1.2 + field(n, slow, s + 8) * 4.0 * px)
    m = smooth(-0.3, 0.3, field(n, power(2.6, 1, 3), s + 9))          # here and there one set of bundles hands over to another
    groove = mix(smooth(1.8 * px, 0.2 * px, d1), smooth(1.8 * px, 0.2 * px, d2), m)   # perimysium between bundles
    belly = mix(np.sqrt(np.clip(1 - (1 - 2 * d1 / w1) ** 2, 0, 1)), np.sqrt(np.clip(1 - (1 - 2 * d2 / w2) ** 2, 0, 1)), m)
    idm = mix(i1, i2, m)
    fine = warp(fibres(n, s + 2, 70, 300, 1.5, 0.45), dx, 0)          # the fibers themselves
    mid = warp(fibres(n, s + 3, 24, 80, 1.2, 0.6), dx, 0)
    cloud = field(n, power(2.3, 1, 10), s + 3)
    H = belly * 0.85 + fine * 0.2 + mid * 0.12 - groove * 0.35 + cloud * 0.12
    lum = fine * 0.04 + mid * 0.03 + (belly - 0.8) * 0.10 - groove * 0.20 + (idm - 0.5) * 0.08 + cloud * 0.018
    C = tint(n, lum, warm=cloud * 0.02 + (idm - 0.5) * 0.03, red=(idm - 0.5) * 0.05 - groove * 0.06)
    wisp = warp(fibres(n, s + 4, 3, 26, 1.0, 1.2), dx, 0)
    film = smooth(1.3, 2.8, wisp) * (0.4 + 0.6 * pct(field(n, power(2.2, 1, 5), s + 6)))   # thin pale fascia here and there
    O = np.clip(film * 0.38 + groove * 0.22, 0, 1)
    return C, H, O, 2.6

def tendon(n=N, s=21):
    """tendon, ligament, aponeurosis: straight parallel bundles, satin smooth, with the fine cross banding real tendon has"""
    dx = field(n, power(2.6, 1, 3), s + 5) * 1.6                           # almost straight: waves this size look like cloth
    fine = warp(fibres(n, s, 60, 230, 1.2, 0.5), dx, 0)
    mid = warp(fibres(n, s + 1, 16, 60, 0.9, 0.7), dx, 0)                  # bundles, about half a millimeter to a millimeter wide
    wide = warp(fibres(n, s + 4, 4, 14, 0.5, 0.9), dx, 0)
    y = np.mgrid[0:n, 0:n][0] / n
    crimp = np.sin(2 * np.pi * (y * 44 + field(n, power(2.5, 1, 6), s + 2) * 1.1 + mid * 0.3))
    H = fine * 0.22 + mid * 0.42 + wide * 0.16 + crimp * 0.03
    lum = fine * 0.02 + mid * 0.03 + wide * 0.016 + crimp * 0.007
    C = tint(n, lum, warm=wide * 0.02 + mid * 0.012)
    O = smooth(1.2, 2.6, mid) * 0.3                                        # the thin glassy tissue between bundles
    return C, H, O, 1.5

def bone(n=1024, s=31):
    """cortical bone: fine grain along the shaft, vessel holes of many sizes that gather in patches, short open grooves, uneven ivory"""
    r = rng(s + 9)
    bend = field(n, power(2.6, 1, 4), s + 6) * 5
    grain = warp(fibres(n, s + 1, 40, 260, 16.0, 0.55), bend, 0)            # lamellae: hair-fine, short
    broad = warp(fibres(n, s + 2, 5, 40, 4.0, 0.9), bend * 1.5, 0)
    grit = field(n, band(230, 120), s)
    lumps = field(n, power(1.9, 5, 90), s + 3)                             # slightly uneven surface, no large dents
    cloud = field(n, power(2.4, 1, 7), s + 4)
    stain = field(n, power(2.1, 2, 24), s + 5)
    gather = smooth(0.1, 1.7, field(n, power(2.6, 1, 6), s + 7))           # where vessel holes gather
    pit = np.zeros((n, n)); deep = np.zeros((n, n))
    y, x = np.mgrid[-24:25, -24:25].astype(np.float64)
    placed = 0
    while placed < 2400:
        cx, cy = r.random(2) * n
        if r.random() > 0.05 + 0.95 * gather[int(cy), int(cx)] ** 1.5: continue
        placed += 1
        rad = min(5.0, 0.7 * np.exp(r.normal() * 0.6 + 0.1)); ln = 1.2 + r.random() * 1.6; tilt = r.normal() * 0.25
        u = (x + y * tilt) / rad; v = y / (rad * ln); d = np.hypot(u, v)
        a = np.clip(1.35 - d, 0, 1) ** 1.2 * min(1.0, 0.35 + rad / 4.0)
        X = (np.arange(-24, 25) + int(cx)) % n; Y = (np.arange(-24, 25) + int(cy)) % n; ix = np.ix_(Y, X)
        pit[ix] = np.maximum(pit[ix], a); deep[ix] = np.maximum(deep[ix], a * rad / 4.0)
    slit = smooth(1.9, 3.2, warp(fibres(n, s + 8, 60, 200, 9.0, 0.3), bend, 0)) * (0.25 + 0.75 * gather)   # short open grooves along the grain
    H = grain * 0.04 + broad * 0.03 + grit * 0.008 + lumps * 0.2 + cloud * 0.12 - np.clip(deep, 0, 1.2) * 1.5 - slit * 0.28
    lum = grain * 0.016 + broad * 0.02 + cloud * 0.035 + stain * 0.028 - slit * 0.05
    C = tint(n, lum, warm=np.clip(stain * 0.06 + cloud * 0.045 + 0.02, -0.01, 0.3) - 0.04, red=0)     # ivory to yellow, never bluish
    O = np.clip(pit * 0.85 + slit * 0.4 + smooth(1.2, 3.2, stain) * 0.16, 0, 1)       # second color: brown in holes, grooves and a few stains
    return C, H, O, 1.35

def cartilage(n=N, s=41):
    cloud = field(n, power(2.8, 1, 8), s)
    fine = field(n, band(60, 40), s + 1)
    H = cloud * 0.5 + fine * 0.05
    lum = cloud * 0.03 + fine * 0.006
    C = tint(n, lum, warm=-cloud * 0.035, red=0)
    O = smooth(0.8, 2.3, field(n, power(2.6, 1, 6), s + 2)) * 0.5   # slightly more see-through, bluer patches
    return C, H, O, 0.9

def fat(n=N, s=51):
    """fat as it lies in the body: glossy, soft lobules of very different size, like small cushions pressed together, with smaller
    ones inside, thin septa between them and the finest red vessels in the septa. The pattern is bent, or its rows show"""
    bx = field(n, power(2.2, 1, 14), s + 5) * n * 0.030; by = field(n, power(2.2, 1, 14), s + 6) * n * 0.030
    f1, f2, idm = cells(n, 11, s, 0.98, dx=bx, dy=by)
    edge = f2 - f1
    dome = np.sqrt(np.clip(1 - (f1 / 0.98) ** 2, 0, 1))                 # each lobule bulges like a ball pressed against its neighbors
    f1b, f2b, idb = cells(n, 29, s + 1, 0.98, dx=bx * 0.8, dy=by * 0.8)  # small lobules inside the big ones
    dome2 = np.sqrt(np.clip(1 - (f1b / 0.98) ** 2, 0, 1))
    part = smooth(-0.8, 0.9, field(n, power(2.2, 2, 12), s + 7))       # in places only
    fine = field(n, band(90, 50), s + 2)
    H = blur(dome, 1.2) * 1.0 + blur(dome2, 0.9) * (0.10 + 0.34 * part) + fine * 0.008
    crease = smooth(0.16, 0.0, edge)
    cloud = field(n, power(2.3, 1, 8), s + 3)
    lum = (dome - 0.85) * 0.22 - crease * 0.10 + (dome2 - 0.85) * 0.12 * part + (idm - 0.5) * 0.10 + cloud * 0.035
    C = tint(n, lum, warm=(idm - 0.5) * 0.14 + (idb - 0.5) * 0.05, red=(1 - dome) * 0.10 + crease * 0.05 + cloud * 0.02)
    v = vessels(n, s + 4, trunks=6, r0=1.7, wander=0.3, branch=0.05, rmin=0.4, length=500)
    septa = smooth(0.10, 0.0, edge)
    O = np.clip(blur(v, 0.6) * 1.0 + septa * 0.22, 0, 1)             # thin red vessels in the septa
    return C, H - H.mean(), O, 5.2

def organ(n=N, s=61):
    """smooth capsule of a solid organ: liver, spleen, kidney"""
    cloud = field(n, power(2.4, 1, 10), s)
    mott = field(n, band(9, 5), s + 1)
    fine = field(n, band(110, 60), s + 2)
    f1, f2, idm = cells(n, 46, s + 3, 0.9)                           # faint lobular pattern under the capsule
    lob = smooth(0.0, 0.22, f2 - f1)
    H = cloud * 0.5 + fine * 0.035 + (lob - 0.8) * 0.12
    lum = cloud * 0.07 + mott * 0.045 + fine * 0.01 + (lob - 0.8) * 0.06
    C = tint(n, lum, warm=mott * 0.05 - cloud * 0.03, red=(idm - 0.5) * 0.04 + cloud * 0.03)
    v = vessels(n, s + 4, trunks=4, r0=1.5, wander=0.2, branch=0.045, rmin=0.4, length=420)
    O = np.clip(blur(v, 0.7) * 0.9, 0, 1)
    return C, H, O, 1.5

def gland(n=1024, s=71):
    """lobulated gland: pancreas, salivary glands, thymus. Soft, moist lobules half a centimeter wide with smaller ones inside,
    thin clefts with a little fat and the finest vessels"""
    bx = field(n, power(2.4, 1, 14), s + 5) * n * 0.014; by = field(n, power(2.4, 1, 14), s + 6) * n * 0.014
    f1, f2, idm = cells(n, 7, s, 0.95, dx=bx, dy=by)
    g1, g2, idg = cells(n, 19, s + 1, 0.95, dx=bx * 0.8, dy=by * 0.8)
    edge = f2 - f1; fine = g2 - g1
    dome = np.sqrt(np.clip(1 - np.clip(1 - edge / 0.75, 0, 1) ** 2, 0, 1)); dome2 = np.sqrt(np.clip(1 - np.clip(1 - fine / 0.6, 0, 1) ** 2, 0, 1))
    grain = field(n, power(1.6, 20, 200), s + 2); cloud = field(n, power(2.3, 1, 8), s + 3)
    H = blur(dome, 4) * 0.62 + blur(dome2, 2.5) * 0.24 + grain * 0.012 + cloud * 0.16
    cleft = smooth(0.13, 0.0, edge); cl2 = smooth(0.11, 0.0, fine) * 0.3
    lum = (dome - 0.75) * 0.10 + (dome2 - 0.75) * 0.05 + (idm - 0.5) * 0.09 + (idg - 0.5) * 0.05 + grain * 0.008 + cloud * 0.03
    C = tint(n, lum, warm=(idm - 0.5) * 0.10 + cloud * 0.03, red=(idg - 0.5) * 0.06 + (idm - 0.5) * 0.05)
    v = vessels(n, s + 4, trunks=9, r0=1.9, wander=0.28, branch=0.05, rmin=0.5, length=420)
    C[..., 0] *= 1 + 0.12 * blur(v, 0.8); C[..., 2] *= 1 - 0.30 * blur(v, 0.8)
    O = np.clip(blur(cleft, 1.5) * 0.55 + blur(cl2, 1.2) * 0.4, 0, 1)       # second color: fat and shade in the clefts
    return C, H, O, 2.6

def gut(n=1024, s=81):
    """serosa of bowel, stomach, bladder, uterus: smooth and wet. Its vessels run around the tube (the u axis here, the length of
    the gut is v): each artery with its vein, rising from below, forking at narrow angles and thinning out"""
    cloud = field(n, power(2.5, 1, 8), s)
    fine = field(n, power(1.8, 12, 160), s + 5)
    bend = field(n, power(2.6, 1, 4), s + 6)
    bands = warp(fibres(n, s + 1, 14, 120, 1.6, 0.8), bend * 14, 0)       # the outer muscle coat, along the gut, seen through the serosa
    art = np.zeros((n, n)); vein = np.zeros((n, n)); r = rng(s + 3); px = n / 7.0 / 10   # pixels in a millimeter
    rows = 9
    for i in range(rows):
        way = 0.0 if i % 2 else np.pi                                      # from one side, then from the other
        y0 = (i + 0.5 + (r.random() - 0.5) * 0.7) * n / rows; x0 = r.random() * n; big = 0.75 + 0.5 * r.random()
        for buf, dy, rad, seed in ((art, 0.0, 0.34, 1), (vein, 0.95 + 0.5 * r.random(), 0.5, 2)):
            grow(buf, x0, y0 + dy * px, way, rad * px * big, 0.115 * px, (3.6 + 2.2 * r.random()) * 10 * px, rng(s * 100 + i), px)
    net = vessels(n, s + 4, trunks=34, r0=1.25, wander=0.3, branch=0.06, rmin=0.45, length=260)       # the finest branches between them
    a = blur(art, 0.8); v = blur(vein, 1.0); c = blur(net, 0.7)
    blush = blur(np.maximum(art, vein), 16)
    H = cloud * 0.35 + bands * 0.035 + fine * 0.05 + blur(art, 2.2) * 0.35 + blur(vein, 2.6) * 0.42
    C = tint(n, cloud * 0.045 + bands * 0.010 + fine * 0.012, warm=cloud * 0.03, red=cloud * 0.02 + blush * 0.10)
    # arteries bright, veins bluish. The green of this picture is also used enlarged for the large clouds, so it stays free of vessels
    C[..., 0] *= 1 + 0.10 * a - 0.34 * v; C[..., 2] *= 1 - 0.05 * a + 0.30 * v
    O = np.clip(a * 0.72 + v * 0.62 * (1 - a) + c * 0.30, 0, 1)
    return C, H, O, 1.3

def grow(buf, x, y, th, rad, rmin, left, r, px, start=True):
    """one vessel and its branches, along heading th; starts out of sight and thins out"""
    n = buf.shape[0]; way = th; step = max(1.0, 0.16 * px); run = 0.0; rad0 = rad; next_ = (3 + 5 * r.random()) * px; side = 1 if r.random() < 0.5 else -1; curl = 0.0
    while left > 0 and rad > rmin:
        up = min(1.0, run / (6.0 * px)) if start else 1.0
        stamp(buf, x % n, y % n, max(rad * (0.55 + 0.45 * up), 0.5), up * min(1.0, 0.55 + 0.45 * rad / (0.3 * px)))
        curl = curl * 0.9 + (r.random() - 0.5) * 0.055; th += curl + np.sin(way - th) * 0.05
        x += np.cos(th) * step; y += np.sin(th) * step; run += step; left -= step; rad *= 1 - 0.0042 * step / (0.16 * px)
        next_ -= step
        if next_ < 0 and rad > rmin * 1.25:
            a = 0.35 + 0.45 * r.random(); grow(buf, x, y, th + side * a, rad * (0.62 + 0.16 * r.random()), rmin, left * 0.8, r, px, False)
            th -= side * a * 0.35; rad *= 0.9; side = -side if r.random() < 0.8 else side; next_ = (3 + 6 * r.random()) * px * (0.6 + 0.8 * rad / rad0)

def mucosa(n=N, s=91):
    f1, f2, idm = cells(n, 52, s, 0.9)
    dome = smooth(0.0, 0.5, f2 - f1)
    cloud = field(n, power(2.5, 1, 8), s + 1)
    H = dome * 0.5 + cloud * 0.5
    lum = (dome - 0.8) * 0.08 + cloud * 0.05 + (idm - 0.5) * 0.03
    C = tint(n, lum, warm=cloud * 0.03, red=(idm - 0.5) * 0.04 + cloud * 0.04)
    v = vessels(n, s + 3, trunks=9, r0=1.3, wander=0.3, branch=0.07, rmin=0.36, length=360)
    O = np.clip(blur(v, 0.6) * 0.8, 0, 1)
    return C, H, O, 2.0

def brain(n=N, s=101):
    """pial surface: smooth and moist, with arteries and veins running over it"""
    cloud = field(n, power(2.6, 1, 7), s)
    fine = field(n, band(100, 60), s + 1)
    a = vessels(n, s + 2, trunks=6, r0=2.2, wander=0.24, branch=0.06, rmin=0.38, length=800, twig=0.7)
    ve = vessels(n, s + 3, trunks=4, r0=3.0, wander=0.16, branch=0.045, rmin=0.5, length=700, twig=0.7)
    cap = vessels(n, s + 4, trunks=16, r0=0.95, wander=0.4, branch=0.08, rmin=0.36, length=240)
    art = blur(a, 0.6); vein = blur(ve, 0.8); capb = blur(cap, 0.5) * 0.55
    H = cloud * 0.35 + fine * 0.03 + blur(a, 1.2) * 0.45 + blur(ve, 1.5) * 0.55
    lum = cloud * 0.035 + fine * 0.006 - vein * 0.3
    C = tint(n, lum, warm=-vein * 0.3 + cloud * 0.02, red=cloud * 0.02 - vein * 0.1)   # veins: darker and bluer
    O = np.clip(np.maximum(art, capb), 0, 1)                           # arteries and capillary blush: second colour
    return C, H, O, 1.6

def pia(n=1024, s=131):
    """surface of the living brain (brain simulator, where the vessels down to 0.2 mm are real shapes): glassy smooth, with the last fine twigs of the pia,
    each a small winding tree of its own, tiny dots where they dive into the cortex, and an uneven blush"""
    r = rng(s); px = n / 40.0                                             # points per millimeter
    A = colony(r, 40.0, 81, 1.08, 5.0, step=0.22, jitter=0.55, tip=0.023); V = colony(r, 40.0, 26, 2.1, 7.0, step=0.28, jitter=0.45, tip=0.028)
    grow = lambda L: lines(n, [(x * px, y * px, w * px, 1.0) for x, y, w in L]); a = grow(A); v = grow(V)
    e = [(x[-1] * px, y[-1] * px) for x, y, w in A if w[-1] < 0.015][::3]; d = lines(n, [(np.array([x, x + 1.0]), np.array([y, y + 0.5]), 0.05 * px, 1.0) for x, y in e])
    cloud = field(n, power(2.6, 1, 7), s + 1); blot = field(n, power(2.2, 3, 26), s + 2); soft = field(n, power(2.4, 4, 40), s + 3)
    H = cloud * 0.25 + soft * 0.30 + blur(a, 2.0) * 0.28 + blur(v, 2.4) * 0.34
    C = tint(n, cloud * 0.020 + blot * 0.014, warm=blot * 0.02, red=cloud * 0.025 + blot * 0.030 + blur(a, 14) * 0.25)
    C = C * (1 - (np.clip(np.maximum(a, d * 0.8), 0, 1) * 0.80)[..., None] * np.array([0.26, 0.74, 0.70])) * (1 - (np.clip(v, 0, 1) * 0.72)[..., None] * np.array([0.56, 0.64, 0.42]))
    return C, H, np.zeros((n, n)), 1.1

def vessel(n=N, s=111):
    """outer coat of an artery or vein as it lies in the body: a smooth wall under loose, pale connective tissue that runs
    along it in wisps, a few vasa vasorum and an uneven colour (a plain even tube reads as plastic)"""
    bend = field(n, power(2.6, 1, 4), s + 6)
    fine = warp(fibres(n, s, 16, 120, 2.0, 0.7), bend * 6, 0)
    coarse = warp(fibres(n, s + 1, 3, 26, 1.4, 0.9), bend * 9, 0)        # broad strands of the sheath
    cloud = field(n, power(2.5, 1, 8), s + 2)
    patch = field(n, power(2.2, 1, 5), s + 3)
    sheath = smooth(0.25, 1.9, coarse * 0.7 + patch * 0.9 + fine * 0.25)  # where the pale sheath lies over the wall
    v = vessels(n, s + 4, trunks=7, r0=1.3, wander=0.3, branch=0.06, rmin=0.38, length=420, bias=np.pi / 2)
    vb = np.clip(blur(v, 0.6), 0, 1)
    H = fine * 0.05 + coarse * 0.12 + cloud * 0.45 + sheath * 0.25 + vb * 0.1
    lum = fine * 0.012 + cloud * 0.09 + patch * 0.05
    C = tint(n, lum, warm=cloud * 0.04, red=cloud * 0.02)
    C = C * (1 - vb[..., None] * np.array([0.16, 0.38, 0.38])[None, None, :])  # vasa vasorum drawn straight into the colour, dark red
    O = np.clip(blur(sheath * (0.3 + 0.7 * norm01(fine)), 0.8), 0, 1)
    return C, H, O, 1.5

def wall(n=1024, s=113):
    """outer coat of an artery or vein (3D models; "vessel" is the older picture, still used by the drawn close-ups): a felt of fine wavy strands
    that cross each other, and the vessels of the wall itself (vasa vasorum): small arteries along the vessel, each with its vein, whose
    branches leave at right angles, go around the vessel and end in a fine net. real3d.js adds the blood behind the coat and the fat on it"""
    r = rng(s); up = np.pi / 2
    felt = []
    for i in range(620):
        across = i % 5 == 0; th = (0.0 if across else up) + r.normal(0, 0.45 if across else 0.26) + (np.pi if r.random() < 0.5 else 0)
        x, y, _ = walk(r, r.random() * n, r.random() * n, th, r.uniform(90, 300) if across else r.uniform(200, 760), 0.055, 5.0, 0.06)
        felt.append((x, y, r.choice([0.35, 0.5, 0.5, 0.8, 1.2]), r.uniform(0.25, 1.0)))
    F = lines(n, sorted(felt, key=lambda q: q[3]))
    art, ven = [], []
    def twig(x, y, th, rad, length, deep):
        X, Y, T = walk(r, x, y, th, length, 0.10 if deep else 0.05, 4.0, 0.02); k = np.linspace(0, 1, len(X)); R = rad * (1 - 0.72 * k) * (1 if deep else smooth(0, 0.16, k)) + 0.12
        art.append((X, Y, R, 0.95 - 0.13 * deep)); q = rad * 2.2 + 1.2
        if deep < 2: j = int(len(X) * r.uniform(0.0, 0.25)); e = int(len(X) * r.uniform(0.7, 1.0)); ven.append((X[j:e] - np.sin(T[j:e]) * q, Y[j:e] + np.cos(T[j:e]) * q, R[j:e] * 1.3 * np.sqrt(np.clip(np.minimum(np.arange(e - j), np.arange(e - j)[::-1]) / 14, 0.05, 1)), 0.8 - 0.1 * deep))
        if deep >= 3: return
        gap = [95, 62, 40][deep]; at = r.uniform(0.3, 1) * gap; side = 1 if r.random() < 0.5 else -1
        while at < length * 0.96:
            i = min(len(X) - 1, int(at / 4.0)); side = -side if r.random() < 0.8 else side
            twig(X[i], Y[i], T[i] + side * (up + r.normal(-0.15, 0.22) if deep == 0 else r.uniform(0.5, 1.1)), R[i] * r.uniform(0.5, 0.68), length * [0.24, 0.42, 0.45][deep] * r.uniform(0.6, 1.3), deep + 1); at += gap * r.uniform(0.6, 1.5)
    for i in range(4): twig((i + r.uniform(0.25, 0.75)) * n / 4, r.random() * n, up + r.normal(0, 0.05) + (np.pi if i % 2 else 0), r.uniform(1.7, 2.5), r.uniform(640, 900), 0)
    A = lines(n, sorted(art, key=lambda q: q[3])); V = lines(n, sorted(ven, key=lambda q: q[3])) * (1 - np.clip(A * 1.5, 0, 1))
    cloud = field(n, power(2.4, 1, 9), s + 2); patch = field(n, power(2.2, 1, 7), s + 3); wave = warp(fibres(n, s + 5, 3, 24, 2.4, 1.0), field(n, power(2.6, 1, 4), s + 6) * 22, 0)
    ring = np.sin(2 * np.pi * (np.mgrid[0:n, 0:n][0] / n * 58 + field(n, power(2.4, 1, 6), s + 7) * 1.3)) * smooth(-0.6, 1.2, patch)      # the circular muscle shows here and there
    film = smooth(0.35, 2.0, patch + 0.35 * wave)
    H = cloud * 0.46 + wave * 0.20 + blur(F, 1.6) * 0.30 + blur(A, 2.2) * 0.30 + blur(V, 2.4) * 0.24 + ring * 0.02
    C = tint(n, cloud * 0.022 + wave * 0.012 + ring * 0.006 + (blur(F, 0.8) - F.mean()) * 0.10, warm=cloud * 0.012, red=blur(A, 5) * 0.45)
    C = C * (1 - A[..., None] * np.array([0.14, 0.56, 0.58])[None, None, :]) * (1 - V[..., None] * np.array([0.30, 0.38, 0.20])[None, None, :])
    O = np.clip(film * (0.22 + 0.5 * blur(F, 0.7)) + 0.10 * blur(F, 0.7), 0, 1) * (1 - 0.7 * np.clip(A + V, 0, 1))
    return C, H, O, 1.3

def nerve(n=N, s=121):
    """nerve trunk: bundles (fascicles) side by side under a thin wet sheath, faint cross bands, a few hair-thin vessels"""
    bend = field(n, power(2.6, 1, 4), s + 6)
    dx = bend * 9.0
    d1, w1, i1 = strands(n, 7, s + 11, dx, 0.8)                            # fascicles run the whole length
    d2, w2, i2 = strands(n, 9, s + 12, dx * 1.2 + field(n, power(2.4, 1, 3), s + 8) * 8.0)
    m = smooth(-0.35, 0.35, field(n, power(2.6, 1, 3), s + 9))             # here and there they swap places, as in a real plexus of bundles
    belly = mix(np.sqrt(np.clip(1 - (1 - 2 * d1 / w1) ** 2, 0, 1)), np.sqrt(np.clip(1 - (1 - 2 * d2 / w2) ** 2, 0, 1)), m)
    groove = mix(smooth(5.0, 0.5, d1), smooth(5.0, 0.5, d2), m); idm = mix(i1, i2, m)
    fine = warp(fibres(n, s + 1, 30, 170, 1.8, 0.5), dx, 0)
    y = np.mgrid[0:n, 0:n][0] / n
    ph = field(n, power(2.4, 1, 5), s + 2) * 1.1
    font = np.sin(2 * np.pi * (y * 30 + ph + idm * 3.0))                   # bands of Fontana
    cloud = field(n, power(2.4, 1, 8), s + 3)
    H = belly * 0.75 + fine * 0.07 + font * 0.02 - groove * 0.25 + cloud * 0.12
    lum = (belly - 0.8) * 0.17 + fine * 0.025 + font * 0.014 * belly - groove * 0.17 + (idm - 0.5) * 0.07 + cloud * 0.03
    C = tint(n, lum, warm=cloud * 0.03 + groove * 0.05, red=groove * 0.03)
    v = blur(vessels(n, s + 4, trunks=5, r0=1.2, wander=0.16, branch=0.04, rmin=0.36, length=460, bias=np.pi / 2), 0.55)
    C = C * (1 - np.clip(v, 0, 1)[..., None] * np.array([0.22, 0.55, 0.45])[None, None, :])
    sheath = smooth(0.3, 2.2, warp(fibres(n, s + 5, 3, 24, 1.6, 0.9), dx, 0) * 0.7 + field(n, power(2.2, 1, 5), s + 7) * 0.8)
    O = np.clip(sheath * 0.6 + groove * 0.12, 0, 1)                        # second color: the pale, thin epineurium
    return C, H, O, 1.9

def skin(n=N, s=131):
    """5 cm of skin: fine lines that cut it into small fields, pores, slightly redder patches. Nothing in it may be as wide as
    the picture itself, or the picture shows as a grid on the chest"""
    f1, f2, idm = cells(n, 62, s, 0.85)
    line = smooth(0.0, 0.13, f2 - f1)
    f1b, f2b, _ = cells(n, 18, s + 1, 0.9)
    line2 = smooth(0.0, 0.07, f2b - f1b)
    pore = smooth(0.12, 0.03, cells(n, 98, s + 2, 1.0)[0])
    cloud = field(n, band(18, 9), s + 3)
    fine = field(n, band(120, 60), s + 4)
    H = (line - 1) * 0.6 + (line2 - 1) * 0.5 - pore * 0.5 + cloud * 0.12 + fine * 0.05
    blot = field(n, band(16, 9), s + 5)
    lum = (line - 1) * 0.06 + (line2 - 1) * 0.05 - pore * 0.07 + cloud * 0.012 + fine * 0.008
    C = tint(n, lum, warm=blot * 0.012, red=blot * 0.022 + cloud * 0.010)
    O = smooth(0.8, 2.2, blot) * 0.35                                     # redder, better perfused patches
    return C, H, O, 2.2

def lung(n=1024, s=141):
    """pleural surface: smooth and wet over an uneven pink, the outlines of the lobules in thin broken lines, a little carbon in them"""
    bx = field(n, power(2.4, 1, 14), s + 5) * n * 0.012; by = field(n, power(2.4, 1, 14), s + 6) * n * 0.012
    f1, f2, idm = cells(n, 5, s, 0.98, dx=bx, dy=by)                      # secondary lobules, a centimeter or two wide
    edge = f2 - f1
    g1, g2, idg = cells(n, 15, s + 7, 0.95, dx=bx * 0.7, dy=by * 0.7)      # acini, a few millimeters, hardly visible
    fine = g2 - g1
    open_ = smooth(-0.9, 0.7, field(n, power(2.0, 2, 16), s + 8))          # the lines come and go
    sept = smooth(0.035, 0.0, edge) * (0.08 + 0.92 * open_)
    thin = smooth(0.09, 0.0, fine) * smooth(0.1, 1.3, field(n, power(2.0, 2, 14), s + 9))
    cloud = field(n, power(2.3, 1, 9), s + 2); blot = field(n, power(2.0, 3, 30), s + 10)
    grain = field(n, band(150, 80), s + 1)                                 # the alveoli under the pleura: a very fine stipple
    soot = smooth(0.6, 2.1, field(n, power(1.5, 6, 40), s + 3)) * smooth(0.10, 0.0, edge)
    H = smooth(0.0, 0.22, edge) * 0.10 + smooth(0.0, 0.3, fine) * 0.05 + cloud * 0.22 + blot * 0.05 + grain * 0.02
    lum = (idm - 0.5) * 0.10 + (idg - 0.5) * 0.03 + cloud * 0.05 + blot * 0.035 + grain * 0.012
    C = tint(n, lum, warm=(idm - 0.5) * 0.04 + blot * 0.02, red=cloud * 0.07 + (idm - 0.5) * 0.12 + blot * 0.05)
    O = np.clip(blur(sept, 1.0) * 0.42 + blur(thin, 0.8) * 0.13 + blur(soot, 1.2) * 0.6, 0, 1)
    return C, H, O, 1.1

def membrane(n=N, s=151):
    """thin glistening sheet: peritoneum, pleura, dura, pericardium, fascia"""
    bend = field(n, power(2.6, 1, 4), s + 6)
    a = warp(fibres(n, s, 10, 90, 2.2, 0.8), bend * 10, 0)
    b = np.rot90(warp(fibres(n, s + 1, 8, 70, 2.4, 0.9), bend * 8, 0))
    cloud = field(n, power(2.6, 1, 7), s + 2)
    H = a * 0.2 + b * 0.14 + cloud * 0.5
    lum = a * 0.016 + b * 0.012 + cloud * 0.04
    C = tint(n, lum, warm=cloud * 0.03, red=0)
    v = vessels(n, s + 3, trunks=8, r0=1.5, wander=0.26, branch=0.06, rmin=0.38, length=560)
    O = np.clip(blur(v, 0.6) * 0.8, 0, 1)
    return C, H, O, 1.3

def heart(n=1024, s=161):
    """epicardial surface: red-brown muscle seen through a thin wet coat, its fibers only a hint, fine vessels with a trace of fat"""
    swirl = field(n, power(2.6, 1, 4), s + 1)
    fib = warp(fibres(n, s, 14, 260, 2.2, 0.75), swirl * 34, swirl * 8)
    cloud = field(n, power(2.4, 1, 9), s + 3); blot = field(n, power(1.9, 4, 40), s + 5)
    art = np.zeros((n, n)); r = rng(s + 4); px = n / 6.0 / 10
    for i in range(7): grow(art, r.random() * n, r.random() * n, np.pi / 2 + (r.random() - 0.5) * 1.6, (0.22 + 0.16 * r.random()) * px, 0.1 * px, (2.5 + 2 * r.random()) * 10 * px, rng(s * 100 + i), px)
    a = blur(art, 0.9); by = blur(art, 13) * smooth(-0.6, 0.9, field(n, power(1.8, 6, 50), s + 6))
    H = fib * 0.030 + cloud * 0.40 + blot * 0.07 + blur(art, 2.4) * 0.4 + by * 0.4
    C = tint(n, fib * 0.013 + cloud * 0.05 + blot * 0.028, warm=cloud * 0.03, red=fib * 0.008 + cloud * 0.03)
    C[..., 0] *= 1 + 0.30 * a; C[..., 2] *= 1 - 0.35 * a                   # (its green is also used enlarged for the large clouds and stays free of vessels)
    O = np.clip(by * 1.5 * (1 - a), 0, 0.6)                                # second color: fat along the vessels
    return C, H, O, 1.5

def clot(n=N, s=171):
    cloud = field(n, power(2.4, 1, 8), s)
    lumpy = field(n, band(7, 4), s + 1)
    fine = field(n, band(60, 40), s + 2)
    bend = field(n, power(2.5, 1, 4), s + 3)
    strands = warp(fibres(n, s + 4, 4, 40, 2.6, 1.0), bend * 22, bend * 6)
    H = cloud * 0.6 + lumpy * 0.3 + fine * 0.03
    lum = cloud * 0.1 + lumpy * 0.05 + fine * 0.01
    C = tint(n, lum, warm=-cloud * 0.03, red=lumpy * 0.03)
    O = smooth(1.5, 3.0, strands) * 0.4                                        # paler fibrin strands
    return C, H, O, 1.7

KINDS = dict(muscle=muscle, tendon=tendon, bone=bone, cartilage=cartilage, fat=fat, organ=organ, gland=gland, gut=gut, mucosa=mucosa,
             brain=brain, pia=pia, vessel=vessel, wall=wall, nerve=nerve, skin=skin, lung=lung, membrane=membrane, heart=heart, clot=clot)

if __name__ == '__main__':
    want = sys.argv[1:] or list(KINDS)
    for k in want:
        C, H, O, slope = KINDS[k]()
        H = H / (np.percentile(np.abs(H), 99.5) + 1e-9)
        c, r = save(k, C, H, O, slope * 3.0 * H.shape[0] / 512.0)
        mult = (C).mean(axis=(0, 1))
        print('%-10s mean multiplier %.3f %.3f %.3f  overlay %.3f  files %d + %d bytes' % (k, mult[0], mult[1], mult[2], np.clip(O, 0, 1).mean(),
              os.path.getsize(os.path.join(OUT, k + '_c.webp')), os.path.getsize(os.path.join(OUT, k + '_r.webp'))))
