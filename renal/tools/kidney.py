# Procedural close-up of a right kidney, cut in the coronal plane (cm, x lateral +, y up, z anterior +).
# Labels: cortex (with renal columns), outer and inner medulla (15 pyramids, 9 in the coronal plane, 3 in each of the
# anterior and posterior rows), papillae, minor and major calyces, pelvis, ureter, urine, renal sinus fat; plus the
# arterial and venous tree (renal -> segmental -> interlobar -> arcuate -> interlobular) as tubes.
# build(variant) returns items for pack.py; variant 'hydro' gives a hydronephrotic kidney (dilated, clubbed calyces,
# blunted papillae, thinned parenchyma).
import numpy as np
from scipy import ndimage as ndi
from vox import grid, poly_tube, mesh, tube_mesh, smooth_line
H = 0.05
LO, HI = (-4.6, -7.4, -2.5), (3.6, 6.2, 2.5)
AX = np.array([3.0, 5.6, 2.1])
C_SIN = np.array([-1.25, -0.1, 0.0])
def dirn(th, ph):
    t, p = np.radians(th), np.radians(ph); d = np.array([np.cos(t) * np.cos(p) * AX[0], np.sin(t) * np.cos(p) * AX[1], np.sin(p) * AX[2]]); return d / np.linalg.norm(d)
