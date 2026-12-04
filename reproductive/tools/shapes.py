# Procedural organs the BodyParts3D male dataset does not have: the whole female tract, vulva and breasts, the male
# scrotum, tunica vaginalis and spermatic cord, perineal muscles, a fetus for the pregnancy views, plus the centre lines
# of the small named vessels, nerves, ligaments and lymph nodes (built as tubes in the browser).
# Landmarks are placed against the BodyParts3D pelvis (symphysis ~y 77.6-81.4, z 11-15; sacral promontory y 92.7, z 6.9;
# pelvic floor y 78-82) and checked by eye in the viewer. Sizes are textbook sizes scaled ~0.85 to this pelvis.
import numpy as np
from sdf import *

DZ = 0.5   # whole female tract nudged forward from the rectum
def F(x, y, z): return np.array([x, y, z + DZ], float)

# ---------------- female landmarks ----------------
EXT_OS = F(0, 79.7, 6.9)          # external cervical os
INT_OS = F(0, 82.0, 8.1)          # internal os
BODY_C = F(0, 84.0, 10.0)         # centre of the uterine body
BAX = nrm(BODY_C - INT_OS)        # body axis (anteverted, anteflexed)
_, BX, BN = frame(BAX)            # BN points posterior-superior
if BN[2] > 0: BN = -BN
FUNDUS = BODY_C + BAX * 2.5
def CORNU(s): return BODY_C + BAX * 1.55 + np.array([s * 2.05, 0, 0])
VAULT = F(0, 79.5, 6.55)          # vaginal vault centre (fornices)
INTROITUS = F(0, 73.2, 10.9)
MEATUS = F(0, 74.5, 12.4)
BLAD_NECK = F(0, 78.4, 10.0)
# vulva frame: u from the fourchette toward the clitoris, n outward (down and forward)
VU = nrm(np.array([0, 0.56, 0.83])); VN = np.array([0, -0.83, 0.56]); VC = np.array([0, 73.6, 11.4 + DZ])
def VP(u, x, n): return VC + VU * u + np.array([x, 0, 0]) + VN * n

def tube_path(s):
    """Fallopian tube control points for side s (+1 = left)."""
    c = CORNU(s)
    return [c, c + [s * 0.9, 0.35, -0.2], F(s * 3.8, 86.4, 9.9), F(s * 4.5, 87.2, 8.9), F(s * 4.95, 87.5, 7.9), F(s * 5.0, 87.1, 6.9), F(s * 4.9, 86.5, 6.3)]
OVARY = lambda s: F(s * 4.35, 85.4, 7.0)

