# Builds nerves.json: spinal cord, dura, roots with ganglia, plexuses, peripheral and cranial nerves, sympathetic chain.
# Every path is anchored to the BodyParts3D skeleton (vertebrae traced by ray casting, limb nerves from the MSK simulator's
# landmark paths). Peripheral courses are teaching drawings: anatomically ordered and placed, not surgical-grade.
import json, numpy as np, trimesh, body, spine, msknerves
from scipy.interpolate import interp1d
P = body.load(); SP = spine.build(P)
SKIN = body.find(P, 'skin', 'M'); SKM = trimesh.Trimesh(SKIN.v, SKIN.f, process=False)
OUT = []
def R(a): return [round(float(x), 2) for x in a]
def add(k, n, side, pts, r, g, **kw):
    pts = [np.asarray(p, float) for p in pts]
    OUT.append(dict(k=k + ('' if side == 'M' else '_' + side), n=n, side=side, pts=[R(p) for p in pts], r=r, g=g, **kw))
def S(side, x, y, z):  # right-side design coordinates, mirrored for the left
    return np.array([x if side == 'R' else -x, y, z], float)
def toSkin(p, d, depth):
    d = np.asarray(d, float); d /= np.linalg.norm(d)
    loc, _, _ = SKM.ray.intersects_location(np.array([p]), np.array([d]))
    if not len(loc): return np.asarray(p, float)
    h = loc[np.argmin(np.linalg.norm(loc - p, axis=1))]
    return h - d * depth
# ---------------- canal, cord, dura ----------------
C = SP['canal']; VY = np.array([c['y'] for c in C]); VZ = np.array([c['z'] for c in C])
sac = [(91.2, 4.6), (89.0, 3.1), (87.5, 2.2), (86.1, 1.75), (84.7, 1.55), (83.2, 1.6), (82.0, 1.8)]   # sacral canal (ray-cast sacrum, see notes)
cy = np.r_[150.5, 149.3, VY, [s[0] for s in sac]]; cz = np.r_[7.6, 7.2, VZ, [s[1] for s in sac]]
o = np.argsort(cy); canalZ = interp1d(cy[o], cz[o], fill_value='extrapolate')
# vertebral index -> height: 0 = C1 ... 23 = L5, 24 = S1 ..., .5 = disc below
vidx = np.r_[np.arange(len(VY)), 24, 25, 26, 27, 28]; vy = np.r_[VY, 90.2, 88.2, 86.4, 84.8, 83.3]
Yof = interp1d(vidx, vy, fill_value='extrapolate')
SEGPOS = {'C1': -0.15, 'C2': 0.7, 'C3': 1.6, 'C4': 2.5, 'C5': 3.4, 'C6': 4.3, 'C7': 5.2, 'C8': 6.0, 'T1': 6.7, 'T2': 7.45, 'T3': 8.2, 'T4': 9.0, 'T5': 9.8,
          'T6': 10.55, 'T7': 11.3, 'T8': 12.05, 'T9': 12.8, 'T10': 13.55, 'T11': 14.3, 'T12': 15.1, 'L1': 15.85, 'L2': 16.45, 'L3': 17.0, 'L4': 17.5, 'L5': 17.95,
          'S1': 18.35, 'S2': 18.7, 'S3': 19.0, 'S4': 19.25, 'S5': 19.45, 'Co1': 19.6}
SEGY = {k: float(Yof(v)) for k, v in SEGPOS.items()}
conusY = float(Yof(19.75)); topY = 149.2
def cordR(y):
    # half widths (transverse, AP) in cm: cervical enlargement ~C4-T1, thoracic thin, lumbar enlargement ~L2-S2, conus taper
    tw = np.interp(y, [conusY, SEGY['S3'], SEGY['S1'], SEGY['L3'], SEGY['L1'], SEGY['T10'], SEGY['T2'], SEGY['C8'], SEGY['C6'], SEGY['C3'], topY],
                   [0.05, 0.26, 0.42, 0.45, 0.4, 0.36, 0.38, 0.55, 0.66, 0.55, 0.55])
    ap = np.interp(y, [conusY, SEGY['S3'], SEGY['L3'], SEGY['T10'], SEGY['C6'], topY], [0.05, 0.24, 0.36, 0.34, 0.42, 0.4])
    return float(tw), float(ap)
