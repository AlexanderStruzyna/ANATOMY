# Labels every skin vertex with its dermatome and its cutaneous (peripheral) nerve, from limb coordinates
# measured on the real skeleton. Classic maps (ASIA key points, Keegan & Garrett / Foerster, Gray's cutaneous fields).
import numpy as np, body
from scipy.spatial import cKDTree
DERM = ['C2','C3','C4','C5','C6','C7','C8','T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12','L1','L2','L3','L4','L5','S1','S2','S3','S4-5','V1','V2','V3']
CUT = ['V1 ophthalmic','V2 maxillary','V3 mandibular','Greater occipital','Lesser occipital','Great auricular','Transverse cervical','Supraclavicular',
       'Axillary (superior lateral cutaneous of arm)','Radial (inferior lateral cutaneous of arm)','Radial (posterior cutaneous of arm)','Intercostobrachial',
       'Medial cutaneous nerve of arm','Musculocutaneous (lateral cutaneous of forearm)','Medial cutaneous nerve of forearm','Radial (posterior cutaneous of forearm)',
       'Superficial radial','Median','Ulnar','Dorsal rami (back)','Intercostal (lateral branch)','Intercostal (anterior branch)','Iliohypogastric','Ilioinguinal','Genitofemoral',
       'Lateral femoral cutaneous','Femoral (anterior cutaneous)','Obturator','Posterior femoral cutaneous','Saphenous','Lateral sural cutaneous (common fibular)',
       'Superficial fibular','Deep fibular','Sural','Tibial (medial calcaneal)','Medial plantar','Lateral plantar','Cluneal nerves','Pudendal']
CI = {n: i for i, n in enumerate(CUT)}; DI = {n: i for i, n in enumerate(DERM)}
ARM = ['humerus','radius','ulna']; HAND = None
def region_of(base):
    if base in ('humerus', 'radius', 'ulna'): return 'arm'
    if any(k in base for k in ['metacarpal', 'finger', 'thumb', 'capitate', 'hamate', 'lunate', 'pisiform', 'scaphoid', 'trapezium', 'trapezoid', 'triquetral']): return 'hand'
    if base in ('femur', 'patella', 'tibia', 'fibula'): return 'leg'
    if any(k in base for k in ['metatarsal', 'toe', 'calcaneus', 'talus', 'cuboid', 'cuneiform', 'navicular', 'sesamoid of foot', 'sesamoid bone of foot']): return 'foot'
    if base in ('hip bone', 'sacrum') or 'coccy' in base: return 'pelvis'
    if any(k in base for k in ['frontal', 'occipital', 'parietal', 'temporal', 'sphenoid', 'ethmoid', 'mandible', 'maxilla', 'zygomatic', 'nasal', 'lacrimal', 'palatine', 'vomer', 'concha', 'hyoid', 'atlas', 'axis', 'cervical']): return 'head'
    return 'trunk'
def digit(base):
    for k, d in [('thumb', 1), ('first metacarpal', 1), ('trapezium', 1), ('scaphoid', 1), ('index', 2), ('second metacarpal', 2), ('trapezoid', 2), ('middle finger', 3), ('third metacarpal', 3), ('capitate', 3), ('lunate', 3),
                 ('ring', 4), ('fourth metacarpal', 4), ('little', 5), ('fifth metacarpal', 5), ('hamate', 5), ('triquetral', 5), ('pisiform', 5),
                 ('big toe', 1), ('first metatarsal', 1), ('medial cuneiform', 1), ('navicular', 1), ('second toe', 2), ('second metatarsal', 2), ('intermediate cuneiform', 2), ('third toe', 3), ('third metatarsal', 3), ('lateral cuneiform', 3),
                 ('fourth toe', 4), ('fourth metatarsal', 4), ('cuboid', 5), ('little toe', 5), ('fifth metatarsal', 5), ('calcaneus', 6), ('talus', 7)]:
        if k in base: return d
    return 0
