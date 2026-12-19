# Round 4 additions (2026-12-19): more named nerves, muscular branches, cutaneous branches and autonomic structures,
# appended to ../nerves.json without re-running gen.py. Safe to re-run: it first removes everything it added before
# (items marked x2). Anchors are the existing traced nerves, BodyParts3D muscle centroids and the skin surface.
#   python3 extra2.py        (needs numpy and trimesh; reads ../../musculoskeletal/body.bin through body.py)
import json, numpy as np, trimesh, body
P = body.load()
SKIN = body.find(P, 'skin', 'M'); SKM = trimesh.Trimesh(SKIN.v, SKIN.f, process=False)
D = json.load(open('../nerves.json')); D['nerves'] = [n for n in D['nerves'] if not n.get('x2')]
NB = {n['k']: n for n in D['nerves']}
OUT = []
def R(a): return [round(float(x), 2) for x in a]
def S(sd, x, y, z): return np.array([x if sd == 'R' else -x, y, z], float)
def NP(k): return [np.array(p, float) for p in NB[k]['pts']]
def along(pts, t):
    pts = np.array(pts, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; x = t * d[-1]
    i = int(min(max(np.searchsorted(d, x, side='right') - 1, 0), len(pts) - 2)); f = (x - d[i]) / max(1e-9, d[i + 1] - d[i])
    return pts[i] * (1 - f) + pts[i + 1] * f
def toSkin(p, d, depth=0.22):
    p = np.asarray(p, float); d = np.asarray(d, float); d /= np.linalg.norm(d)
    loc, _, _ = SKM.ray.intersects_location(np.array([p]), np.array([d]))
    if not len(loc): return p
    h = loc[np.argmin(np.linalg.norm(loc - p, axis=1))]
    return h - d * depth
def front(x, y, depth=0.3):   # outermost skin in front (the skin mesh has inner shells, so cast from outside)
    loc, _, _ = SKM.ray.intersects_location(np.array([[x, y, 60.0]]), np.array([[0, 0, -1.0]]))
    return np.array([x, y, loc[:, 2].max() - depth]) if len(loc) else None
def cent(name, sd):
    p = body.find(P, name, sd)
    return None if p is None else p.v.mean(0)
def add(k, n, sd, pts, r, g, **kw):
    OUT.append(dict(k=k + ('' if sd == 'M' else '_' + sd), n=n, side=sd, pts=[R(p) for p in pts], r=r, g=g, x2=1, **kw))
def mb(k, n, sd, trunk, t, muscle, roots, par, frac=0.7, r=0.04):
    c = cent(muscle, sd)
    if c is None: print('  no muscle', muscle); return
    a = along(trunk, t); add(k, n, sd, [a, a + (c - a) * 0.45, a + (c - a) * frac], r, 'nerve', roots=roots, par=par, mb=1)

for sd in 'RL':
    dv = lambda x, y, z: S(sd, x, y, z); out = dv(-1, 0, 0)   # lateral direction on this side
    rad, pin, ain, med, uln, musc, ax, ss = NP('n_rad_' + sd), NP('n_pin_' + sd), NP('n_ain_' + sd), NP('n_med_' + sd), NP('n_uln_' + sd), NP('n_musc_' + sd), NP('n_ax_' + sd), NP('n_ss_' + sd)
    tib, dfn, sfn, fem, obt, lpl, mpl, sur = NP('n_tib_' + sd), NP('n_dfn_' + sd), NP('n_sfn_' + sd), NP('n_fem_' + sd), NP('n_obt_' + sd), NP('n_lpl_' + sd), NP('n_mpl_' + sd), NP('n_sur_' + sd)
    # ---------------- head ----------------
    v3 = NP('cn5_3_' + sd); mn = NP('cn5_mn_' + sd)
    add('cn5_ia', 'Inferior alveolar nerve (V3, lower teeth; becomes the mental nerve)', sd, [v3[2] + dv(-0.35, 0, -0.1), v3[3] + dv(-0.5, -0.2, -0.3), (v3[3] + v3[4]) / 2 + dv(-0.4, -0.35, 0), v3[4] + dv(-0.3, -0.3, 0), mn[0]], 0.045, 'cranial')
    v1 = NP('cn5_1_' + sd); o = v1[2]
    add('cn5_so', 'Supraorbital nerve (V1, forehead and scalp)', sd, [o, o + dv(-0.9, 1.0, 1.4), toSkin(o + dv(-1.4, 2.4, 1.0), (0, 0.2, 1), 0.2), toSkin(o + dv(-1.6, 5.0, 0.5), (0, 0.3, 1), 0.2), toSkin(o + dv(-1.6, 8.0, -1.5), (0, 0.7, 0.6), 0.2)], 0.035, 'cranial')
    go = NP('n_go_' + sd); s0 = go[0] + dv(0.5, -2.0, -0.4)
    add('n_3occ', 'Third occipital nerve (C3 dorsal ramus; C2-3 facet pain)', sd, [s0, s0 + dv(0.3, 0.6, -2.0), toSkin(s0 + dv(0.6, 2.5, -2.0), (0, 0, -1), 0.2), toSkin(s0 + dv(0.8, 5.5, -2.0), (0, 0.2, -1), 0.2)], 0.035, 'ramus', roots=['C3'])
    # ---------------- arm ----------------
    sr = [p + dv(-0.25, 0, 0.18) for p in rad[4:]]
    add('n_srad', 'Superficial branch of radial nerve (sensory: back of thumb and first web space)', sd, [rad[4]] + sr[1:] + [rad[-1] + dv(-0.1, -0.6, 0.2)], 0.06, 'nerve', roots=['C6', 'C7'], par='n_rad')
    mb('mb_anc', 'Radial branch to anconeus', sd, rad, 0.5, 'anconeus', ['C7', 'C8'], 'n_rad')
    mb('mb_ed', 'Posterior interosseous branch to extensor digitorum', sd, pin, 0.3, 'extensor digitorum', ['C7', 'C8'], 'n_pin')
    mb('mb_ecu', 'Posterior interosseous branch to extensor carpi ulnaris', sd, pin, 0.4, 'humeral head of extensor carpi ulnaris', ['C7', 'C8'], 'n_pin')
    mb('mb_apl', 'Posterior interosseous branch to abductor pollicis longus', sd, pin, 0.55, 'abductor pollicis longus', ['C7', 'C8'], 'n_pin')
    mb('mb_epl', 'Posterior interosseous branch to extensor pollicis longus', sd, pin, 0.65, 'extensor pollicis longus', ['C7', 'C8'], 'n_pin')
    mb('mb_ei', 'Posterior interosseous branch to extensor indicis', sd, pin, 0.85, 'extensor indicis', ['C7', 'C8'], 'n_pin')
    mb('mb_fpl', 'Anterior interosseous branch to flexor pollicis longus', sd, ain, 0.35, 'flexor pollicis longus', ['C7', 'C8'], 'n_ain')
    mb('mb_pq', 'Anterior interosseous branch to pronator quadratus', sd, ain, 0.95, 'pronator quadratus', ['C7', 'C8'], 'n_ain', frac=0.6)
    apb = cent('abductor pollicis brevis', sd); m0 = med[-1]
    if apb is not None:
        add('n_rmb', 'Recurrent (thenar motor) branch of median nerve', sd, [m0, m0 + dv(-0.6, -0.7, 0.5), m0 + dv(-1.2, -0.3, 0.6), m0 + (apb - m0) * 0.8], 0.04, 'nerve', roots=['C8', 'T1'], par='n_med1')
    mb('mb_op', 'Median branch to opponens pollicis', sd, [m0, m0 + dv(-0.6, -0.7, 0.5)], 0.9, 'opponens pollicis', ['C8', 'T1'], 'n_med1')
    mb('mb_adm', 'Deep ulnar branch to abductor digiti minimi', sd, [uln[-1], uln[-1] + dv(0.3, -0.6, 0.1)], 0.6, 'abductor digiti minimi of hand', ['C8', 'T1'], 'n_uln')
    mb('mb_cb', 'Musculocutaneous branch to coracobrachialis', sd, musc, 0.12, 'coracobrachialis', ['C6', 'C7'], 'n_musc')
    mb('mb_tmin', 'Axillary branch to teres minor', sd, ax, 0.55, 'teres minor', ['C5', 'C6'], 'n_ax')
    mb('mb_sup', 'Suprascapular branch to supraspinatus', sd, ss, 0.45, 'supraspinatus', ['C5', 'C6'], 'n_ss')
    mb('mb_inf', 'Suprascapular branch to infraspinatus', sd, ss, 0.95, 'infraspinatus', ['C5', 'C6'], 'n_ss', frac=0.6)
    # ---------------- trunk: anterior cutaneous branches of the lower intercostal nerves (ACNES) ----------------
    for lv in ('T7', 'T8', 'T9', 'T10', 'T11'):
        k = 'ic_%s_%s' % (lv, sd)
        if k not in NB: continue
        ic = NP(k); a = max(ic, key=lambda p: p[2])   # most anterior point of the intercostal course
        tgt = front(S(sd, -3.6, 0, 0)[0], a[1] - 0.8)
        if tgt is None: continue
        add('ic_ac_' + lv, 'Anterior cutaneous branch of intercostal nerve %s (pierces rectus abdominis)' % lv, sd, [a, a + (tgt - a) * 0.45 + np.array([0, -0.3, 0.4]), tgt - np.array([0, 0, 1.6]), tgt], 0.035, 'nerve', roots=[lv], par=k[:-2])
    # ---------------- leg and foot ----------------
    mb('mb_pop', 'Tibial branch to popliteus', sd, tib, 0.12, 'popliteus', ['L4', 'L5', 'S1'], 'n_tib')
    mb('mb_fdl', 'Tibial branch to flexor digitorum longus', sd, tib, 0.45, 'flexor digitorum longus', ['S1', 'S2'], 'n_tib')
    mb('mb_fhl', 'Tibial branch to flexor hallucis longus', sd, tib, 0.55, 'flexor hallucis longus', ['S1', 'S2'], 'n_tib')
    mb('mb_edl', 'Deep fibular branch to extensor digitorum longus', sd, dfn, 0.3, 'extensor digitorum longus', ['L5', 'S1'], 'n_dfn')
    mb('mb_fb', 'Superficial fibular branch to fibularis brevis', sd, sfn, 0.4, 'fibularis brevis', ['L5', 'S1'], 'n_sfn')
    mb('mb_vi', 'Femoral branch to vastus intermedius', sd, fem, 0.7, 'vastus intermedius', ['L3', 'L4'], 'n_fem')
    mb('mb_ab', 'Obturator branch to adductor brevis', sd, obt, 0.6, 'adductor brevis', ['L2', 'L3', 'L4'], 'n_obt')
    mb('mb_am', 'Obturator branch to adductor magnus', sd, obt, 0.75, 'adductor magnus', ['L2', 'L3', 'L4'], 'n_obt')
    mb('mb_oe', 'Obturator branch to obturator externus', sd, obt, 0.45, 'obturator externus', ['L3', 'L4'], 'n_obt')
    l0 = lpl[0] + (lpl[1] - lpl[0]) * 0.3; adf = cent('abductor digiti minimi of foot', sd)
    if adf is not None:
        add('n_ical', 'Inferior calcaneal nerve (Baxter nerve, first branch of lateral plantar nerve)', sd, [l0, l0 + dv(-0.3, -0.9, -0.6), l0 + (adf - l0) * 0.5 + np.array([0, -0.4, -0.4]), adf + (l0 - adf) * 0.15], 0.035, 'nerve', roots=['S1', 'S2'], par='n_lpl')
    mb('mb_fa', 'Lateral plantar branch to quadratus plantae', sd, lpl, 0.35, 'flexor accessorius', ['S1', 'S2'], 'n_lpl')
    mb('mb_ah', 'Medial plantar branch to abductor hallucis', sd, mpl, 0.25, 'abductor hallucis', ['S1', 'S2'], 'n_mpl')
    mb('mb_fdb', 'Medial plantar branch to flexor digitorum brevis', sd, mpl, 0.4, 'flexor digitorum brevis', ['S1', 'S2'], 'n_mpl')
    se = sur[-1]; m5, p5 = cent('fifth metatarsal bone', sd), cent('proximal phalanx of little toe', sd)
    if m5 is not None and p5 is not None:
        up = dv(-0.45, 0.9, 0)
        add('n_ldc', 'Lateral dorsal cutaneous nerve of foot (end of the sural nerve)', sd, [se, toSkin((se + m5) / 2, up, 0.15), toSkin(m5 + (p5 - m5) * 0.3, up, 0.15), toSkin(p5, dv(-0.2, 1, 0), 0.12)], 0.035, 'nerve', roots=['S1', 'S2'], par='n_sur')

# ---------------- midline: oesophageal plexus, ganglion impar, coccygeal plexus ----------------
vr, vl = NP('cn10_R'), NP('cn10_L')
ys = [122, 119, 116, 113, 110]
def vagY(v, y): return min((along(v, t / 200) for t in range(201)), key=lambda p: abs(p[1] - y))
for i, y in enumerate(ys[:-1]):
    a, b = vagY(vr, y), vagY(vl, ys[i + 1]); c = vagY(vl, y); d = vagY(vr, ys[i + 1])
    add('p_eso_%d' % i, 'Oesophageal plexus (left and right vagus mixing around the oesophagus)', 'M', [a, (a + b) / 2 + np.array([0, 0, 0.6]), b], 0.035, 'auto')
    add('p_esx_%d' % i, 'Oesophageal plexus (left and right vagus mixing around the oesophagus)', 'M', [c, (c + d) / 2 + np.array([0, 0, -0.4]), d], 0.035, 'auto')
sy = NP('symp_R')[-1]
add('g_impar', 'Ganglion impar (ganglion of Walther: where both sympathetic chains meet, in front of the coccyx)', 'M', [sy + np.array([-0.35, 0, 0]), sy, sy + np.array([0.35, 0, 0])], 0.16, 'auto', ganglion=1)
co = [NP('sn_%s_R' % s)[-1] for s in ('S4', 'S5', 'Co1')]; tip = np.array([0, 80.9, 1.6])
for s, c in zip(('S4', 'S5', 'Co1'), co):
    for sd in 'RL':
        cc = c.copy(); cc[0] = abs(cc[0]) * (-1 if sd == 'R' else 1)
        add('n_coc_' + s, 'Coccygeal plexus (%s contribution)' % s, sd, [cc, (cc + tip) / 2 + np.array([0, -0.4, 0.3]), tip], 0.035, 'plexus', roots=[s])
skinp = toSkin(tip + np.array([0, -0.5, 0]), (0, -0.35, -1), 0.2)
add('n_anoc', 'Anococcygeal nerves (skin over the coccyx; coccydynia)', 'M', [tip, (tip + skinp) / 2, skinp], 0.035, 'nerve', roots=['S4', 'S5', 'Co1'])

D['nerves'] += OUT
json.dump(D, open('../nerves.json', 'w'), separators=(',', ':'))
print(len(OUT), 'added;', len(D['nerves']), 'nerves in total')