PYR = [(t, 0) for t in (-128, -96, -64, -32, 0, 32, 64, 96, 128)] + [(t, s) for s in (52, -52) for t in (-62, 0, 62)]
def build(variant='normal'):
    hyd = variant == 'hydro'
    xs, X, Y, Z = grid(LO, HI, H)
    sub = lambda lo, hi: tuple(slice(max(0, int((lo[k] - LO[k]) / H)), int((hi[k] - LO[k]) / H) + 2) for k in range(3))
    Xb = X + 0.03 * Y ** 2
    taper = 1 - 0.05 * np.clip(-Y / AX[1], 0, 1)                      # lower pole a little slimmer
    bean_raw = (Xb / (AX[0] * taper)) ** 2 + (Y / AX[1]) ** 2 + (Z / (AX[2] * taper)) ** 2 < 1
    notch = ((X + 3.75) / 1.55) ** 2 + ((Y + 0.2) / 2.0) ** 2 + (Z / 1.6) ** 2 < 1
    sr = np.array([1.5, 3.45, 1.12]) * (np.array([1.35, 1.12, 1.45]) if hyd else 1)
    sinus = ((X - C_SIN[0]) / sr[0]) ** 2 + ((Y - C_SIN[1]) / sr[1]) ** 2 + ((Z - C_SIN[2]) / sr[2]) ** 2 < 1
    sinus |= notch & bean_raw
    kid = bean_raw & ~notch
    depth = ndi.distance_transform_edt(kid) * H
    par = kid & ~sinus
    CB = 0.62 if hyd else 0.78                                        # cortex thickness
    # pyramids: apex just inside the sinus boundary along each direction
    pyr = []
    for th, ph in PYR:
        d = dirn(th, ph); p = C_SIN.copy()
        for s in np.arange(0, 6, 0.02):
            q = C_SIN + d * s
            if ((q - C_SIN) / sr ** 1 @ ((q - C_SIN) / sr)) >= 1: p = q; break
        apex = p - d * (0.05 if hyd else 0.28)
        pyr.append(dict(th=th, ph=ph, d=d, apex=apex))
    lab = np.zeros(X.shape, np.uint8)        # 1 cortex 2 outer medulla 3 inner medulla
    lab[par] = 1
    tanA = np.tan(np.radians(15.5)); pid = np.full(X.shape, 255, np.uint8)
    for i, P in enumerate(pyr):
        d, A = P['d'], P['apex']
        lo = np.minimum(A, A + d * 5) - 3; hi = np.maximum(A, A + d * 5) + 3; sl = sub(lo, hi)
        x, y, z = X[sl] - A[0], Y[sl] - A[1], Z[sl] - A[2]
        t = x * d[0] + y * d[1] + z * d[2]; r = np.sqrt(np.maximum(0, x * x + y * y + z * z - t * t))
        r0 = 0.3 if hyd else 0.2
        cone = ((r < r0 + t * tanA) & (t > 0)) | ((x * x + y * y + z * z) < r0 * r0)
        if hyd: cone &= t > 0.0
        m = cone & (kid[sl] | sinus[sl]) & (depth[sl] >= CB)
        L = lab[sl]; L[m & (t < (0.7 if hyd else 1.05))] = 3; L[m & (t >= (0.7 if hyd else 1.05))] = 2; lab[sl] = L
        pp = pid[sl]; pp[m] = i; pid[sl] = pp
    # collecting system
    U = np.array([-1.6, 2.35, 0.0]); Lw = np.array([-1.6, -2.45, 0.0]); PV = np.array([-2.55, -0.35, -0.3])
    ks = 1.6 if hyd else 1.0
    lumen = np.zeros(X.shape, bool)
    for P in pyr:
        d, A = P['d'], P['apex']; cc = A - d * (0.0 if hyd else 0.08); rad = 0.43 * (1.75 if hyd else 1)
        sl = sub(cc - 1.2, cc + 1.2); lumen[sl] |= ((X[sl] - cc[0]) ** 2 + (Y[sl] - cc[1]) ** 2 + (Z[sl] - cc[2]) ** 2) < rad ** 2
        tgt = U if A[1] > 0.4 else Lw if A[1] < -0.4 else PV + np.array([0.6, 0, 0])
        P['major'] = 'upper' if A[1] > 0.4 else 'lower' if A[1] < -0.4 else 'pelvis'
        a2 = A - d * (0.42 * (1.6 if hyd else 1)); lumen |= poly_tube(X, Y, Z, [a2, (a2 + tgt) / 2 - d * 0.05, tgt], 0.16 * ks, 0.22 * ks, sub)
    lumen |= poly_tube(X, Y, Z, [U, U * 0.5 + PV * 0.5 + [0.15, 0, 0], PV], 0.3 * ks, 0.42 * ks, sub)
    lumen |= poly_tube(X, Y, Z, [Lw, Lw * 0.5 + PV * 0.5 + [0.15, 0, 0], PV], 0.3 * ks, 0.42 * ks, sub)
    pr = np.array([0.95, 1.15, 0.62]) * (np.array([1.55, 1.45, 1.6]) if hyd else 1)
    lumen |= ((X - PV[0]) / pr[0]) ** 2 + ((Y - PV[1]) / pr[1]) ** 2 + ((Z - PV[2]) / pr[2]) ** 2 < 1
    ur = [PV + [-0.5, -0.6, 0], [-3.45, -1.75, -0.3], [-3.85, -3.6, -0.32], [-3.95, -5.4, -0.3], [-3.8, -7.4, -0.28]]
    lumen |= poly_tube(X, Y, Z, ur, 0.34 * (1.4 if hyd else 1), 0.17 * (1.6 if hyd else 1), sub)
    lumen &= ~(lab >= 2)
    wall = ndi.binary_dilation(lumen, iterations=2) & ~lumen & ~(lab >= 2)
    if hyd:   # dilated collecting system compresses the parenchyma
        lab[(lab > 0) & ndi.binary_dilation(lumen, iterations=3)] = 0
    lab[lumen | wall] = 0
    fat = sinus & bean_raw & ~lumen & ~wall & (lab == 0) & ~par
    # surfaces: posterior half (z <= 0) with a sharp coronal cut; whole outer capsule
    cut = Z <= 0.0
    items = []; tag = '' if not hyd else 'h'
    def add(mask, id_, n, c, tgt, sig=1.0, clip=cut, extra=None):
        v, f = mesh(mask, xs, H, sig, clip, tgt)
        if v is None: return
        it = dict(id=id_ + tag, n=n, c=c, v=v, f=f, kz=variant)
        if extra: it.update(extra(v))
        items.append(it)
    # per-vertex pyramid index for the medulla striation shader
    pyr_ax = np.array([P['d'] for P in pyr]); pyr_ap = np.array([P['apex'] for P in pyr])
    def pyr_attr(v):
        best = np.full(len(v), 1e9); idx = np.zeros(len(v), np.uint8)
        for i, (A, d) in enumerate(zip(pyr_ap, pyr_ax)):
            w = v - A; t = w @ d; r = np.sqrt(np.maximum(0, (w * w).sum(1) - t * t)) - t * 0.25
            b = r < best; best[b] = r[b]; idx[b] = i
        return dict(a=idx[:, None])
    add(lab == 1, 'k_cortex', 'Renal cortex', 'kcortex', 14000, extra=lambda v: dict(a=np.zeros((len(v), 1), np.uint8)))
    add(lab == 2, 'k_om', 'Outer medulla (renal pyramids)', 'kmed', 12000, extra=pyr_attr)
    add(lab == 3, 'k_im', 'Inner medulla and renal papillae', 'kpap', 7000, extra=pyr_attr)
    add(wall, 'k_cal', 'Calyces, renal pelvis and ureter (wall)', 'kcal', 10000, sig=0.8)
    add(lumen, 'k_urine', 'Urine in the collecting system', 'kurine', 6000, sig=0.9)
    add(fat, 'k_fat', 'Renal sinus fat', 'kfat', 6000, sig=1.2)
    # whole kidney (capsule) for the intact view
    v, f = mesh(kid | (bean_raw & ndi.binary_dilation(kid, iterations=1)), xs, H, 1.4, None, 9000)
    items.append(dict(id='k_caps' + tag, n='Renal capsule (whole kidney)', c='kcaps', v=v, f=f, kz=variant))
    v, f = mesh(poly_tube(X, Y, Z, ur, 0.34 * (1.4 if hyd else 1) + 0.1, 0.27 * (1.6 if hyd else 1), sub) & ~kid, xs, H, 0.8, None, 1500)
    if v is not None: items.append(dict(id='k_ureo' + tag, n='Ureter (outside the kidney)', c='kcalw', v=v, f=f, kz=variant))
    pel = (((X - PV[0]) / (pr[0] + 0.1)) ** 2 + ((Y - PV[1]) / (pr[1] + 0.1)) ** 2 + ((Z - PV[2]) / (pr[2] + 0.1)) ** 2 < 1) & ~kid
    v, f = mesh(pel, xs, H, 0.9, None, 1500)
    if v is not None: items.append(dict(id='k_pelo' + tag, n='Renal pelvis (extrarenal part)', c='kcalw', v=v, f=f, kz=variant))
    meta = dict(pyr=[dict(th=P['th'], ph=P['ph'], d=np.round(P['d'], 4).tolist(), apex=np.round(P['apex'], 3).tolist(), major=P['major']) for P in pyr])
    if not hyd:
        meta['ves'] = vessels(pyr, depth, xs)
        for k, e in enumerate(meta['ves']):
            v, f = tube_mesh(np.array(e['p']), np.array(e['r']), seg=10 if e['r'][0] > 0.06 else 6)
            items.append(dict(id='kv%d' % k, n=e['n'], c='kart' if e['a'] else 'kvein', v=v, f=f, kz='normal', grp=e['g']))
    return items, meta