def female():
    items = []
    # uterine body and fundus: hollow muscle with a slit-like triangular cavity
    def outer(P):
        b = ell(P, BODY_C, [2.25, 2.75, 1.55], axes=[BX, BAX, BN])
        isth = tube(P, [INT_OS, BODY_C - BAX * 0.6], [1.15, 1.6])
        return smin(b, isth, 0.6) + noise(P, 0.03, 3, 1)
    def cavity(P):
        cl, cr = CORNU(1) - BAX * 0.15 - [0.35, 0, 0], CORNU(-1) - BAX * 0.15 + [0.35, 0, 0]
        top = tube(P, [cr, BODY_C + BAX * 1.35, cl], 0.28, flat=(1, 0.45), side=BN)
        down = tube(P, [BODY_C + BAX * 1.2, BODY_C - BAX * 0.8, INT_OS + BAX * 0.2], [0.55, 0.32, 0.12], flat=(1.0, 0.4), side=BX)
        return smin(top, down, 0.5)
    def ut(P): return sub(np.maximum(outer(P), -( (P - INT_OS) @ BAX)), cavity(P))
    v, f = mesh(ut, BODY_C - 4, BODY_C + 4, 0.09, 9000)
    items.append(dict(id='uterus', n='Uterus (body and fundus)', c='uterus', sex='F', v=v, f=f))
    def endo(P): return cavity(P) - 0.22
    v, f = mesh(endo, BODY_C - 3.5, BODY_C + 3.5, 0.07, 3000, smooth=4)
    items.append(dict(id='endometrium', n='Endometrium', c='endo', sex='F', v=v, f=f))
    # cervix: from the internal os to the portio in the vaginal vault, with its canal
    def cx(P):
        body_ = tube(P, [INT_OS + BAX * 0.25, INT_OS, EXT_OS + (INT_OS - EXT_OS) * 0.25, EXT_OS], [1.2, 1.2, 1.22, 0.95])
        canal = tube(P, [INT_OS + BAX * 0.5, EXT_OS - nrm(INT_OS - EXT_OS) * 0.4], [0.17, 0.2])
        return sub(body_, canal) + noise(P, 0.015, 4, 2)
    v, f = mesh(cx, np.minimum(INT_OS, EXT_OS) - 2, np.maximum(INT_OS, EXT_OS) + 2, 0.08, 3500)
    items.append(dict(id='cervix', n='Cervix', c='cervix', sex='F', v=v, f=f))
    # vagina: flattened fibromuscular tube (H-shaped lumen) ending in a vault around the cervix
    vax = [INTROITUS, INTROITUS + (VAULT - INTROITUS) * 0.35, INTROITUS + (VAULT - INTROITUS) * 0.7, VAULT]
    def vag(P):
        o = tube(P, vax, [1.05, 1.25, 1.35, 1.35], flat=(1, 0.5))
        o = smin(o, ell(P, VAULT, [1.55, 1.45, 1.35]), 0.4)
        lum = tube(P, vax, [0.85, 1.0, 1.1, 1.1], flat=(1, 0.22))
        lum = smin(lum, ell(P, VAULT, [1.28, 1.15, 1.05]), 0.3)
        cxp = tube(P, [INT_OS, EXT_OS], 1.28)
        return np.maximum(sub(o, np.minimum(lum, cxp)), -((P - INTROITUS) @ nrm(VAULT - INTROITUS)))
    v, f = mesh(vag, np.minimum(INTROITUS, VAULT) - 2.2, np.maximum(INTROITUS, VAULT) + 2.2, 0.08, 6000)
    items.append(dict(id='vagina', n='Vagina', c='vagina', sex='F', v=v, f=f))
    # female urethra (about 4 cm) with its lumen
    def ure(P): return sub(tube(P, [BLAD_NECK, (BLAD_NECK + MEATUS) / 2 + [0, 0, 0.25], MEATUS], [0.42, 0.36, 0.3]), tube(P, [BLAD_NECK + [0, 0.3, 0], MEATUS - [0, 0.3, 0]], 0.09))
    v, f = mesh(ure, np.minimum(BLAD_NECK, MEATUS) - 1, np.maximum(BLAD_NECK, MEATUS) + 1, 0.06, 1500)
    items.append(dict(id='f_urethra', n='Urethra (female)', c='urethra', sex='F', v=v, f=f))
    for s, side in ((1, 'Left'), (-1, 'Right')):
        # fallopian tube: intramural, isthmus, ampulla, infundibulum and fimbriae
        cp = catmull(tube_path(s), 6); r = interp_r([0.16, 0.18, 0.22, 0.32, 0.4, 0.45, 0.6], len(cp))
        end = cp[-1]; d = nrm(cp[-1] - cp[-2])
        fim = []
        rng = np.random.RandomState(7 if s > 0 else 9)
        for k in range(9):
            ang = k / 9 * 6.283; dd = nrm(d + 0.85 * (np.cos(ang) * np.array([s * 0.4, 1, 0]) + np.sin(ang) * np.array([0, 0, 1])))
            L = 0.55 + rng.rand() * 0.35; fim.append((end, end + dd * L, 0.11))
        fim.append((end, OVARY(s) + [s * 0.4, 1.3, -0.2], 0.12))   # ovarian fimbria to the ovary
        def tb(P, cp=cp, r=r, fim=fim, end=end):
            o = tube(P, cp, r)
            o = smin(o, ell(P, end, [0.62, 0.62, 0.62]), 0.25)
            for a, b, rr in fim: o = smin(o, tube(P, [a, b], [rr, rr * 0.7]), 0.12)
            lum = tube(P, cp[3:], r[3:] * 0.45)
            return sub(o, np.minimum(lum, ell(P, end + d * 0.35, [0.4, 0.4, 0.4])))
        lo, hi = bbox_pts(cp, 1.6)
        v, f = mesh(tb, lo, hi, 0.06, 4000, smooth=5)
        items.append(dict(id='tube_' + side[0], n=f'{side} fallopian tube', c='tube', sex='F', v=v, f=f, side=side[0]))
        # ovary: almond, cortex bumpy with follicles
        o_c = OVARY(s); oax = nrm(np.array([s * 0.15, 1, -0.3]))
        def ov(P, o_c=o_c, oax=oax):
            _, x_, n_ = frame(oax)
            o = ell(P, o_c, [0.95, 1.45, 0.6], axes=[x_, oax, n_])
            rng = np.random.RandomState(5 + s)   # antral follicles bulging from the cortex
            for _ in range(9):
                d = rng.randn(3); d /= np.linalg.norm(d); q = o_c + x_ * d[0] * 0.8 + oax * d[1] * 1.25 + n_ * d[2] * 0.48
                o = smin(o, ell(P, q, [0.22, 0.22, 0.22]) , 0.12)
            return o + noise(P, 0.04, 5, 3 + s)
        v, f = mesh(ov, o_c - 2, o_c + 2, 0.06, 2500)
        items.append(dict(id='ovary_' + side[0], n=f'{side} ovary', c='ovary', sex='F', v=v, f=f, side=side[0]))
        # broad ligament: peritoneal sheet from the tube down to the pelvic floor, uterus to side wall
        top = [CORNU(s) + [s * 0.05, 0.15, 0]] + list(catmull(tube_path(s)[:5], 4)) + [F(s * 5.7, 87.5, 7.4)]
        bot = [F(s * 1.45, 81.0, 8.0), F(s * 3.2, 80.6, 8.2), F(s * 5.4, 81.0, 7.6)]
        v, f = sheet(top, bot, 26, 11, bulge=(0, 0, 0.35), thick=0.05)
        items.append(dict(id='broad_' + side[0], n=f'{side} broad ligament', c='broad', sex='F', v=v, f=f, side=side[0]))
        # vulva
        def lmaj(P, s=s):
            p = [VP(-3.7, s * 1.1, -0.6), VP(-2.2, s * 2.0, 0.0), VP(0.4, s * 2.25, 0.15), VP(3.0, s * 2.0, 0.1), VP(4.8, s * 1.2, -0.2)]
            return tube(P, catmull(p, 5), interp_r([0.6, 1.05, 1.2, 1.1, 0.8], 21), flat=(0.85, 1.0), side=(1, 0, 0)) + noise(P, 0.03, 2, 11)
        lo, hi = bbox_pts([VP(-5, s * 3, -1.5), VP(6.5, 0, 1.8)], 1.2)
        v, f = mesh(lmaj, lo, hi, 0.09, 2500)
        items.append(dict(id='lmaj_' + side[0], n=f'{side} labium majus', c='vulva', sex='F', v=v, f=f, side=side[0]))
        def lmin(P, s=s):
            p = [VP(-3.0, s * 0.35, 0.05), VP(-1.5, s * 1.0, 0.55), VP(0.6, s * 1.1, 0.75), VP(2.2, s * 0.75, 0.55), VP(3.0, s * 0.15, 0.25)]
            return tube(P, catmull(p, 5), interp_r([0.18, 0.5, 0.55, 0.45, 0.25], 21), flat=(0.22, 1.0), side=(1, 0, 0))
        lo, hi = bbox_pts([VP(-3.5, s * 2, -1), VP(3.5, 0, 1.6)], 0.8)
        v, f = mesh(lmin, lo, hi, 0.05, 1800, smooth=4)
        items.append(dict(id='lmin_' + side[0], n=f'{side} labium minus', c='vulva2', sex='F', v=v, f=f, side=side[0]))
        def bulb(P, s=s): return tube(P, [VP(1.8, s * 0.75, -0.6), VP(0.0, s * 1.15, -0.9), VP(-2.4, s * 1.25, -0.9)], [0.25, 0.5, 0.6])
        lo, hi = bbox_pts([VP(2, s * 0.6, -0.4), VP(-3, s * 1.4, -1.6)], 1)
        v, f = mesh(bulb, lo, hi, 0.06, 1200)
        items.append(dict(id='bulb_' + side[0], n=f'{side} bulb of vestibule', c='erectile', sex='F', v=v, f=f, side=side[0]))
        bp = VP(-2.95, s * 1.2, -0.95)
        def barth(P, bp=bp): return ell(P, bp, [0.42, 0.5, 0.36])
        v, f = mesh(barth, bp - 1, bp + 1, 0.05, 500)
        items.append(dict(id='barth_' + side[0], n=f'{side} Bartholin (greater vestibular) gland', c='gland', sex='F', v=v, f=f, side=side[0]))
    # hymenal remnants (carunculae) round the introitus, and the paraurethral (Skene) glands either side of the meatus
    hc = VP(-1.6, 0, -0.35)
    def hym(P):
        o = 1e9
        for k in range(7):
            a = -2.4 + k * 0.8; q = hc + np.array([np.sin(a) * 0.95, 0, 0]) + VU * np.cos(a) * 0.95
            o = np.minimum(o, ell(P, q, [0.16, 0.16, 0.12]))
        return o
    v, f = mesh(hym, hc - 1.4, hc + 1.4, 0.03, 800)
    items.append(dict(id='hymen', n='Hymenal remnants (carunculae)', c='vulva2', sex='F', v=v, f=f))
    for s, sd in ((1, 'L'), (-1, 'R')):
        q = MEATUS + np.array([s * 0.35, 0.15, -0.25])
        v, f = mesh(lambda P, q=q: ell(P, q, [0.13, 0.22, 0.13]), q - 0.6, q + 0.6, 0.025, 300)
        items.append(dict(id='skene_' + sd, n=('Left' if s > 0 else 'Right') + ' paraurethral (Skene) gland', c='gland', sex='F', v=v, f=f, side=sd))
    # nabothian cysts on the ectocervix round the external os (blocked cervical glands under metaplastic epithelium)
    def nab(P):
        o = 1e9
        for d, r in (([0.55, -0.1, 0.25], 0.14), ([-0.5, -0.05, 0.35], 0.11), ([0.2, -0.15, -0.45], 0.12), ([-0.35, -0.1, -0.4], 0.09)):
            o = np.minimum(o, ell(P, EXT_OS + np.array(d), [r, r, r]))
        return o
    v, f = mesh(nab, EXT_OS - 1.2, EXT_OS + 1.2, 0.02, 600)
    items.append(dict(id='nabothian', n='Nabothian cysts (ectocervix)', c='cyst', sex='F', v=v, f=f))
    # female urethral sphincter round the middle third of the urethra
    um = (BLAD_NECK + MEATUS) / 2; ud = nrm(MEATUS - BLAD_NECK)
    def eusf(P): return sub(tube(P, [um - ud * 0.8, um + ud * 0.8], [0.62, 0.62]), tube(P, [um - ud * 1.2, um + ud * 1.2], [0.36, 0.36]))
    v, f = mesh(eusf, um - 1.5, um + 1.5, 0.03, 1200)
    items.append(dict(id='eus_f', n='External urethral sphincter (rhabdosphincter)', c='muscle', sex='F', v=v, f=f))
    # internal anal sphincter: thickened circular smooth muscle of the anal canal, inside the external sphincter
    a0, a1 = np.array([0, 76.4, 4.6]), np.array([0, 78.7, 3.8])
    def ias(P): return sub(tube(P, [a0, a1], [0.78, 0.7]), tube(P, [a0 - (a1 - a0) * 0.3, a1 + (a1 - a0) * 0.3], [0.5, 0.45]))
    v, f = mesh(ias, a0 - 1.5, a1 + 1.5, 0.04, 1500)
    items.append(dict(id='ias', n='Internal anal sphincter', c='muscle', sex='B', v=v, f=f))
    # clitoris: glans, body (bending back toward the symphysis) and the two crura along the ischiopubic rami
    def cl(P):
        g = VP(2.55, 0, 0.15); bend = VP(3.3, 0, -1.0)
        o = smin(ell(P, g, [0.32, 0.36, 0.3]), tube(P, [g, bend, VP(2.9, 0, -1.8)], [0.3, 0.42, 0.45]), 0.2)
        for s in (1, -1):
            o = smin(o, tube(P, catmull([VP(2.9, 0, -1.8), VP(2.0, s * 0.9, -2.2), F(s * 2.6, 75.7, 9.3)], 5), [0.42, 0.42, 0.38, 0.3, 0.25, 0.2, 0.16, 0.12, 0.1, 0.1, 0.08]), 0.2)
        return o
    lo, hi = bbox_pts([VP(3.5, 3, 0.6), VP(1.5, -3, -2.6), F(2.8, 75.5, 9.2), F(-2.8, 75.5, 9.2)], 1)
    v, f = mesh(cl, lo, hi, 0.06, 3000)
    items.append(dict(id='clitoris', n='Clitoris (glans, body and crura)', c='erectile', sex='F', v=v, f=f))
    def hood(P):
        return tube(P, [VP(2.4, -0.55, 0.4), VP(2.85, 0, 0.62), VP(2.4, 0.55, 0.4)], 0.2, flat=(1, 0.6), side=(0, 0, 1))
    lo, hi = bbox_pts([VP(2.2, -1, 0), VP(3.2, 1, 1)], 0.6)
    v, f = mesh(hood, lo, hi, 0.04, 600, smooth=3)
    items.append(dict(id='prepuce_cl', n='Clitoral hood (prepuce)', c='vulva2', sex='F', v=v, f=f))
    def mons(P): return ell(P, VP(6.2, 0, -0.4), [3.6, 1.6, 2.6], axes=[(1, 0, 0), VN, VU]) + noise(P, 0.05, 2, 4)
    lo, hi = bbox_pts([VP(3.5, -4, -2), VP(9, 4, 1.8)], 0.5)
    v, f = mesh(mons, lo, hi, 0.1, 2000)
    items.append(dict(id='mons', n='Mons pubis', c='fat', sex='F', v=v, f=f))
    def pb(P): return ell(P, VP(-4.4, 0, -1.4), [1.0, 0.8, 0.9])
    v, f = mesh(pb, VP(-4.4, 0, -1.4) - 1.5, VP(-4.4, 0, -1.4) + 1.5, 0.06, 700)
    items.append(dict(id='perineal_body', n='Perineal body', c='fibro', sex='B', v=v, f=f))
    # perineal muscles (female): bulbospongiosus over the bulbs, ischiocavernosus over the crura, superficial transverse perineal
    def pm(P):
        o = 1e9
        for s in (1, -1):
            o = np.minimum(o, tube(P, [VP(-4.2, s * 0.6, -1.2), VP(-2.4, s * 1.55, -0.85), VP(0.2, s * 1.5, -0.75), VP(2.4, s * 0.7, -0.7)], [0.22, 0.3, 0.3, 0.18], flat=(1.4, 0.6), side=(0, 1, 0)))
            o = np.minimum(o, tube(P, [VP(-4.2, 0, -1.4), F(s * 2.2, 74.8, 7.2), F(s * 3.9, 75.6, 6.4)], [0.25, 0.25, 0.2], flat=(1.3, 0.7), side=(0, 0, 1)))
            o = np.minimum(o, tube(P, catmull([VP(2.2, s * 0.9, -2.0), F(s * 2.3, 75.4, 9.0), F(s * 3.3, 75.9, 7.5)], 4), 0.22))
        return o
    lo, hi = bbox_pts([VP(-5, -4, -2), VP(3, 4, 0.3), F(4.2, 76.5, 6), F(-4.2, 76.5, 6)], 1)
    v, f = mesh(pm, lo, hi, 0.07, 3000)
    items.append(dict(id='perineal_m_f', n='Superficial perineal muscles', c='muscle', sex='F', v=v, f=f))
    return items