def seg_coords(v, pts):
    """Arc position s (0 at pts[0], 1 at pts[1], ...) and the closest point on the polyline."""
    best = np.full(len(v), 1e9); S = np.zeros(len(v)); C = np.zeros_like(v); A = np.zeros_like(v)
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]; ab = b - a; L2 = ab @ ab
        t = np.clip(((v - a) @ ab) / L2, 0, 1); q = a + t[:, None] * ab; d = ((v - q) ** 2).sum(1)
        m = d < best; best[m] = d[m]; S[m] = i + t[m]; C[m] = q[m]; A[m] = ab / np.sqrt(L2)
    return S, C, A
def phi(v, C, A, lat):
    """Angle around the limb axis: 0 anterior, +90 lateral, 180 posterior, -90 medial."""
    r = v - C; r = r - (r * A).sum(1)[:, None] * A
    ant = np.array([0, 0, 1.0]); an = ant - (A @ ant)[:, None] * A; an /= np.linalg.norm(an, axis=1)[:, None]
    ln = np.cross(A, an); ln *= np.sign((ln * lat).sum(1))[:, None]
    return np.degrees(np.arctan2((r * ln).sum(1), (r * an).sum(1)))
def label(P, canal_info):
    skin = body.find(P, 'skin', 'M'); v = skin.v; n = len(v)
    bones = [p for p in P if p.c == 'bone']
    bv = np.vstack([p.v for p in bones]); bi = np.concatenate([[i] * len(p.v) for i, p in enumerate(bones)])
    t = cKDTree(bv); d, ix = t.query(v); nb = [bones[i] for i in bi[ix]]
    reg = np.array([region_of(p.base) for p in nb]); side = np.array([p.side for p in nb]); side = np.where(side == 'M', np.where(v[:, 0] < 0, 'R', 'L'), side)
    bp = bv[ix]
    D = np.full(n, -1); Cn = np.full(n, -1); DST = np.zeros(n)
    L = lambda nm, sd: body.find(P, nm, sd)
    # ---------------- upper limb ----------------
    for sd in 'RL':
        sg = -1 if sd == 'R' else 1; lat = np.array([sg, 0, 0.0])
        hum, rad, uln = L('humerus', sd), L('radius', sd), L('ulna', sd)
        sh = hum.v[hum.v[:, 1] > hum.v[:, 1].max() - 2.5].mean(0)
        el = hum.v[hum.v[:, 1] < hum.v[:, 1].min() + 1.5].mean(0)
        wr = np.vstack([rad.v[rad.v[:, 1] < rad.v[:, 1].min() + 1.2], uln.v[uln.v[:, 1] < uln.v[:, 1].min() + 1.2]]).mean(0)
        mc3 = L('third metacarpal bone', sd).v; mcp = mc3[mc3[:, 1] < mc3[:, 1].min() + 0.8].mean(0)
        tip = L('distal phalanx of middle finger', sd).v.mean(0)
        m = ((reg == 'arm') | (reg == 'hand')) & (side == sd)
        s, C, A = seg_coords(v[m], np.array([sh, el, wr, mcp, tip])); f = phi(v[m], C, A, lat)
        dd = np.full(m.sum(), -1); cc = np.full(m.sum(), -1)
        lateral = (f > -30) & (f < 160)
        arm = s < 1; dd[arm & lateral] = DI['C5']; dd[arm & ~lateral & (s < 0.45)] = DI['T2']; dd[arm & ~lateral & (s >= 0.45)] = DI['T1']
        cc[arm & (s < 0.55) & (f > -10) & (f < 170)] = CI['Axillary (superior lateral cutaneous of arm)']
        cc[arm & (s >= 0.55) & (f > 15) & (f < 130)] = CI['Radial (inferior lateral cutaneous of arm)']
        cc[arm & ((f >= 130) | (f < -140)) & (cc < 0)] = CI['Radial (posterior cutaneous of arm)']
        cc[arm & (cc < 0) & (s < 0.35)] = CI['Intercostobrachial']; cc[arm & (cc < 0)] = CI['Medial cutaneous nerve of arm']
        fa = (s >= 1) & (s < 2)
        dd[fa & (f > -15) & (f < 150)] = DI['C6']; dd[fa & ((f >= 150) | (f < -165))] = DI['C7']
        dd[fa & (f <= -15) & (f >= -165) & (s < 1.45)] = DI['T1']; dd[fa & (f <= -15) & (f >= -165) & (s >= 1.45)] = DI['C8']
        cc[fa & (f > -20) & (f < 115)] = CI['Musculocutaneous (lateral cutaneous of forearm)']
        cc[fa & ((f >= 115) | (f < -155))] = CI['Radial (posterior cutaneous of forearm)']
        cc[fa & (cc < 0)] = CI['Medial cutaneous nerve of forearm']
        # hand: by digit, palmar or dorsal
        hm = (s >= 2) | (reg[m] == 'hand')
        idx = np.where(m)[0][hm]; dg = np.array([digit(nb[i].base) for i in idx])
        dd[hm] = np.select([dg == 1, dg == 2, dg == 3, dg >= 4], [DI['C6'], DI['C6'], DI['C7'], DI['C8']], DI['C7'])
        # palmar side: toward the palm centre (front of the metacarpals)
        mcs = np.vstack([L('%s metacarpal bone' % k, sd).v for k in ['second', 'third', 'fourth', 'fifth']]); pc = mcs.mean(0) + np.array([0, 0, 2.0])
        off = v[idx] - bp[idx]; tow = pc - bp[idx]
        isMC = np.array(['metacarpal' in nb[i].base or nb[i].base in ('capitate', 'hamate', 'lunate', 'pisiform', 'scaphoid', 'trapezium', 'trapezoid', 'triquetral') for i in idx])
        palm = np.where(isMC, off[:, 2] > 0, (off * tow).sum(1) > 0)
        ring = dg == 4; rc = np.array([nb[i].v.mean(0) for i in idx])
        ringLat = ring & ((v[idx, 0] - rc[:, 0]) * sg > 0)          # half of the ring finger toward the thumb
        distal = np.array(['distal' in nb[i].base or 'middle phalanx' in nb[i].base for i in idx])
        medSide = (dg >= 1) & (dg <= 3) | ringLat
        hc = np.where(medSide & palm, CI['Median'], -1)
        hc = np.where(medSide & ~palm, np.where(distal & (dg >= 2), CI['Median'], CI['Superficial radial']), hc)
        hc = np.where(~medSide, CI['Ulnar'], hc)
        cc[hm] = hc
        D[np.where(m)[0]] = dd; Cn[np.where(m)[0]] = cc; DST[np.where(m)[0]] = np.clip(s / 4.0, 0, 1)
    # ---------------- lower limb ----------------
    for sd in 'RL':
        sg = -1 if sd == 'R' else 1; lat = np.array([sg, 0, 0.0])
        fe, ti = L('femur', sd), L('tibia', sd)
        hip = fe.v[fe.v[:, 1] > fe.v[:, 1].max() - 2.5]; hip = hip[np.argsort(hip[:, 0] * sg)[:len(hip) // 2]].mean(0)   # medial half of the top = femoral head
        kn = fe.v[fe.v[:, 1] < fe.v[:, 1].min() + 1.5].mean(0)
        an = ti.v[ti.v[:, 1] < ti.v[:, 1].min() + 1.0].mean(0)
        toe = L('proximal phalanx of third toe', sd).v.mean(0)
        m = ((reg == 'leg') | (reg == 'foot')) & (side == sd)
        s, C, A = seg_coords(v[m], np.array([hip, kn, an, toe])); f = phi(v[m], C, A, lat)
        dd = np.full(m.sum(), -1); cc = np.full(m.sum(), -1)
        th = s < 1; post = (f >= 140) | (f <= -130)
        dd[th & ~post] = np.where(s[th & ~post] < 0.12, np.where(f[th & ~post] < 40, DI['L1'], DI['L2']), np.where(s[th & ~post] < 0.6, DI['L2'], DI['L3']))
        dd[th & post] = DI['S2']
        cc[th & (f >= 55) & (f < 140) & (s < 0.8)] = CI['Lateral femoral cutaneous']
        cc[th & (f > -130) & (f <= -60) & (s >= 0.3) & (s < 0.8)] = CI['Obturator']
        cc[th & post] = CI['Posterior femoral cutaneous']
        cc[th & (s < 0.1) & (f > -100) & (f < -40)] = CI['Ilioinguinal']
        cc[th & (s < 0.1) & (f >= -40) & (f < 30)] = CI['Genitofemoral']
        cc[th & (cc < 0)] = CI['Femoral (anterior cutaneous)']
        kn_ = (s >= 0.9) & (s < 1.1) & ~post
        dd[kn_ & (f < 60)] = np.where(s[kn_ & (f < 60)] < 1.0, DI['L3'], DI['L4'])
        lg = (s >= 1) & (s < 2)
        dd[lg & (f >= -150) & (f < -5)] = DI['L4']; dd[lg & (f >= -5) & (f < 120)] = DI['L5']; dd[lg & (f >= 120) & (f < 165)] = DI['S1']
        pc_ = lg & ((f >= 165) | (f < -150)); dd[pc_] = np.where(s[pc_] < 1.6, DI['S2'], DI['S1'])
        cc[lg & (f >= -160) & (f < -20)] = CI['Saphenous']
        al = lg & (f >= -20) & (f < 110); cc[al] = np.where(s[al] < 1.35, CI['Lateral sural cutaneous (common fibular)'], CI['Superficial fibular'])
        pl = lg & ((f >= 110) | (f < -160)); cc[pl] = np.where(s[pl] < 1.35, np.where(np.abs(f[pl]) > 165, CI['Posterior femoral cutaneous'], CI['Lateral sural cutaneous (common fibular)']), CI['Sural'])
        # foot
        fm = (s >= 2) | (reg[m] == 'foot'); idx = np.where(m)[0][fm]
        dg = np.array([digit(nb[i].base) for i in idx]); off = v[idx] - bp[idx]
        plantar = off[:, 1] < -0.45 * np.linalg.norm(off, axis=1)
        tib, fib = L('tibia', sd), L('fibula', sd)
        mm_ = tib.v[tib.v[:, 1] < tib.v[:, 1].min() + 1.5]; mm_ = mm_[np.argmax(mm_[:, 0] * -sg)]
        lm_ = fib.v[np.argmin(fib.v[:, 1])]
        nearMM = np.linalg.norm(v[idx] - mm_, axis=1) < 2.2; nearLM = np.linalg.norm(v[idx] - lm_, axis=1) < 2.2
        medEdge = (dg == 1) & ((v[idx, 0] - bp[idx, 0]) * -sg > 0.2) & ~plantar
        fd = np.where(plantar, np.where((dg >= 1) & (dg <= 3), DI['L5'], DI['S1']), np.where(dg == 5, DI['S1'], DI['L5']))
        fd = np.where(dg == 6, DI['S1'], fd); fd = np.where(medEdge & (np.array(['toe' not in nb[i].base for i in idx])), DI['L4'], fd)
        fd = np.where(nearMM, DI['L4'], fd); fd = np.where(nearLM, DI['S1'], fd)
        web = ~plantar & ((dg == 1) | (dg == 2)) & np.array(['phalanx' in nb[i].base or 'first metatarsal' in nb[i].base or 'second metatarsal' in nb[i].base for i in idx])
        web = web & (((dg == 1) & ((v[idx, 0] - bp[idx, 0]) * sg > -0.1)) | ((dg == 2) & ((v[idx, 0] - bp[idx, 0]) * sg < 0.1)))
        web = web & np.array([('metatarsal' not in nb[i].base) or True for i in idx])
        fc = np.where(plantar, np.where(dg == 6, CI['Tibial (medial calcaneal)'], np.where((dg >= 1) & (dg <= 3), CI['Medial plantar'], CI['Lateral plantar'])),
                      np.where(dg == 5, CI['Sural'], np.where(dg == 6, CI['Sural'], CI['Superficial fibular'])))
        fc = np.where(web, CI['Deep fibular'], fc); fc = np.where(medEdge | nearMM, CI['Saphenous'], fc); fc = np.where(nearLM, CI['Sural'], fc)
        heelPost = (dg == 6) & (off[:, 2] < -0.3)
        fc = np.where(heelPost & ((v[idx, 0] - bp[idx, 0]) * -sg > 0), CI['Tibial (medial calcaneal)'], fc)
        dd[fm] = fd; cc[fm] = fc
        D[np.where(m)[0]] = dd; Cn[np.where(m)[0]] = cc; DST[np.where(m)[0]] = np.clip(s / 3.0, 0, 1) * 0.996 + 0.004
    # ---------------- trunk, pelvis and neck: segmental bands that slope down toward the front ----------------
    sp = canal_info['spinous']; ys = lambda k: sp[k][1]
    ant = {'C3': 140.0, 'C4': 134.0, 'T2': 129.5, 'T3': 125.5, 'T4': 121.5, 'T5': 119.6, 'T6': 117.8, 'T7': 115.5, 'T8': 112.5, 'T9': 109.0, 'T10': 103.5, 'T11': 98.5, 'T12': 92.0, 'L1': 85.0}
    post = {'C3': 146.5, 'C4': 142.0, 'T2': ys('T2') + 0.5, 'T3': ys('T3'), 'T4': ys('T4'), 'T5': ys('T5'), 'T6': ys('T6'), 'T7': ys('T7'), 'T8': ys('T8'), 'T9': ys('T9'),
            'T10': ys('T10'), 'T11': ys('T11'), 'T12': ys('T12'), 'L1': ys('L1'), 'L2': ys('L2'), 'L3': ys('L3') - 1.5}
    ant['L2'] = 80; ant['L3'] = 76
    keys = ['C3', 'C4', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3']
    m = (D < 0) & np.isin(reg, ['trunk', 'pelvis', 'head', 'arm', 'hand', 'leg', 'foot'])
    m = (D < 0)
    th = np.arctan2(v[:, 0], -(v[:, 2] - 8.0)); w = (1 - np.cos(th)) / 2       # 0 back midline .. 1 front midline
    Yk = np.array([[post[k] + (ant[k] - post[k]) * ww for k in keys] for ww in w[m]])
    y = v[m, 1]; lv = np.full(len(y), -1)
    for j in range(len(keys)):
        hi = Yk[:, j - 1] if j > 0 else np.full(len(y), 999); lo = Yk[:, j + 1] if j + 1 < len(keys) else np.full(len(y), -999)
        sel = (y <= (hi + Yk[:, j]) / 2) & (y > (lo + Yk[:, j]) / 2); lv[sel] = DI[keys[j]]
    lv[y > (Yk[:, 0] + 999) / 2] = DI['C3']
    D[np.where(m)[0]] = lv
    tm = np.where(m)[0]; wt = w[m]
    lvn = np.array([DERM[i] for i in lv])
    cc = np.where(wt < 0.22, CI['Dorsal rami (back)'], np.where(wt < 0.62, CI['Intercostal (lateral branch)'], CI['Intercostal (anterior branch)']))
    cc = np.where(np.isin(lvn, ['C3', 'C4']), CI['Supraclavicular'], cc)
    cc = np.where((lvn == 'C3') & (wt > 0.5), CI['Transverse cervical'], cc)
    cc = np.where((lvn == 'L1') & (wt >= 0.22), np.where(wt > 0.75, CI['Ilioinguinal'], CI['Iliohypogastric']), cc)
    Cn[tm] = cc
    # buttock and perineum (pelvic region, behind the hip joint or between the thighs)
    pm = (reg == 'pelvis') & (v[:, 2] < 6.5) & (v[:, 1] < 93)
    dx = np.abs(v[:, 0])
    D[pm] = np.where(v[pm, 1] > 88.5, DI['L2'], np.where(dx[pm] < 4.0, DI['S3'], DI['S2']))
    Cn[pm] = np.where(v[pm, 1] > 88.5, CI['Cluneal nerves'], np.where(dx[pm] < 4.0, CI['Cluneal nerves'], CI['Posterior femoral cutaneous']))
    per = (dx < 3.2) & (v[:, 1] < 83) & (v[:, 1] > 70) & (v[:, 2] > -1) & (v[:, 2] < 14)
    D[per] = np.where(v[per, 2] < 6.0, DI['S4-5'], np.where(v[per, 2] < 10.0, DI['S3'], DI['L1']))
    Cn[per] = np.where(v[per, 2] < 10.0, CI['Pudendal'], CI['Ilioinguinal'])
    # ---------------- head and neck ----------------
    Ye, Ym, Zear, Ychin = 152.7, 147.6, 8.6, 144.0
    hm = (v[:, 1] > Ychin - 0.5) & (dx < 10) & ~((reg == 'arm') | (reg == 'hand'))
    hv = v[hm]; z = hv[:, 2]; yy = hv[:, 1]; ax = np.abs(hv[:, 0])
    dh = np.full(len(hv), DI['C3']); ch = np.full(len(hv), CI['Transverse cervical'])
    back = z < Zear - 0.6
    occ = back & (yy > 148.0); dh[occ] = DI['C2']; ch[occ] = CI['Greater occipital']
    lo_occ = back & (yy > 148.0) & (ax > 4.3) & (yy < 154); ch[lo_occ] = CI['Lesser occipital']
    neckB = back & (yy <= 148.0); dh[neckB] = DI['C3']; ch[neckB] = CI['Dorsal rami (back)']
    face = ~back & (yy > Ychin + 0.4)
    v1 = face & (yy > Ye + 0.7); v2 = face & (yy <= Ye + 0.7) & (yy > Ym + 0.3); v3 = face & (yy <= Ym + 0.3)
    nose = face & (ax < 1.0) & (yy > 149.6) & (z > 16.5); v1 = v1 | nose; v2 = v2 & ~nose
    temple = face & (ax > 5.3) & (z < Zear + 2.6) & (yy < Ye + 3.0) & (yy > Ym)
    angle = face & (yy < Ym + 0.3) & (z < Zear + 3.2) & (ax > 3.5)
    ear = face & (z < Zear + 1.0) & (yy > 149) & (yy < 154.5) & (ax > 5.5)
    dh[v1] = DI['V1']; ch[v1] = CI['V1 ophthalmic']; dh[v2] = DI['V2']; ch[v2] = CI['V2 maxillary']; dh[v3] = DI['V3']; ch[v3] = CI['V3 mandibular']
    dh[temple & ~v1] = DI['V3']; ch[temple & ~v1] = CI['V3 mandibular']
    dh[angle] = DI['C2']; ch[angle] = CI['Great auricular']; dh[ear] = DI['C2']; ch[ear] = CI['Great auricular']
    under = ~back & (yy <= Ychin + 0.4); dh[under] = DI['C3']; ch[under] = CI['Transverse cervical']
    D[np.where(hm)[0]] = dh; Cn[np.where(hm)[0]] = ch
    D[D < 0] = DI['T6']; Cn[Cn < 0] = CI['Intercostal (lateral branch)']
    # distal index: arms 1..127 (shoulder to fingertip), legs 128..255 (hip to toes), 0 elsewhere
    isLeg = np.isin(reg, ['leg', 'foot']) & (DST > 0); isArm = np.isin(reg, ['arm', 'hand']) & (DST > 0)
    DI8 = np.where(isArm, 1 + np.round(DST * 126), np.where(isLeg, 128 + np.round(DST * 127), 0))
    return D.astype(np.uint8), Cn.astype(np.uint8), DI8.astype(np.uint8)
