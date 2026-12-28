"""Tissue surface pictures for the shared 3D look (real3d.js). Run: python3 tools/tex/gen.py [kind ...]
Writes two seamless pictures per tissue into /tex:
  <kind>_c.webp  colour variation. The simulator's own colour of a part is multiplied by (picture * 2), so mid grey changes nothing.
  <kind>_n.webp  red, green: surface slope (a normal map); blue: where the tissue's second colour shows (fascia, fat, small vessels).
Fibres, when a tissue has them, run up the picture (the v axis); real3d.js turns that axis along each muscle.
Everything is made from filtered noise, cell patterns and grown vessel trees in tools/tex/lib.py; no photographs are used."""
import sys, os
import numpy as np
from PIL import Image
from lib import *

N = 512
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tex')

def save(kind, C, H, O, slope, qc=86, qn=92):
    os.makedirs(OUT, exist_ok=True)
    C = np.clip(C / 2.0, 0, 1)
    nx, ny = normal_from_height(H, slope)
    R = np.stack([nx, ny, np.clip(O, 0, 1)], -1)
    Image.fromarray((C * 255 + 0.5).astype(np.uint8)).save(os.path.join(OUT, kind + '_c.webp'), quality=qc, method=6)
    Image.fromarray((R * 255 + 0.5).astype(np.uint8)).save(os.path.join(OUT, kind + '_n.webp'), quality=qn, method=6)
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
    f1, f2, idm = cells(n, 13, s, 0.95)
    edge = f2 - f1
    dome = smooth(0.0, 0.55, edge)
    f1b, f2b, idb = cells(n, 34, s + 1, 0.95)                       # small lobules inside the big ones
    dome2 = smooth(0.0, 0.45, f2b - f1b)
    fine = field(n, band(90, 50), s + 2)
    H = dome * 1.0 + dome2 * 0.4 + fine * 0.04
    cloud = field(n, power(2.3, 1, 8), s + 3)
    lum = (dome - 0.75) * 0.16 + (dome2 - 0.75) * 0.07 + (idm - 0.5) * 0.12 + cloud * 0.04
    C = tint(n, lum, warm=(idm - 0.5) * 0.16 + (idb - 0.5) * 0.05, red=(1 - dome) * 0.07 + cloud * 0.02)
    v = vessels(n, s + 4, trunks=6, r0=1.7, wander=0.3, branch=0.05, rmin=0.4, length=500)
    septa = smooth(0.14, 0.0, edge)
    O = np.clip(blur(v, 0.6) * 1.0 + septa * 0.35, 0, 1)             # thin red vessels in the septa
    return C, H, O, 4.2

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

def gland(n=N, s=71):
    """lobulated gland: pancreas, salivary glands, thyroid, thymus, breast"""
    f1, f2, idm = cells(n, 9, s, 0.95)
    edge = f2 - f1
    dome = smooth(0.0, 0.5, edge)
    f1b, f2b, idb = cells(n, 27, s + 1, 0.95)
    dome2 = smooth(0.0, 0.4, f2b - f1b)
    grain = field(n, band(100, 50), s + 2)
    H = dome * 1.0 + dome2 * 0.55 + grain * 0.07
    cloud = field(n, power(2.3, 1, 8), s + 3)
    lum = (dome - 0.75) * 0.2 + (dome2 - 0.75) * 0.1 + (idm - 0.5) * 0.1 + (idb - 0.5) * 0.06 + grain * 0.014 + cloud * 0.03
    C = tint(n, lum, warm=(idm - 0.5) * 0.1 + cloud * 0.03, red=(idb - 0.5) * 0.06)
    cleft = smooth(0.16, 0.0, edge)
    v = vessels(n, s + 4, trunks=4, r0=1.4, wander=0.28, branch=0.05, rmin=0.4, length=380)
    O = np.clip(cleft * 0.9 + blur(v, 0.6) * 0.5, 0, 1)                # fat and vessels in the clefts
    return C, H, O, 4.0