# ---------------- breasts ----------------
def breasts(skin_v):
    from scipy.spatial import cKDTree
    kd = cKDTree(skin_v); items = []
    for s, side in ((1, 'Left'), (-1, 'Right')):
        guess = np.array([s * 9.6, 123.5, 24.0]); _, i = kd.query(guess)
        # chest wall point: nearest skin vertex in front of the ribs at that height
        cand = skin_v[(np.abs(skin_v[:, 1] - 123.5) < 1.5) & (np.abs(skin_v[:, 0] - s * 9.6) < 1.5)]
        base = cand[cand[:, 2].argmax()] if len(cand) else skin_v[i]
        nrm_ = nrm(np.array([s * 0.35, -0.05, 1]))
        _, bx, by = frame(nrm_, (1, 0, 0))
        C0 = base - nrm_ * 1.2
        def mound(P, C0=C0, nrm_=nrm_, bx=bx, by=by):
            e = ell(P, C0, [7.2, 6.6, 5.3], axes=[bx, by, nrm_])
            tail = tube(P, [C0 + bx * s * 3.0 + by * 2.5, C0 + bx * s * 7.5 + by * 6.0 - nrm_ * 1.5], [2.4, 1.2])   # axillary tail of Spence
            o = smin(e, tail, 1.5)
            return np.maximum(o, -((P - C0) @ nrm_) + 0.2) + noise(P, 0.05, 1.2, 5)
        lo, hi = bbox_pts([C0 - 9, C0 + 9], 0)
        v, f = mesh(mound, lo, hi, 0.18, 4500)
        items.append(dict(id='breast_' + side[0], n=f'{side} breast', c='breast', sex='F', v=v, f=f, side=side[0]))
        nip = C0 + nrm_ * 5.35 - by * 0.4
        def lob(P, C0=C0, nip=nip):
            o = 1e9
            for k in range(15):
                a = k / 15 * 6.283 + 0.2; dirn = bx * np.cos(a) + by * np.sin(a)
                L = 4.6 + 1.2 * np.sin(3 * a + 1)
                c = C0 + dirn * L * 0.7 + nrm_ * 2.0
                o = np.minimum(o, ell(P, c, [1.6, 0.75, 1.05], axes=[dirn, np.cross(nrm_, dirn), nrm_]))
                o = np.minimum(o, tube(P, [c + dirn * 0.6, nip - nrm_ * 0.6], [0.09, 0.14]))
            return o + noise(P, 0.05, 4, 6)
        v, f = mesh(lob, C0 - 8, C0 + 8, 0.1, 6000, smooth=4)
        items.append(dict(id='lobes_' + side[0], n=f'{side} mammary glandular lobes and lactiferous ducts', c='gland2', sex='F', v=v, f=f, side=side[0]))
        def na(P, nip=nip):
            are = ell(P, nip - nrm_ * 0.35, [1.9, 1.9, 0.42], axes=[bx, by, nrm_])
            return smin(are, tube(P, [nip - nrm_ * 0.2, nip + nrm_ * 0.75], [0.45, 0.42]), 0.2)
        v, f = mesh(na, nip - 2.5, nip + 2.5, 0.05, 1500)
        items.append(dict(id='nipple_' + side[0], n=f'{side} nipple and areola', c='areola', sex='F', v=v, f=f, side=side[0]))
    return items