def depth_at(depth, xs, p):
    idx = [(p[k] - xs[k][0]) / H for k in range(3)]
    return float(ndi.map_coordinates(depth, [[idx[0]], [idx[1]], [idx[2]]], order=1)[0])
def ray_to_depth(depth, xs, o, d, want):
    """walk out from o along d; return the last point whose depth >= want (inside parenchyma)"""
    last = o; seen = False
    for s in np.arange(0, 8, 0.03):
        q = o + d * s; dd = depth_at(depth, xs, q)
        if dd > want: last = q; seen = True
        elif seen: break
    return last
def vessels(pyr, depth, xs):
    out = []
    def V(pts, r0, r1, n, art=True, g='seg', npts=30):
        p = smooth_line(pts, npts); r = np.linspace(r0, r1, len(p))
        out.append(dict(n=n, a=art, g=g, p=np.round(p, 3).tolist(), r=np.round(r, 4).tolist()))
        return p
    # main renal artery and vein at the hilum (vein anterior, artery middle, pelvis posterior)
    V([[-5.8, 0.55, 0.32], [-4.4, 0.45, 0.33], [-3.3, 0.4, 0.3]], 0.27, 0.25, 'Renal artery', True, 'main')
    V([[-5.8, 0.2, 0.95], [-4.4, 0.15, 0.9], [-3.3, 0.1, 0.75]], 0.36, 0.33, 'Renal vein', False, 'main')
    V([[-3.3, 0.4, 0.3], [-2.6, 0.5, 0.55], [-2.0, 0.6, 0.6]], 0.2, 0.17, 'Anterior division of the renal artery', True, 'seg')
    V([[-3.3, 0.4, 0.3], [-2.9, 0.4, -0.7], [-2.2, 0.3, -0.95]], 0.16, 0.13, 'Posterior division (posterior segmental artery)', True, 'seg')
    coronal = [P for P in pyr if P['ph'] == 0]
    segs = {'upper': ('Apical and anterior superior segmental arteries', [-2.0, 0.6, 0.6], [-1.5, 1.6, 0.25]),
            'mid': ('Anterior inferior segmental artery', [-2.0, 0.6, 0.6], [-1.0, -0.2, 0.2]),
            'lower': ('Inferior segmental artery', [-2.0, 0.6, 0.6], [-1.5, -1.9, 0.25])}
    for k, (n, a, b) in segs.items(): V([a, (np.array(a) + b) / 2 + [0.3, 0, 0.1], b], 0.13, 0.1, n, True, 'seg')
    for k, (n, a, b) in segs.items():
        V([np.array(a) + [-0.15, -0.35, 0.25], (np.array(a) + b) / 2 + [0.25, -0.35, 0.35], np.array(b) + [0, -0.3, 0.2]], 0.15, 0.11, n.replace('arter', 'vein').replace('ies', 's').replace('segmental veins', 'segmental (lobar) veins'), False, 'seg')
    for i in range(len(coronal) - 1):
        a, b = coronal[i], coronal[i + 1]; dm = a['d'] + b['d']; dm /= np.linalg.norm(dm)
        st = (a['apex'] + b['apex']) / 2 + dm * 0.1
        base = ray_to_depth(depth, xs, st, dm, 0.95)
        src = segs['upper'][2] if st[1] > 0.8 else segs['lower'][2] if st[1] < -0.8 else segs['mid'][2]
        V([src, st + [0, 0, 0.04], (st + base) / 2 + [0, 0, 0.04], base + [0, 0, 0.04]], 0.085, 0.07, 'Interlobar artery', True, 'il')
        V([np.array(src) + [0, -0.12, 0.2], st + [0, 0, 0.05] + np.cross(dm, [0, 0, 1]) * 0.16, (st + base) / 2 + np.cross(dm, [0, 0, 1]) * 0.16, base + np.cross(dm, [0, 0, 1]) * 0.16 - dm * 0.12], 0.095, 0.08, 'Interlobar vein', False, 'il')
    # arcuate arteries over each coronal pyramid base, interlobular (cortical radial) arteries out to the capsule
    for P in coronal:
        arc = []
        for f in np.linspace(-1, 1, 9):
            dd = dirn(P['th'] + f * 16, 0); arc.append(ray_to_depth(depth, xs, C_SIN, dd, 0.82))
        V(arc, 0.05, 0.045, 'Arcuate artery', True, 'arc', 24)
        V([np.array(q) - (np.array(q) - C_SIN) / np.linalg.norm(np.array(q) - C_SIN) * 0.13 + [0, 0, 0.02] for q in arc], 0.055, 0.05, 'Arcuate vein', False, 'arc', 24)
        for f in (-0.75, -0.25, 0.25, 0.75):
            dd = dirn(P['th'] + f * 16, 0); a = ray_to_depth(depth, xs, C_SIN, dd, 0.82); b = ray_to_depth(depth, xs, C_SIN, dd, 0.12)
            V([a, (a + b) / 2 + np.cross(dd, [0, 0, 1]) * 0.04, b], 0.03, 0.018, 'Interlobular (cortical radial) artery', True, 'ilob', 10)
            pp = np.cross(dd, [0, 0, 1]) * 0.11; V([a + pp - dd * 0.13, (a + b) / 2 + pp, b + pp], 0.032, 0.02, 'Interlobular (cortical radial) vein', False, 'ilob', 10)
    return out