ys = np.linspace(topY, conusY, 90)
cord = [dict(p=R([0, y, float(canalZ(y))]), w=round(cordR(y)[0], 3), d=round(cordR(y)[1], 3)) for y in ys]
duraEnd = float(Yof(25.0))   # S2
dys = np.linspace(150.6, duraEnd, 70)
def duraR(y): return float(np.interp(y, [duraEnd, duraEnd + 0.8, Yof(23), Yof(19), Yof(7), Yof(5), 150.6], [0.15, 0.55, 0.78, 0.8, 0.7, 0.85, 0.95]))
dura = [dict(p=R([0, y, float(canalZ(y))]), r=round(duraR(y), 3)) for y in dys]
coc = body.find(P, 'sacrum', 'M').v; tipY = coc[:, 1].min()
filum = [R([0, y, float(canalZ(y))]) for y in np.linspace(conusY, 82.5, 12)] + [R([0, tipY + 0.5, 1.5])]
SEG = {k: dict(y=round(v, 2), z=round(float(canalZ(v)), 2), w=round(cordR(v)[0], 3)) for k, v in SEGY.items()}
# ---------------- foramina and roots ----------------
D = SP['discs']; LVN = ['atlas', 'axis', 'third cervical vertebra', 'fourth cervical vertebra', 'fifth cervical vertebra', 'sixth cervical vertebra', 'seventh cervical vertebra'] + \
    ['%s thoracic vertebra' % n for n in ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']] + \
    ['%s lumbar vertebra' % n for n in ['first', 'second', 'third', 'fourth', 'fifth']]
FY = {'C1': C[0]['yt'] + 0.1, 'C2': C[0]['yb'] - 0.1}
for i in range(3, 9): FY['C%d' % i] = D[LVN[i - 2]]['y']           # C3 above C3 (disc C2/3 'axis') ... C8 above T1 (disc C7/T1)
for i in range(1, 13): FY['T%d' % i] = D[LVN[6 + i]]['y'] + 0.4      # below its own vertebra
for i in range(1, 6): FY['L%d' % i] = D[LVN[18 + i]]['y'] + 0.5
SACF = {'S1': (1.45, 90.6, 7.6), 'S2': (1.35, 88.4, 5.6), 'S3': (1.25, 86.6, 3.7), 'S4': (1.15, 85.0, 2.7), 'S5': (0.8, 83.4, 2.0), 'Co1': (0.6, 82.6, 1.9)}
FOR = {}
ROOTS = []
for k in SEGY:
    for sd in 'RL':
        sg = -1 if sd == 'R' else 1
        y0 = SEGY[k]; z0 = float(canalZ(y0)); w0 = cordR(y0)[0]
        if k in SACF:
            fx, fy, fz = SACF[k]; cz_ = float(canalZ(fy))
            # down the sacral canal, then out of the anterior sacral foramen
            inside = [np.array([sg * (0.18 + 0.03 * list(SACF).index(k)), fy + 0.9, cz_ + 0.05]), np.array([sg * (fx - 0.55), fy + 0.2, cz_ + 0.4])]
            f = np.array([sg * fx, fy, fz]); out_ = f + np.array([sg * 0.6, -0.3, 0.9 if k != 'Co1' else 0.3])
        else:
            fy = FY[k]; czf = float(canalZ(fy)); reg = k[0]
            hw = 1.15 if reg == 'C' else 0.9 if reg == 'T' else 1.15
            f = np.array([sg * (hw + 0.35), fy, czf + (0.45 if reg == 'C' else 0.15)])
            out_ = f + (np.array([sg * 1.2, -0.45, 1.0]) if reg == 'C' else np.array([sg * 1.1, -0.35, 0.5]) if reg == 'T' else np.array([sg * 1.0, -0.6, 1.2]))
            drop = y0 - fy
            inside = []
            if drop > 1.2:
                lvl = list(SEGY).index(k)
                xin = sg * (0.30 + 0.035 * max(0, 25 - lvl))   # lower roots lie more medial and posterior in the cauda equina
                inside = [np.array([sg * (w0 + 0.12), y0 - 0.5, z0 - 0.05]), np.array([xin, (y0 + fy) / 2, float(canalZ((y0 + fy) / 2)) - 0.1]), np.array([sg * (hw - 0.25), fy + 0.9, czf + 0.05])]
        FOR[k + sd] = dict(f=f, out=out_)
        start = np.array([sg * (w0 + 0.02), y0, z0])
        for strand, dz in (('d', -0.16), ('v', 0.16)):
            pts = [start + np.array([0, 0, dz * (1 if k[0] != 'S' else 0.6)])] + [q + np.array([0, 0, dz * 0.5]) for q in inside] + [f + np.array([0, 0, dz * 0.35])]
            add('root_%s_%s' % (k, strand), '%s %s root' % (k, 'dorsal (sensory)' if strand == 'd' else 'ventral (motor)'), sd, pts, 0.06 if k[0] in 'LSC' else 0.05, 'root', seg=k, strand=strand)
        add('sn_%s' % k, '%s spinal nerve' % k, sd, [f, out_], 0.1 if k[0] != 'T' else 0.08, 'spinal', seg=k, drg=R(f))
        # dorsal ramus to the back muscles and skin
        bk = toSkin(f + np.array([sg * 1.3, -0.4, -1.0]), [sg * 0.25, -0.15, -1], 1.2)
        add('dr_%s' % k, '%s dorsal ramus' % k, sd, [f + np.array([sg * 0.35, -0.1, -0.1]), f + np.array([sg * 1.3, -0.6, -1.4]), bk], 0.045, 'ramus', seg=k)
def SN(k, sd): return FOR[k + sd]['out']
# ---------------- intercostal nerves along the ribs ----------------
RIBN = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']
ANTY = {'T2': 129.5, 'T3': 125.5, 'T4': 121.5, 'T5': 119.6, 'T6': 117.8, 'T7': 115.5, 'T8': 112.5, 'T9': 109.0, 'T10': 103.5, 'T11': 98.5, 'T12': 92.0}
def rib_path(n, sd):
    p = body.find(P, RIBN[n - 1] + ' rib', sd); v = p.v; sg = -1 if sd == 'R' else 1
    zc = 5.0; b = np.arctan2(np.abs(v[:, 0]), -(v[:, 2] - zc))
    bins = np.linspace(b.min(), b.max(), 22); pts = []
    for i in range(len(bins) - 1):
        q = v[(b >= bins[i]) & (b < bins[i + 1])]
        if len(q) < 3: continue
        lo = q[np.argsort(q[:, 1])[:max(2, len(q) // 5)]].mean(0)     # inferior border (costal groove)
        cen = np.array([0, lo[1], zc]); dirn = lo - cen; dirn[1] = 0; dirn /= np.linalg.norm(dirn)
        pts.append(lo - dirn * 0.35 + np.array([0, -0.05, 0]))
    return pts
for n in range(1, 13):
    k = 'T%d' % n
    for sd in 'RL':
        sg = -1 if sd == 'R' else 1
        rp = rib_path(n, sd)
        if n == 1:   # most of T1 joins the brachial plexus; a small first intercostal nerve
            add('ic_T1', 'First intercostal nerve (T1)', sd, [SN(k, sd)] + rp[2:], 0.06, 'nerve', roots=['T1'])
            continue
        pts = [SN(k, sd)] + rp[1:]
        if n >= 7 or n == 12:
            last = pts[-1]; ty = ANTY.get(k, 92)
            for t in (0.35, 0.7, 1.0):
                y = last[1] + (ty - last[1]) * t; x = last[0] * (1 - t) + sg * 1.2 * t
                pts.append(toSkin(np.array([x * 0.5, y, 8.0]), [x, 0, 10 - 8.0 + 8], 1.4) if False else toSkin(np.array([0, y, 8.0]), [x / 10, 0, 1.0], 1.4))
        else:
            ty = ANTY[k]; pts.append(toSkin(np.array([0, ty, 8.0]), [sg * 0.12, 0, 1], 1.0))
        add('ic_' + k, ('Subcostal nerve (T12)' if n == 12 else 'Intercostal nerve %s' % k), sd, pts, 0.07, 'nerve', roots=[k])
# ---------------- brachial plexus ----------------
def BP(sd):
    sg = -1 if sd == 'R' else 1; s = lambda x, y, z: S(sd, x, y, z)
    exitp = {k: SN(k, sd) for k in ['C5', 'C6', 'C7', 'C8', 'T1']}
    isc = {k: exitp[k] + np.array([sg * 1.2, -0.8, 0.15]) for k in exitp}   # between scalenus anterior and medius
    UT, MT, LT = s(-5.9, 139.6, 9.0), s(-6.0, 138.6, 8.7), s(-5.7, 136.9, 8.6)
    for k in exitp: add('bp_root_' + k, 'Brachial plexus root %s' % k, sd, [exitp[k], isc[k], UT if k in ('C5', 'C6') else MT if k == 'C7' else LT], 0.13, 'plexus', roots=[k], part='root')
    DIV = s(-8.6, 135.2, 8.2)
    aU, pU = s(-8.4, 135.6, 8.7), s(-8.6, 135.3, 7.7); aM, pM = s(-8.5, 135.1, 8.6), s(-8.7, 134.9, 7.6); aL, pL = s(-8.4, 134.5, 8.5), s(-8.6, 134.4, 7.5)
    add('bp_ut', 'Upper trunk (C5, C6)', sd, [UT, s(-7.3, 137.6, 8.9)], 0.17, 'plexus', roots=['C5', 'C6'], part='trunk')
    add('bp_mt', 'Middle trunk (C7)', sd, [MT, s(-7.4, 136.8, 8.6)], 0.15, 'plexus', roots=['C7'], part='trunk')
    add('bp_lt', 'Lower trunk (C8, T1)', sd, [LT, s(-7.2, 135.6, 8.4)], 0.16, 'plexus', roots=['C8', 'T1'], part='trunk')
    for nm, a, b, rr in [('ut', aU, pU, ['C5', 'C6']), ('mt', aM, pM, ['C7']), ('lt', aL, pL, ['C8', 'T1'])]:
        st = {'ut': s(-7.3, 137.6, 8.9), 'mt': s(-7.4, 136.8, 8.6), 'lt': s(-7.2, 135.6, 8.4)}[nm]
        add('bp_%s_a' % nm, 'Anterior division of %s trunk' % {'ut': 'upper', 'mt': 'middle', 'lt': 'lower'}[nm], sd, [st, a], 0.12, 'plexus', roots=rr, part='division')
        add('bp_%s_p' % nm, 'Posterior division of %s trunk' % {'ut': 'upper', 'mt': 'middle', 'lt': 'lower'}[nm], sd, [st, b], 0.12, 'plexus', roots=rr, part='division')
    LC0, PC0, MC0 = s(-10.6, 133.6, 9.0), s(-10.8, 133.0, 7.8), s(-10.4, 132.4, 8.4)
    LC1, PC1, MC1 = s(-12.8, 131.6, 8.6), s(-12.9, 131.0, 7.4), s(-12.6, 130.6, 8.0)
    add('bp_lc', 'Lateral cord (C5 to C7)', sd, [aU, LC0, LC1], 0.17, 'plexus', roots=['C5', 'C6', 'C7'], part='cord')
    add('bp_lc2', 'Lateral cord (C5 to C7)', sd, [aM, LC0], 0.12, 'plexus', roots=['C7'], part='cord')
    add('bp_pc', 'Posterior cord (C5 to T1)', sd, [pU, PC0, PC1], 0.19, 'plexus', roots=['C5', 'C6', 'C7', 'C8', 'T1'], part='cord')
    add('bp_pc2', 'Posterior cord (C5 to T1)', sd, [pM, PC0], 0.12, 'plexus', roots=['C7'], part='cord')
    add('bp_pc3', 'Posterior cord (C5 to T1)', sd, [pL, PC0], 0.12, 'plexus', roots=['C8', 'T1'], part='cord')
    add('bp_mc', 'Medial cord (C8, T1)', sd, [aL, MC0, MC1], 0.16, 'plexus', roots=['C8', 'T1'], part='cord')
    return dict(LC=LC1, PC=PC1, MC=MC1, UT=s(-7.3, 137.6, 8.9), isc=isc, exitp=exitp)
MSK = msknerves.specs()
def mskpts(k, sd, skip=0): return [msknerves.resolve(P, q, sd) for q in MSK[k]['pts'][skip:]]
INFO = {}
for sd in 'RL':
    sg = -1 if sd == 'R' else 1; s = lambda x, y, z: S(sd, x, y, z)
    b = BP(sd)
    medJ = s(-14.0, 130.0, 8.2)   # median nerve: lateral and medial roots join in front of the axillary artery
    add('med_lr', 'Lateral root of median nerve', sd, [b['LC'], medJ], 0.13, 'plexus', roots=['C6', 'C7'], part='branch')
    add('med_mr', 'Medial root of median nerve', sd, [b['MC'], medJ], 0.13, 'plexus', roots=['C8', 'T1'], part='branch')
    add('n_med', 'Median nerve', sd, [medJ] + mskpts('n_med', sd, 1), 0.18, 'nerve', roots=['C6', 'C7', 'C8', 'T1'])
    add('n_med1', 'Median nerve: thenar and digital branches', sd, mskpts('n_med1', sd), 0.1, 'nerve', roots=['C8', 'T1'], par='n_med')
    mp = mskpts('n_med', sd)
    ue = mp[3]; uw = mp[4]
    add('n_ain', 'Anterior interosseous nerve', sd, [mp[3], (mp[3] * 0.6 + mp[4] * 0.4) + np.array([0, 0, -0.6]), mp[4] + np.array([0, 0.5, -0.7])], 0.09, 'nerve', roots=['C7', 'C8'], par='n_med')
    add('n_musc', 'Musculocutaneous nerve', sd, [b['LC']] + mskpts('n_musc', sd, 1), 0.15, 'nerve', roots=['C5', 'C6', 'C7'])
    add('n_uln', 'Ulnar nerve', sd, [b['MC']] + mskpts('n_uln', sd, 1), 0.16, 'nerve', roots=['C8', 'T1'])
    add('n_ax', 'Axillary nerve', sd, [b['PC']] + mskpts('n_ax', sd, 1), 0.15, 'nerve', roots=['C5', 'C6'])
    add('n_rad', 'Radial nerve', sd, [b['PC']] + mskpts('n_rad', sd, 1), 0.17, 'nerve', roots=['C5', 'C6', 'C7', 'C8', 'T1'])
    add('n_pin', 'Posterior interosseous nerve', sd, mskpts('n_pin', sd), 0.11, 'nerve', roots=['C7', 'C8'], par='n_rad')
    # branches from roots, trunks and cords
    scap = body.find(P, 'scapula', sd).v
    notch = body.landmark(body.find(P, 'scapula', sd), sd, sl=(0.85, 1), f=(0.55, 0.9, 0.55))
    add('n_ss', 'Suprascapular nerve', sd, [b['UT'], s(-9.6, 136.0, 7.0), notch + np.array([0, 0.3, 0]), notch + np.array([sg * 2.3, -1.2, -1.6]), body.landmark(body.find(P, 'scapula', sd), sd, sl=(0.45, 0.6), f=(0.5, 0.5, 0.0), o=(0, 0, -0.6))], 0.1, 'nerve', roots=['C5', 'C6'])
    add('n_lt', 'Long thoracic nerve', sd, [b['exitp']['C6'] + np.array([sg * 0.5, -0.2, -0.5]), s(-6.0, 135.5, 6.6), s(-9.4, 131.5, 6.4)] + [toSkin(s(-6, y, 6.0), [sg, 0, 0.05], 1.0) for y in (126, 120, 114)], 0.08, 'nerve', roots=['C5', 'C6', 'C7'])
    add('n_ds', 'Dorsal scapular nerve', sd, [b['exitp']['C5'] + np.array([sg * 0.4, 0, -0.4]), s(-5.0, 140.5, 5.6), s(-5.6, 136.5, 2.6), s(-5.0, 129.0, 0.8)], 0.07, 'nerve', roots=['C5'])
    add('n_td', 'Thoracodorsal nerve', sd, [b['PC'], s(-13.4, 128.4, 4.6), s(-13.2, 122.0, 3.0), s(-12.4, 114.0, 2.4)], 0.08, 'nerve', roots=['C6', 'C7', 'C8'])
    add('n_ssc', 'Upper and lower subscapular nerves', sd, [b['PC'], s(-12.0, 130.4, 5.6), s(-13.6, 126.5, 4.8)], 0.06, 'nerve', roots=['C5', 'C6'])
    add('n_lp', 'Lateral pectoral nerve', sd, [b['LC'] * 0.5 + np.array(s(-10.6, 133.6, 9.0)) * 0.5, s(-10.0, 133.4, 11.5), s(-9.0, 130.5, 15.2)], 0.07, 'nerve', roots=['C5', 'C6', 'C7'])
    add('n_mp', 'Medial pectoral nerve', sd, [b['MC'], s(-11.6, 129.6, 11.2), s(-10.2, 127.0, 14.4)], 0.07, 'nerve', roots=['C8', 'T1'])
    add('n_mcf', 'Medial cutaneous nerve of forearm', sd, [b['MC']] + [q + np.array([sg * -0.6, 0, -0.3]) for q in mskpts('n_uln', sd, 1)[:2]] + [mskpts('n_uln', sd)[3] + np.array([sg * -0.9, 0, 0.9]), mskpts('n_uln', sd)[4] + np.array([sg * -0.5, 0, 0.9])], 0.06, 'nerve', roots=['C8', 'T1'])
    add('n_mca', 'Medial cutaneous nerve of arm', sd, [b['MC'], mskpts('n_uln', sd)[1] + np.array([sg * -0.9, 0.8, 0]), mskpts('n_uln', sd)[2] + np.array([sg * -1.0, 0.4, 0])], 0.05, 'nerve', roots=['T1'])
    add('n_icb', 'Intercostobrachial nerve (T2)', sd, [rib_path(2, sd)[-6], s(-13.2, 127.8, 6.4), mskpts('n_uln', sd)[1] + np.array([sg * -1.1, 2.5, 0.2])], 0.05, 'nerve', roots=['T2'])
    # ---------------- cervical plexus ----------------
    scm = body.find(P, 'sternocleidomastoid', sd).v; q = scm[np.abs(scm[:, 1] - 142.3) < 0.6]; erb = q[np.argmin(q[:, 2])] + np.array([sg * 0.3, 0, -0.2])
    add('cp_roots', 'Cervical plexus (C1 to C4)', sd, [SN('C2', sd), SN('C3', sd) + np.array([sg * 0.8, 0, 0.4]), erb], 0.1, 'plexus', roots=['C2', 'C3'])
    add('cp_c4', 'Cervical plexus (C1 to C4)', sd, [SN('C4', sd), erb], 0.1, 'plexus', roots=['C3', 'C4'])
    add('n_lo', 'Lesser occipital nerve (C2)', sd, [erb, erb + np.array([sg * 0.4, 3.0, -1.2]), toSkin(s(-4.8, 152.0, 4.6), [sg, 0, -0.6], 0.25)], 0.05, 'nerve', roots=['C2'])
    add('n_ga', 'Great auricular nerve (C2, C3)', sd, [erb, erb + np.array([sg * 0.6, 2.5, 1.2]), toSkin(s(-5.2, 148.2, 9.4), [sg, 0, 0.1], 0.25)], 0.06, 'nerve', roots=['C2', 'C3'])
    add('n_tc', 'Transverse cervical nerve (C2, C3)', sd, [erb, erb + np.array([sg * 0.3, -0.3, 2.0]), toSkin(s(-1.5, 141.5, 10.0), [sg * 0.25, 0, 1], 0.25)], 0.05, 'nerve', roots=['C2', 'C3'])
    for j, (x, z) in enumerate([(-3.0, 13.0), (-7.0, 11.5), (-12.0, 8.5)]):
        add('n_scl%d' % j, 'Supraclavicular nerves (C3, C4)', sd, [erb, erb * 0.5 + np.array(s(x, 136.5, z)) * 0.5 + np.array([0, 0.6, 0.6]), toSkin(s(x * 0.8, 133.0, z - 2), [sg * 0.2, 0.3, 1], 0.25)], 0.045, 'nerve', roots=['C3', 'C4'])
    go = toSkin(s(-2.4, 152.5, 3.0), [sg * 0.2, 0.3, -1], 0.3)
    add('n_go', 'Greater occipital nerve (C2 dorsal ramus)', sd, [FOR['C2' + sd]['f'], s(-1.8, 147.5, 4.0), s(-2.2, 149.5, 2.8), go, toSkin(s(-2.2, 157.0, 4.0), [sg * 0.2, 0.4, -1], 0.3)], 0.06, 'nerve', roots=['C2'])
    phr = mskpts('n_phr', sd)
    add('n_phr', 'Phrenic nerve (C3 to C5)', sd, [SN('C4', sd)] + phr[1:], 0.11, 'nerve', roots=['C3', 'C4', 'C5'])
    add('n_phr3', 'Phrenic nerve (C3 to C5)', sd, [SN('C3', sd), phr[0], phr[1]], 0.06, 'nerve', roots=['C3'])
    add('n_phr5', 'Phrenic nerve (C3 to C5)', sd, [SN('C5', sd), phr[1]], 0.06, 'nerve', roots=['C5'])
    add('n_acc_c', 'Spinal accessory nerve (CN XI)', sd, [s(-0.7, 141.5, 7.0), s(-0.9, 145.5, 7.1), s(-1.1, 149.0, 7.2), s(-3.0, 149.9, 7.6), s(-4.0, 147.0, 9.4), s(-5.5, 142.0, 7.0), s(-7.6, 137.2, 4.4), s(-6.0, 132.0, 1.0)], 0.08, 'cranial', cn=11)
    # ---------------- lumbar plexus ----------------
    fem = mskpts('n_fem', sd); obt = mskpts('n_obt', sd); lfc = mskpts('n_lfcn', sd)
    for r in ('L2', 'L3', 'L4'): add('lp_fem_' + r, 'Femoral nerve roots (L2 to L4)', sd, [SN(r, sd), fem[0] * 0.5 + fem[1] * 0.5 if r == 'L4' else fem[0]], 0.12, 'plexus', roots=[r])
    for r in ('L2', 'L3', 'L4'): add('lp_obt_' + r, 'Obturator nerve roots (L2 to L4)', sd, [SN(r, sd), obt[0] * 0.5 + obt[1] * 0.5 if r == 'L4' else obt[0]], 0.1, 'plexus', roots=[r])
    add('n_fem', 'Femoral nerve', sd, fem, 0.22, 'nerve', roots=['L2', 'L3', 'L4'])
    add('n_obt', 'Obturator nerve', sd, obt, 0.15, 'nerve', roots=['L2', 'L3', 'L4'])
    add('n_lfcn', 'Lateral femoral cutaneous nerve', sd, [SN('L2', sd)] + lfc[1:], 0.09, 'nerve', roots=['L2', 'L3'])
    add('n_saph', 'Saphenous nerve', sd, [fem[-1]] + mskpts('n_saph', sd), 0.09, 'nerve', roots=['L3', 'L4'], par='n_fem')
    l1 = SN('L1', sd)
    ihy = [l1, s(-6.4, 103.4, 7.4), s(-9.5, 101.0, 6.8), toSkin(s(-6, 95.5, 8.0), [sg, 0, 0.2], 1.6), toSkin(s(-4, 91.0, 8.0), [sg * 0.8, 0, 1], 1.4), toSkin(s(-2.5, 87.5, 8), [sg * 0.25, 0, 1], 1.2)]
    add('n_ihy', 'Iliohypogastric nerve (L1)', sd, ihy, 0.07, 'nerve', roots=['T12', 'L1'])
    iin = [l1, s(-6.3, 102.0, 7.9), s(-10.2, 98.5, 8.0), toSkin(s(-6, 92.5, 8.0), [sg, 0, 0.5], 1.8), s(-7.0, 87.6, 14.8), s(-4.0, 84.0, 15.3), s(-2.6, 81.4, 15.6), s(-3.0, 79.4, 14.3)]
    add('n_iin', 'Ilioinguinal nerve (L1)', sd, iin, 0.07, 'nerve', roots=['L1'])
    gf = [SN('L2', sd), s(-4.2, 99.0, 11.6), s(-5.6, 93.5, 12.8), s(-6.4, 88.6, 13.8)]
    add('n_gf', 'Genitofemoral nerve (L1, L2)', sd, gf, 0.07, 'nerve', roots=['L1', 'L2'])
    add('n_gf_g', 'Genital branch of genitofemoral', sd, [gf[-1], s(-6.8, 87.4, 14.6), s(-4.0, 84.0, 15.1), s(-2.4, 80.4, 15.0)], 0.05, 'nerve', roots=['L1', 'L2'], par='n_gf')
    add('n_gf_f', 'Femoral branch of genitofemoral', sd, [gf[-1], s(-8.2, 84.0, 15.3), toSkin(s(-7.5, 80.5, 10), [sg * 0.2, 0, 1], 0.4)], 0.05, 'nerve', roots=['L1', 'L2'], par='n_gf')
    # ---------------- sacral plexus ----------------
    PLX = s(-4.6, 86.4, 6.4); GSF = s(-7.0, 84.2, 4.3); SBT = s(-8.8, 80.4, 2.2)
    lst = [SN('L4', sd), SN('L5', sd), s(-3.8, 91.2, 8.6), s(-4.0, 88.6, 7.4), PLX]
    add('sp_lst', 'Lumbosacral trunk (L4, L5)', sd, lst[1:], 0.15, 'plexus', roots=['L4', 'L5'])
    add('sp_l4', 'Lumbosacral trunk (L4, L5)', sd, [lst[0], lst[2]], 0.1, 'plexus', roots=['L4'])
    for r in ('S1', 'S2', 'S3', 'S4'):
        add('sp_' + r, 'Sacral plexus root %s' % r, sd, [SN(r, sd), SN(r, sd) * 0.4 + PLX * 0.6 + np.array([0, 0, 0.2]), PLX], 0.13 if r != 'S4' else 0.08, 'plexus', roots=[r])
    sci = mskpts('n_sci', sd)
    add('n_sci', 'Sciatic nerve', sd, [PLX, GSF, SBT] + sci[3:], 0.32, 'nerve', roots=['L4', 'L5', 'S1', 'S2', 'S3'])
    tib = mskpts('n_tib', sd); cfn = mskpts('n_cfn', sd)
    add('n_tib', 'Tibial nerve', sd, tib[:-1], 0.24, 'nerve', roots=['L4', 'L5', 'S1', 'S2', 'S3'], par='n_sci')
    tb = tib[-2]; ft = tib[-1]
    add('n_mpl', 'Medial plantar nerve', sd, [tb, tb + np.array([sg * -0.3, -1.6, 2.0]), ft + np.array([sg * -0.2, 0, 0]), ft + np.array([sg * -0.3, -0.4, 4.5])], 0.1, 'nerve', roots=['L4', 'L5'], par='n_tib')
    add('n_lpl', 'Lateral plantar nerve', sd, [tb, tb + np.array([sg * 0.6, -1.9, 2.2]), body.landmark(body.find(P, 'fifth metatarsal bone', sd), sd, f=(0.4, 0.2, 0.5), o=(0, -0.6, 0))], 0.09, 'nerve', roots=['S1', 'S2'], par='n_tib')
    add('n_cfn', 'Common fibular (peroneal) nerve', sd, cfn, 0.19, 'nerve', roots=['L4', 'L5', 'S1', 'S2'], par='n_sci')
    add('n_dfn', 'Deep fibular nerve', sd, mskpts('n_dfn', sd), 0.12, 'nerve', roots=['L4', 'L5'], par='n_cfn')
    add('n_sfn', 'Superficial fibular nerve', sd, mskpts('n_sfn', sd), 0.11, 'nerve', roots=['L5', 'S1'], par='n_cfn')
    add('n_sur', 'Sural nerve', sd, mskpts('n_sur', sd), 0.09, 'nerve', roots=['S1', 'S2'], par='n_tib')
    add('n_sgl', 'Superior gluteal nerve', sd, [PLX, s(-6.6, 87.8, 5.2), s(-10.0, 89.0, 4.0), s(-12.6, 87.0, 6.4)], 0.1, 'nerve', roots=['L4', 'L5', 'S1'])
    add('n_igl', 'Inferior gluteal nerve', sd, [PLX, s(-7.0, 83.6, 3.9), s(-8.6, 82.6, 1.6), s(-9.5, 81.0, 0.6)], 0.1, 'nerve', roots=['L5', 'S1', 'S2'])
    pf = [PLX + np.array([sg * 0.3, -0.4, -0.3]), GSF + np.array([0, -0.4, -0.5]), SBT + np.array([sg * -0.3, 0, -0.9])]
    pf += [toSkin(q + np.array([0, 0, 0.4]), [0, 0, -1], 0.5) for q in sci[3:5]] + [toSkin(tib[1], [0, 0, -1], 0.5)]
    add('n_pfc', 'Posterior femoral cutaneous nerve', sd, pf, 0.07, 'nerve', roots=['S1', 'S2', 'S3'])
    add('n_pud', 'Pudendal nerve', sd, [SN('S3', sd) * 0.5 + PLX * 0.5, s(-5.6, 83.6, 4.6), s(-4.9, 82.0, 4.2), s(-4.6, 80.8, 5.6), s(-4.2, 78.6, 7.2), s(-2.2, 77.4, 9.8), s(-0.9, 78.0, 13.0), s(-0.6, 80.6, 15.4)], 0.08, 'nerve', roots=['S2', 'S3', 'S4'])
    add('n_ir', 'Inferior rectal nerve', sd, [s(-4.4, 79.6, 6.4), s(-2.6, 78.6, 5.4), s(-1.0, 78.4, 4.6)], 0.05, 'nerve', roots=['S3', 'S4'], par='n_pud')
    add('n_psp', 'Pelvic splanchnic nerves (S2 to S4, parasympathetic)', sd, [SN('S3', sd), s(-3.0, 84.0, 7.4), s(-2.0, 82.4, 10.2)], 0.05, 'auto', roots=['S2', 'S3', 'S4'])
# ---------------- sympathetic trunk ----------------
for sd in 'RL':
    sg = -1 if sd == 'R' else 1; s = lambda x, y, z: S(sd, x, y, z); pts = [s(-2.3, 146.8, 10.2)]
    for nm in LVN[2:]:
        d = D.get(nm)
        if not d: continue
        reg = 'C' if 'cervical' in nm else 'T' if 'thoracic' in nm else 'L'
        if reg == 'C': pts.append(np.array([sg * 2.3, d['y'], d['zf'] - 0.2]))
        elif reg == 'T': pts.append(np.array([sg * (d['xw'] / 2 + 0.35), d['y'], (d['zf'] + d['zb']) / 2 - 0.4]))
        else: pts.append(np.array([sg * (d['xw'] / 2 - 0.2), d['y'], d['zf'] - 0.9]))
    pts += [s(-1.0, 89.5, 8.6), s(-0.9, 87.0, 5.4), s(-0.6, 84.6, 3.2), s(0, 82.6, 2.6)]
    add('symp', 'Sympathetic trunk', sd, pts, 0.06, 'auto')
    add('symp_eye', 'Sympathetic pathway to the eye (Horner pathway)', sd, [s(-2.3, 146.8, 10.2), s(-2.6, 149.4, 9.8), s(-2.4, 151.2, 10.4), s(-1.7, 152.6, 11.4), s(-2.4, 153.0, 13.4), s(-2.9, 152.8, 14.6)], 0.04, 'auto')
# ---------------- cranial nerves ----------------
CN = {
 1: ('Olfactory nerve (I)', [(-0.4, 152.9, 15.0), (-0.5, 153.9, 14.6), (-0.8, 154.1, 12.8), (-1.0, 154.3, 11.4)], 0.09),
 3: ('Oculomotor nerve (III)', [(-0.5, 154.3, 10.3), (-1.0, 154.0, 10.9), (-1.6, 153.5, 11.7), (-2.3, 153.2, 13.3), (-2.9, 153.3, 14.4)], 0.07),
 4: ('Trochlear nerve (IV)', [(-0.4, 154.6, 7.9), (-1.4, 154.4, 8.6), (-1.8, 154.0, 10.0), (-1.8, 153.6, 11.5), (-2.4, 153.5, 13.3), (-2.3, 153.9, 14.8)], 0.04),
 5: ('Trigeminal nerve (V)', [(-1.9, 152.4, 9.3), (-2.4, 152.2, 10.1), (-2.7, 152.0, 10.7)], 0.13),
 6: ('Abducens nerve (VI)', [(-0.4, 151.3, 10.0), (-0.6, 152.6, 10.9), (-1.4, 153.0, 11.6), (-2.4, 153.0, 13.3), (-3.9, 152.7, 14.5)], 0.045),
 7: ('Facial nerve (VII)', [(-1.6, 151.5, 8.8), (-3.1, 151.6, 8.9), (-3.8, 151.7, 9.4), (-4.5, 151.0, 8.6), (-4.5, 149.8, 8.4), (-5.2, 148.8, 10.0)], 0.08),
 8: ('Vestibulocochlear nerve (VIII)', [(-1.6, 151.3, 8.6), (-3.2, 151.4, 8.6), (-4.0, 151.4, 8.7)], 0.08),
 9: ('Glossopharyngeal nerve (IX)', [(-1.1, 150.6, 8.3), (-3.0, 150.0, 7.9), (-3.2, 148.4, 9.4), (-2.4, 147.3, 11.6), (-1.4, 147.3, 12.8)], 0.06),
 10: ('Vagus nerve (X)', [(-1.0, 150.2, 8.2), (-3.0, 149.8, 7.7), (-2.8, 146.0, 9.4), (-2.7, 141.0, 9.4), (-2.8, 136.4, 9.7), (-2.6, 133.5, 9.4), (-2.3, 127.5, 7.2), (-1.4, 121.0, 6.0), (-0.9, 114.0, 7.0), (-0.6, 111.0, 8.8), (-0.4, 107.0, 10.0)], 0.09),
 12: ('Hypoglossal nerve (XII)', [(-0.6, 149.6, 9.0), (-2.0, 149.2, 8.0), (-3.0, 147.4, 9.4), (-2.9, 146.0, 11.0), (-2.0, 145.7, 12.8), (-1.2, 146.6, 14.4)], 0.07)}
for sd in 'RL':
    s = lambda x, y, z: S(sd, x, y, z)
    for n, (nm, pts, r) in CN.items(): add('cn%d' % n, nm, sd, [s(*p) for p in pts], r, 'cranial', cn=n)
    g = s(-2.7, 152.0, 10.7)
    add('cn5_1', 'Ophthalmic division V1', sd, [g, s(-2.0, 153.0, 11.8), s(-2.4, 153.4, 13.4), s(-2.3, 154.0, 15.0), s(-2.4, 154.7, 16.9), toSkin(s(-2.2, 158.6, 12), [0, 0.1, 1], 0.3)], 0.06, 'cranial', cn=5, div=1)
    add('cn5_2', 'Maxillary division V2', sd, [g, s(-2.4, 151.6, 12.0), s(-2.8, 151.3, 13.6), s(-2.8, 151.1, 15.6), s(-2.9, 151.0, 16.9), toSkin(s(-3.2, 150.0, 14), [-0.1 if sd == 'R' else 0.1, 0, 1], 0.3)], 0.07, 'cranial', cn=5, div=2)
    add('cn5_3', 'Mandibular division V3', sd, [g, s(-2.9, 151.1, 11.0), s(-3.4, 149.6, 11.7), s(-3.6, 147.5, 12.8), s(-2.9, 146.2, 15.2), s(-2.1, 145.8, 16.6), toSkin(s(-1.6, 145.0, 14), [0, -0.1, 1], 0.3)], 0.08, 'cranial', cn=5, div=3)
    add('cn5_3l', 'Lingual nerve (V3)', sd, [s(-3.4, 149.6, 11.7), s(-2.8, 147.6, 13.0), s(-1.6, 147.0, 14.6)], 0.05, 'cranial', cn=5, div=3)
    add('cn5_3a', 'Auriculotemporal nerve (V3)', sd, [s(-3.4, 149.6, 11.7), s(-4.8, 150.6, 10.4), toSkin(s(-5.0, 153.5, 10.2), [-1 if sd == 'R' else 1, 0.1, 0], 0.3)], 0.04, 'cranial', cn=5, div=3)
    pa = s(-5.2, 148.8, 10.0)
    for nm, e in [('Temporal branch', (-6.0, 154.4, 13.6)), ('Zygomatic branch', (-5.4, 152.0, 15.8)), ('Buccal branch', (-4.4, 149.6, 17.0)), ('Marginal mandibular branch', (-3.8, 146.0, 15.6)), ('Cervical branch', (-4.2, 143.4, 12.6))]:
        e = toSkin(s(*e) * np.array([0.7, 1, 0.7]), np.array(s(*e)) - np.array(s(*e)) * np.array([0.7, 1, 0.7]), 0.35)
        add('cn7_' + nm.split()[0].lower(), 'Facial nerve: ' + nm.lower(), sd, [pa, pa * 0.45 + e * 0.55 + np.array([0, 0, 0.3]), e], 0.045, 'cranial', cn=7)
exec(open("extra.py").read())
OPT = None
json.dump(dict(cord=cord, dura=dura, filum=filum, seg=SEG, conusY=round(conusY, 2), duraEnd=round(duraEnd, 2), nerves=OUT,
               foramina={k: R(v['f']) for k, v in FOR.items()}, canal=[R([0, y, float(canalZ(y))]) for y in np.linspace(150, 82.5, 50)]),
          open('../nerves.json', 'w'), separators=(',', ':'))
print('nerves', len(OUT), 'conus', round(conusY, 1), 'dura end', round(duraEnd, 1))