# ---------------- male extras ----------------
def male(get):
    """get(id) -> (v, f) of a BodyParts3D part already in viewer frame."""
    items = []
    tl, tr_ = get('FMA7212')[0].mean(0), get('FMA7211')[0].mean(0)
    # scrotum: two compartments with a median raphe, hanging below the penis root
    def scr(P):
        o = 1e9
        for c in (tl, tr_): o = smin(o, ell(P, c + [np.sign(c[0]) * 0.25, -0.35, 0.05], [2.25, 2.8, 2.35]), 1.0)
        o = smin(o, tube(P, [(tl + tr_) / 2 + [0, 2.4, -0.5], (tl + tr_) / 2 + [0, 5.0, -0.6]], [2.4, 1.8]), 1.0)
        inner = 1e9
        for c in (tl, tr_): inner = np.minimum(inner, ell(P, c + [np.sign(c[0]) * 0.2, -0.25, 0.05], [1.95, 2.5, 2.05]))
        return sub(o, inner) + noise(P, 0.06, 3, 12)
    # testes and epididymides, smooth and anatomically shaped (the dataset's are coarse): an ovoid testis with its upper pole
    # tilted forward, the epididymis a C along the posterolateral border (head on the upper pole, body, tail at the lower pole)
    for c, side, fid, eid in ((tl, 'L', 'FMA7212', 'FMA18257'), (tr_, 'R', 'FMA7211', 'FMA18256')):
        s = 1 if side == 'L' else -1
        ax = np.array([0, 1.0, 0.22]); ax /= np.linalg.norm(ax)
        def tes(P, c=c): return ell(P, c, [1.02, 1.5, 1.15])
        v, f = mesh(tes, c - 2, c + 2, 0.045, 5000, smooth=3)
        items.append(dict(id=fid, n=('Left' if side == 'L' else 'Right') + ' testis', c='testis', sex='M', v=v, f=f, side=side))
        ep = [c + [s * 0.1, 1.55, -0.55], c + [s * 0.35, 1.05, -1.05], c + [s * 0.5, 0.3, -1.25], c + [s * 0.5, -0.5, -1.25], c + [s * 0.4, -1.2, -1.05], c + [s * 0.25, -1.65, -0.7]]
        cp = catmull(ep, 6)
        def epi(P, cp=cp): return tube(P, cp, interp_r([0.52, 0.4, 0.3, 0.28, 0.32, 0.36], len(cp))) + noise(P, 0.03, 5, 7)
        lo, hi = bbox_pts(cp, 1.0)
        v, f = mesh(epi, lo, hi, 0.04, 2500, smooth=3)
        items.append(dict(id=eid, n=('Left' if side == 'L' else 'Right') + ' epididymis', c='epid', sex='M', v=v, f=f, side=side))
        # mediastinum testis and rete testis (posterior, where the tubules converge), appendix testis on the upper pole
        def rete(P, c=c): return ell(P, c + [s * 0.15, 0.15, -0.85], [0.16, 0.95, 0.2])
        v, f = mesh(rete, c - 2, c + 2, 0.03, 600)
        items.append(dict(id='rete_' + side, n=('Left' if side == 'L' else 'Right') + ' mediastinum and rete testis', c='rete', sex='M', v=v, f=f, side=side))
        q = c + [s * 0.15, 1.52, 0.25]
        v, f = mesh(lambda P, q=q: ell(P, q, [0.13, 0.2, 0.13]), q - 0.6, q + 0.6, 0.02, 300)
        items.append(dict(id='apptes_' + side, n=('Left' if side == 'L' else 'Right') + ' appendix testis (hydatid of Morgagni)', c='epid', sex='M', v=v, f=f, side=side))
    # male external urethral sphincter round the membranous urethra below the prostatic apex
    e0, e1 = np.array([0, 77.1, 8.3]), np.array([0, 76.1, 8.9])
    def eusm(P): return sub(tube(P, [e0, e1], [0.62, 0.62]), tube(P, [e0 - (e1 - e0), e1 + (e1 - e0)], [0.3, 0.3]))
    v, f = mesh(eusm, e0 - 1.5, e1 + 1.5, 0.03, 1200)
    items.append(dict(id='eus_m', n='External urethral sphincter (rhabdosphincter)', c='muscle', sex='M', v=v, f=f))
    lo, hi = bbox_pts([tl, tr_], 4.5)
    v, f = mesh(scr, lo, hi, 0.1, 4500)
    items.append(dict(id='scrotum', n='Scrotum (skin and dartos)', c='scrotum', sex='M', v=v, f=f))
    for c, side in ((tl, 'L'), (tr_, 'R')):
        def tv(P, c=c): return sub(ell(P, c + [0, -0.05, 0.05], [1.55, 2.0, 1.6]), ell(P, c + [0, -0.05, 0.05], [1.45, 1.9, 1.5]))
        v, f = mesh(tv, c - 2.5, c + 2.5, 0.06, 2000, smooth=3)
        items.append(dict(id='tvag_' + side, n=('Left' if side == 'L' else 'Right') + ' tunica vaginalis', c='tunica', sex='M', v=v, f=f, side=side))
    # spermatic cord: from the top of the testis through the superficial ring and inguinal canal to the deep ring,
    # following the deferent duct of the dataset where it is outside the pelvis
    for fid, side in (('FMA19236', 'L'), ('FMA19235', 'R')):
        dv = get(fid)[0]; s = 1 if side == 'L' else -1
        t = tl if side == 'L' else tr_
        path = [t + [s * 0.1, 1.5, -0.4], t + [s * 0.4, 4.0, 0.1], np.array([s * 2.3, 79.3, 15.9]), np.array([s * 3.6, 81.6, 15.4]), np.array([s * 5.2, 84.5, 14.6]), np.array([s * 5.9, 85.6, 13.8])]
        cp = catmull(path, 6)
        def cord(P, cp=cp): return tube(P, cp, interp_r([0.55, 0.75, 0.75, 0.7, 0.6, 0.5], len(cp)))
        lo, hi = bbox_pts(cp, 1.2)
        v, f = mesh(cord, lo, hi, 0.07, 2500)
        items.append(dict(id='cord_' + side, n=('Left' if side == 'L' else 'Right') + ' spermatic cord (cremaster and fasciae)', c='cord', sex='M', v=v, f=f, side=side, path=cp.round(3).tolist()))
    # bulbourethral (Cowper) glands beside the membranous urethra
    for s, side in ((1, 'L'), (-1, 'R')):
        c = np.array([s * 0.65, 76.6, 8.4])
        v, f = mesh(lambda P, c=c: ell(P, c, [0.3, 0.3, 0.3]), c - 1, c + 1, 0.05, 300)
        items.append(dict(id='cowper_' + side, n=('Left' if side == 'L' else 'Right') + ' bulbourethral (Cowper) gland', c='gland', sex='M', v=v, f=f, side=side))
    # male superficial perineal muscles: bulbospongiosus around the bulb, ischiocavernosus over the crura
    def pm(P):
        o = tube(P, [np.array([0, 72.4, 7.0]), np.array([0, 72.9, 9.0]), np.array([0, 73.8, 11.2])], [0.95, 1.1, 0.8], flat=(1.2, 0.8), side=(1, 0, 0))
        o = sub(o, tube(P, [np.array([0, 72.4, 6.8]), np.array([0, 72.9, 9.0]), np.array([0, 74.0, 11.4])], [0.7, 0.8, 0.55], flat=(1.2, 0.8), side=(1, 0, 0)))
        for s in (1, -1):
            o = np.minimum(o, tube(P, [np.array([s * 3.3, 75.5, 7.0]), np.array([s * 2.0, 74.5, 9.6]), np.array([s * 0.8, 74.3, 11.6])], [0.3, 0.42, 0.3]))
            o = np.minimum(o, tube(P, [np.array([0, 72.4, 6.6]), np.array([s * 2.2, 74.6, 6.6]), np.array([s * 3.9, 75.6, 6.4])], [0.25, 0.25, 0.2], flat=(1.3, 0.7), side=(0, 0, 1)))
        return o
    v, f = mesh(pm, [-5, 70.5, 4.5], [5, 77.5, 13], 0.07, 3000)
    items.append(dict(id='perineal_m_m', n='Superficial perineal muscles', c='muscle', sex='M', v=v, f=f))
    return items

