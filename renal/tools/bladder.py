# Procedural close-up of the male bladder outlet, cut in the coronal plane through the trigone so the posterior wall's
# inner surface shows: detrusor with rugae, trigone, ureteric orifices with the oblique intramural ureters, bladder
# neck (internal sphincter), prostate (peripheral, central and transition zones), prostatic urethra with the
# verumontanum and ejaculatory ducts, external urethral sphincter and membranous urethra. cm, y up, z anterior.
import numpy as np
from scipy import ndimage as ndi
from vox import grid, poly_tube, mesh, tube_mesh, smooth_line
H = 0.045
LO, HI = (-5.2, -6.6, -3.6), (5.2, 4.8, 3.2)
def build():
    xs, X, Y, Z = grid(LO, HI, H)
    sub = lambda lo, hi: tuple(slice(max(0, int((lo[k] - LO[k]) / H)), int((hi[k] - LO[k]) / H) + 2) for k in range(3))
    # bladder: moderately full, flattened ellipsoid sitting on the prostate; wall 0.35 (rugae on the inner surface)
    c = np.array([0, 1.0, 0]); ax = np.array([3.9, 3.0, 2.9])
    e = ((X - c[0]) / ax[0]) ** 2 + ((Y - c[1]) / ax[1]) ** 2 + ((Z - c[2]) / ax[2]) ** 2
    funnel = poly_tube(X, Y, Z, [[0, -1.6, -0.1], [0, -2.2, -0.15]], 0.95, 0.4, sub)        # bladder neck
    outer = (e < 1) | funnel
    rug = np.sin(X * 4.1 + np.sin(Y * 3.3) * 1.4) * np.sin(Y * 3.7 + np.sin(Z * 2.9)) * 0.07
    inner = (((X - c[0]) / (ax[0] - 0.38 - rug)) ** 2 + ((Y - c[1]) / (ax[1] - 0.38 - rug)) ** 2 + ((Z - c[2]) / (ax[2] - 0.38 - rug)) ** 2) < 1
    ureth = poly_tube(X, Y, Z, [[0, -1.7, -0.1], [0, -2.6, -0.1], [0, -3.4, -0.05], [0, -4.3, 0.0], [0, -5.0, 0.1], [0, -5.8, 0.4], [0.0, -6.6, 1.2]], 0.24, 0.2, sub)
    inner |= poly_tube(X, Y, Z, [[0, -1.5, -0.1], [0, -2.0, -0.12]], 0.5, 0.26, sub)
    lumen = inner | ureth
    # ureters: enter posterolaterally and run obliquely through the wall (about 1.5 to 2 cm tunnel) to the orifices
    UO = {s: np.array([s * 1.25, -0.95, -2.42]) for s in (-1, 1)}
    urs = {}
    for s in (-1, 1):
        pts = [[s * 3.9, 4.8, -3.4], [s * 3.6, 2.6, -3.45], [s * 2.6, 0.2, -3.1], [s * 1.9, -0.55, -2.85], UO[s]]
        urs[s] = pts
        lumen |= poly_tube(X, Y, Z, pts[2:], 0.12, 0.08, sub)
    uw = np.zeros(X.shape, bool)
    for s in (-1, 1): uw |= poly_tube(X, Y, Z, urs[s], 0.3, 0.26, sub)
    wall = (outer | uw) & ~lumen
    # prostate (about 4 x 3 x 3 cm) around the proximal urethra; zones
    pc = np.array([0, -3.35, 0.0]); pa = np.array([2.1, 1.55, 1.55])
    pe = ((X - pc[0]) / pa[0]) ** 2 + ((Y - pc[1]) / pa[1]) ** 2 + ((Z - pc[2]) / pa[2]) ** 2
    pros = (pe < 1) & ~lumen
    tz = pros & (((X / 1.05) ** 2 + ((Y + 2.85) / 0.75) ** 2 + ((Z - 0.25) / 0.85) ** 2) < 1)        # transition zone (BPH)
    cz = pros & ~tz & (((X / 1.3) ** 2 + ((Y + 2.6) / 0.95) ** 2 + ((Z + 0.75) / 0.8) ** 2) < 1) & (Z < 0.1)   # central zone (posterior, around ejaculatory ducts)
    afs = pros & ~tz & ~cz & (Z > 0.75)                                                                    # anterior fibromuscular stroma
    pz = pros & ~tz & ~cz & ~afs                                                                           # peripheral zone (most cancers)
    wall &= ~pros
    sph = poly_tube(X, Y, Z, [[0, -4.75, 0.05], [0, -5.6, 0.35]], 0.62, 0.62, sub) & ~lumen & ~pros       # external urethral sphincter (rhabdosphincter)
    neck = poly_tube(X, Y, Z, [[0, -1.55, -0.1], [0, -2.15, -0.12]], 0.72, 0.5, sub) & ~lumen & ~pros   # internal sphincter (bladder neck)
    wall &= ~neck
    # seminal vesicles and ejaculatory ducts behind the bladder base
    sv = np.zeros(X.shape, bool)
    for s in (-1, 1): sv |= poly_tube(X, Y, Z, [[s * 3.2, -0.4, -3.2], [s * 2.3, -1.2, -2.95], [s * 1.2, -1.75, -2.6], [s * 0.35, -2.05, -1.65]], 0.55, 0.22, sub)
    sv &= ~wall & ~pros
    ejd = np.zeros(X.shape, bool)
    for s in (-1, 1): ejd |= poly_tube(X, Y, Z, [[s * 0.35, -2.05, -1.6], [s * 0.18, -2.8, -0.8], [s * 0.05, -3.3, -0.25]], 0.07, 0.06, sub)
    veru = poly_tube(X, Y, Z, [[0, -2.7, -0.36], [0, -3.4, -0.3]], 0.17, 0.12, sub)                       # verumontanum
    pz &= ~veru; cz &= ~ejd
    # trigone: smooth triangle between the two ureteric orifices and the internal urethral orifice on the posterior wall
    A, B, C = UO[-1], UO[1], np.array([0, -1.75, -0.6])
    cut = Z <= 0.08
    items = []
    def add(mask, id_, n, c_, tgt, sig=1.0, clip=cut):
        v, f = mesh(mask, xs, H, sig, clip, tgt)
        if v is not None: items.append(dict(id=id_, n=n, c=c_, v=v, f=f, kz='bladder'))
    add(wall, 'b_wall', 'Bladder wall (detrusor) and ureters', 'bwall', 16000)
    add(neck, 'b_neck', 'Bladder neck (internal urethral sphincter)', 'bneck', 2500)
    add(tz, 'b_tz', 'Prostate transition zone (BPH arises here)', 'ptz', 3500)
    add(cz, 'b_cz', 'Prostate central zone', 'pcz', 3000)
    add(pz, 'b_pz', 'Prostate peripheral zone (most cancers arise here)', 'ppz', 5000)
    add(afs, 'b_afs', 'Anterior fibromuscular stroma of the prostate', 'pafs', 2000)
    add(sph, 'b_sph', 'External urethral sphincter', 'bsph', 2000)
    add(sv, 'b_sv', 'Seminal vesicles', 'bsv', 3500, clip=None)
    add(veru, 'b_veru', 'Verumontanum (seminal colliculus)', 'bveru', 600, 0.6)
    add(ejd, 'b_ejd', 'Ejaculatory ducts', 'bejd', 900, 0.5, None)
    add(lumen & (Y > -1.7), 'b_urine', 'Urine in the bladder', 'burine', 5000, 1.2)
    # trigone patch: thin plate on the inner posterior wall
    n = np.cross(B - A, C - A); n /= np.linalg.norm(n)
    def tri(px, py, pz_):
        P = np.stack([px, py, pz_], -1)
        def side(a, b, cc): return np.sign(np.einsum('...k,k->...', np.cross(b - a, P - a), n))
        return (side(A, B, C) >= 0) & (side(B, C, A) >= 0) & (side(C, A, B) >= 0)
    trig = tri(X, Y, Z) & wall & ndi.binary_dilation(lumen, iterations=2) & (Z < -0.5)
    add(trig, 'b_trig', 'Trigone', 'btrig', 2500, 0.7)
    meta = dict(uo=[UO[-1].tolist(), UO[1].tolist()], ion=C.tolist(), ur={str(s): [np.asarray(q, float).round(3).tolist() for q in urs[s]] for s in urs})
    return items, meta