def gut(n=N, s=81):
    """serosa of bowel, stomach, bladder, uterus: glistening, with fine vessels and faint muscle bands"""
    cloud = field(n, power(2.5, 1, 8), s)
    bend = field(n, power(2.6, 1, 4), s + 6)
    bands = warp(fibres(n, s + 1, 5, 40, 1.6, 1.0), bend * 9, 0)
    v1 = vessels(n, s + 3, trunks=6, r0=2.5, wander=0.17, branch=0.06, rmin=0.4, length=900, twig=0.72, bias=np.pi / 2)
    v2 = vessels(n, s + 4, trunks=12, r0=1.2, wander=0.34, branch=0.07, rmin=0.36, length=340)
    v = np.maximum(blur(v1, 0.7), blur(v2, 0.5) * 0.75)
    H = cloud * 0.5 + bands * 0.1 + blur(v1, 1.4) * 0.5
    lum = cloud * 0.05 + bands * 0.014
    halo = blur(v1, 5) * 0.6                                             # a blush around the larger vessels
    C = tint(n, lum - halo * 0.04, warm=cloud * 0.03, red=halo * 0.12 + cloud * 0.02)
    O = np.clip(v, 0, 1)
    return C, H, O, 1.5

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
    f1, f2, idm = cells(n, 38, s, 0.85)
    line = smooth(0.0, 0.13, f2 - f1)                                    # the fine lines that cut skin into small fields
    f1b, f2b, _ = cells(n, 11, s + 1, 0.9)
    line2 = smooth(0.0, 0.07, f2b - f1b)
    pore = smooth(0.12, 0.03, cells(n, 60, s + 2, 1.0)[0])
    cloud = field(n, power(2.5, 1, 8), s + 3)
    fine = field(n, band(120, 60), s + 4)
    H = (line - 1) * 0.6 + (line2 - 1) * 0.5 - pore * 0.5 + cloud * 0.25 + fine * 0.05
    blot = field(n, band(6, 4), s + 5)
    lum = (line - 1) * 0.06 + (line2 - 1) * 0.05 - pore * 0.07 + cloud * 0.03 + fine * 0.008
    C = tint(n, lum, warm=blot * 0.03, red=blot * 0.045 + cloud * 0.02)
    O = smooth(0.8, 2.2, blot) * 0.6                                      # redder, better perfused patches
    return C, H, O, 2.2

def lung(n=N, s=141):
    f1, f2, idm = cells(n, 7, s, 0.95)
    edge = f2 - f1
    sept = smooth(0.09, 0.0, edge)                                        # lines around the secondary lobules
    f1b, f2b, idb = cells(n, 60, s + 1, 0.95)
    acini = smooth(0.0, 0.35, f2b - f1b)
    cloud = field(n, power(2.4, 1, 8), s + 2)
    soot = smooth(0.5, 1.8, field(n, band(14, 9), s + 3)) * sept           # carbon in the septa
    H = (smooth(0.0, 0.3, edge) - 0.85) * 0.5 + (acini - 0.8) * 0.18 + cloud * 0.3
    lum = (acini - 0.8) * 0.05 + (idm - 0.5) * 0.08 + cloud * 0.05 - sept * 0.1
    C = tint(n, lum, warm=(idm - 0.5) * 0.05, red=cloud * 0.04 + (idm - 0.5) * 0.04)
    O = np.clip(sept * 0.55 + soot * 0.8, 0, 1)
    return C, H, O, 2.2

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

def heart(n=N, s=161):
    """epicardial surface: muscle seen through a thin wet coat, small vessels, flecks of fat"""
    swirl = field(n, power(2.6, 1, 4), s + 1)
    fib = warp(fibres(n, s, 12, 110, 1.6, 0.6), swirl * 16, swirl * 4)
    cloud = field(n, power(2.4, 1, 9), s + 3)
    v = vessels(n, s + 4, trunks=8, r0=1.8, wander=0.22, branch=0.06, rmin=0.38, length=600)
    patch = smooth(0.9, 0.995, pct(field(n, power(2.4, 1, 9), s + 6)))         # where fat gathers: soft irregular patches
    lob = field(n, band(14, 40), s + 5)
    fatm = patch * (0.75 + 0.25 * smooth(-0.5, 0.8, lob))
    vb = blur(v, 0.6)
    H = fib * 0.3 * (1 - patch) + cloud * 0.35 + blur(v, 1.1) * 0.45 + fatm * 0.35 + lob * 0.12 * patch
    lum = fib * 0.04 + cloud * 0.05
    C = tint(n, lum, warm=cloud * 0.035, red=fib * 0.02 + blur(v, 4) * 0.08)
    C = C * (1 - vb[..., None] * np.array([0.25, 0.62, 0.62])[None, None, :])  # small vessels drawn straight into the colour, dark red
    O = np.clip(fatm * 0.8, 0, 1)                                              # second colour: fat
    return C, H, O, 2.0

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
             brain=brain, vessel=vessel, nerve=nerve, skin=skin, lung=lung, membrane=membrane, heart=heart, clot=clot)

if __name__ == '__main__':
    want = sys.argv[1:] or list(KINDS)
    for k in want:
        C, H, O, slope = KINDS[k]()
        H = H / (np.percentile(np.abs(H), 99.5) + 1e-9)
        c, r = save(k, C, H, O, slope * 3.0 * H.shape[0] / 512.0)
        mult = (C).mean(axis=(0, 1))
        print('%-10s mean multiplier %.3f %.3f %.3f  overlay %.3f  files %d + %d bytes' % (k, mult[0], mult[1], mult[2], np.clip(O, 0, 1).mean(),
              os.path.getsize(os.path.join(OUT, k + '_c.webp')), os.path.getsize(os.path.join(OUT, k + '_n.webp'))))