# ---------------- fetus (built at term size, ~50 cm crown-heel, curled; head at the origin pointing -y) ----------------
def fetus():
    def fe(P):
        head = ell(P, [0, 0, 0], [4.6, 5.3, 4.9])
        face = ell(P, [0, 0.8, 3.6], [2.6, 2.6, 1.7])
        neck = tube(P, [[0, 2.8, -0.6], [0, 6.0, -1.5]], [2.6, 3.4])
        trunk = tube(P, catmull([[0, 6.0, -1.0], [0, 11.0, -1.8], [0, 16.5, -0.8], [0, 20.0, 1.5]], 4), [4.2, 5.4, 5.8, 5.6, 5.2, 4.8, 4.6, 4.4, 4.0, 3.8, 3.6, 3.4, 3.3], flat=(1.1, 0.95), side=(1, 0, 0))
        o = smin(smin(head, face, 0.8), smin(neck, trunk, 1.5), 1.6)
        for s in (1, -1):
            arm = tube(P, catmull([[s * 4.4, 7.0, -0.5], [s * 4.8, 11.0, 1.8], [s * 2.6, 8.8, 4.6], [s * 1.0, 5.5, 4.4]], 4), [1.5, 1.35, 1.15, 1.0, 0.9, 0.85, 0.85, 0.8, 0.75, 0.7, 0.75, 0.8, 0.85])
            hand = ell(P, [s * 0.9, 4.8, 4.6], [1.0, 1.2, 0.6])
            leg = tube(P, catmull([[s * 3.0, 19.5, 0.5], [s * 3.6, 15.0, 6.5], [s * 3.2, 21.0, 8.5], [s * 2.2, 23.5, 5.0]], 4), [2.4, 2.3, 2.1, 1.9, 1.6, 1.5, 1.4, 1.3, 1.1, 1.0, 1.0, 1.0, 1.0])
            foot = ell(P, [s * 2.0, 24.0, 4.0], [1.0, 1.0, 2.0])
            ear = ell(P, [s * 4.5, -0.3, 0.2], [0.35, 1.0, 0.7])
            o = smin(o, smin(smin(arm, hand, 0.4), smin(leg, foot, 0.4), 0.5), 0.9)
            o = smin(o, ear, 0.2)
        return o + noise(P, 0.04, 1.5, 21)
    v, f = mesh(fe, [-8, -6, -6], [8, 27, 11], 0.18, 9000)
    return [dict(id='fetus', n='Fetus', c='fetus', sex='F', v=v, f=f, preg=1)]


def fascia():
    """Pelvic and perineal fascial layers and small muscles (approximate, from landmarks)."""
    items = []
    def plane_slab(c, u, w, a, b, th):   # thin elliptical sheet centred c spanning unit vectors u (half-length a) and w (half-length b)
        n = nrm(np.cross(u, w)); return lambda P: ell(P, c, [a, b, th], axes=[nrm(u), nrm(w), n])
    # perineal membrane: tough sheet across the pubic arch below the deep pouch, pierced by the urethra (and vagina)
    for sex, c, holes in (('M', np.array([0, 75.9, 9.2]), [(np.array([0, 76.3, 8.9]), 0.45)]), ('F', np.array([0, 75.7, 9.9]), [(np.array([0, 75.2, 10.7]), 1.1), (np.array([0, 76.4, 11.8]), 0.4)])):
        sl = plane_slab(c, np.array([1.0, 0, 0]), np.array([0, -0.55, 0.83]), 3.6, 1.9, 0.07)
        def pm(P, sl=sl, holes=holes):
            o = sl(P)
            for hc, r in holes: o = sub(o, ell(P, hc, [r * 0.8, r * 1.6, r * 1.6]))
            return o
        v, f = mesh(pm, c - 4.5, c + 4.5, 0.04, 2500)
        items.append(dict(id='pmem_' + sex, n='Perineal membrane', c='fibro', g='floor', sex=sex, v=v, f=f))
        # deep transverse perineal muscle along its back edge
        def dtp(P, c=c): return tube(P, [c + [3.6, 0.5, -1.4], c + [0, 0.2, -1.1], c + [-3.6, 0.5, -1.4]], [0.22, 0.28, 0.22], flat=(1.4, 0.6), side=(0, 1, 0))
        v, f = mesh(dtp, c - 5, c + 5, 0.05, 1200)
        items.append(dict(id='dtp_' + sex, n='Deep transverse perineal muscle', c='muscle', g='floor', sex=sex, v=v, f=f))
    # Denonvilliers (rectoprostatic) fascia between prostate/seminal vesicles and rectum
    sl = plane_slab(np.array([0, 79.3, 6.45]), np.array([1.0, 0, 0]), np.array([0, 1.0, -0.12]), 2.2, 2.4, 0.06)
    v, f = mesh(sl, np.array([-3, 76, 5]), np.array([3, 83, 8]), 0.035, 1500)
    items.append(dict(id='denon', n='Denonvilliers (rectoprostatic) fascia', c='fibro', g='floor', sex='M', v=v, f=f))
    # rectovaginal septum between the posterior vaginal wall and the rectum
    sl = plane_slab(F(0, 77.4, 5.9), np.array([1.0, 0, 0]), np.array([0, 1.0, -0.45]), 1.6, 2.2, 0.05)
    v, f = mesh(sl, F(-3, 74, 3.5), F(3, 81, 8.5), 0.035, 1200)
    items.append(dict(id='rvsept', n='Rectovaginal septum (fascia)', c='fibro', g='floor', sex='F', v=v, f=f))
    return items
