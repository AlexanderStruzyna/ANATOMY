# Extra named nerves, branches, ganglia and autonomic plexuses (run from gen.py with its globals).
# Limb branches hang off the traced main trunks; digital nerves run beside the digital arteries of the vascular
# simulator; cutaneous nerves are projected just under the skin; autonomic ganglia and plexuses sit on the aorta and
# its branches (celiac, superior and inferior mesenteric, renal, bifurcation) taken from ../../vascular/vessels.json.
VES = {v['k']: v for v in json.load(open('../../vascular/vessels.json'))['v']}
def VP(k): return [np.array(p, float) for p in VES[k]['pts']]
def NP(k): return [np.array(p, float) for p in next(o for o in OUT if o['k'] == k)['pts']]
def along(pts, t):
    pts = np.array(pts, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; x = t * d[-1]
    i = int(min(max(np.searchsorted(d, x, side='right') - 1, 0), len(pts) - 2)); f = (x - d[i]) / max(1e-9, d[i + 1] - d[i])
    return pts[i] * (1 - f) + pts[i + 1] * f
def aty(pts, y):
    for a, b in zip(pts[:-1], pts[1:]):
        if (a[1] - y) * (b[1] - y) <= 0 and a[1] != b[1]: f = (y - a[1]) / (b[1] - a[1]); return a * (1 - f) + b * f
    return min(pts, key=lambda p: abs(p[1] - y)).copy()
def cent(name, sd):
    p = body.find(P, name, sd)
    return None if p is None else p.v.mean(0)
def sk(p, d, depth=0.22): return toSkin(np.asarray(p, float), np.asarray(d, float), depth)
NEW = []
def addx(k, n, sd, pts, r, g, **kw):
    add(k, n, sd, pts, r, g, **kw); NEW.append(k + ('' if sd == 'M' else '_' + sd))
def mb(k, n, sd, trunk, t, muscle, roots, frac=0.7, r=0.04, par=None):
    c = cent(muscle, sd)
    if c is None: print('  no muscle', muscle); return
    a = along(trunk, t); m = a + (c - a) * 0.45
    addx(k, n, sd, [a, m, a + (c - a) * frac], r, 'nerve', roots=roots, par=par, mb=1)
def gang(k, n, sd, c, axis, length, r, g='auto', **kw):
    c = np.asarray(c, float); a = np.asarray(axis, float); a = a / np.linalg.norm(a)
    addx(k, n, sd, [c - a * length / 2, c - a * length / 4, c, c + a * length / 4, c + a * length / 2], r, g, ganglion=1, **kw)

for sd in 'RL':
    sg = -1 if sd == 'R' else 1; s = lambda x, y, z: S(sd, x, y, z); dv = lambda x, y, z: S(sd, x, y, z)
    musc, rad, uln, med, ax = NP('n_musc_' + sd), NP('n_rad_' + sd), NP('n_uln_' + sd), NP('n_med_' + sd), NP('n_ax_' + sd)
    # ---------------- arm and forearm cutaneous ----------------
    addx('n_lcfa', 'Lateral cutaneous nerve of forearm', sd, [musc[3], sk(aty(med, 100) + dv(-2.2, 0, 0.8), dv(-0.7, 0, 0.7))] + [sk(aty(med, y) + dv(-1.6, 0, 0.6), dv(-0.75, 0, 0.65)) for y in (94, 88)] + [sk(aty(med, 83) + dv(-2.4, 0, 0.2), dv(-0.6, 0, 0.8))], 0.045, 'nerve', roots=['C5', 'C6'], par='n_musc')
    addx('n_pca', 'Posterior cutaneous nerve of arm', sd, [rad[1], sk(rad[1] + dv(-0.8, -3, -0.6), dv(-0.3, 0, -1)), sk(rad[1] + dv(-1.4, -9, -0.6), dv(-0.3, 0, -1))], 0.04, 'nerve', roots=['C5', 'C6', 'C7', 'C8'], par='n_rad')
    addx('n_ilca', 'Inferior lateral cutaneous nerve of arm', sd, [rad[2], sk(rad[2] + dv(-1.2, -4, 0.8), dv(-1, 0, 0.2)), sk(rad[2] + dv(-1.6, -10, 1.6), dv(-1, 0, 0.3))], 0.04, 'nerve', roots=['C5', 'C6'], par='n_rad')
    addx('n_pcfa', 'Posterior cutaneous nerve of forearm', sd, [rad[2], sk(rad[2] + dv(-1, -6, 0), dv(-0.6, 0, -0.8))] + [sk(aty(med, y) + dv(-0.3, 0, -1.2), dv(-0.2, 0, -1)) for y in (100, 93, 86)], 0.04, 'nerve', roots=['C5', 'C6', 'C7', 'C8'], par='n_rad')
    addx('n_slca', 'Superior lateral cutaneous nerve of arm', sd, [ax[3], sk(ax[3] + dv(-1, -4, 0), dv(-1, 0, 0)), sk(ax[3] + dv(-1.3, -8, 0.2), dv(-1, 0, 0.1))], 0.04, 'nerve', roots=['C5', 'C6'], par='n_ax')
    addx('n_sclv', 'Nerve to subclavius', sd, [S(sd, -7.6, 137.2, 8.7), s(-8.0, 135.6, 10.0), s(-8.6, 134.6, 10.9)], 0.035, 'nerve', roots=['C5', 'C6'])
    # ---------------- hand ----------------
    mend, uend = med[-1], uln[-1]
    addx('n_mpcb', 'Palmar cutaneous branch of median nerve', sd, [aty(med, 86), aty(med, 83) + dv(0, 0, 0.6), sk(mend + dv(-0.6, -1.2, 0.6), dv(0, 0, 1), 0.2)], 0.04, 'nerve', roots=['C6', 'C7'], par='n_med')
    fing = [('thumb', 'dig1', 'Median', ['C6', 'C7'], 0), ('index finger', 'dig2', 'Median', ['C6', 'C7'], 0), ('middle finger', 'dig3', 'Median', ['C7'], 0), ('ring finger (radial half)', 'dig4', 'Median', ['C7', 'C8'], -1), ('ring finger (ulnar half)', 'dig4', 'Ulnar', ['C8'], 1), ('little finger', 'dig5', 'Ulnar', ['C8'], 0)]
    for i, (fn, art, nv, rts, half) in enumerate(fing):
        ap = VP(art + '_' + sd); src = mend if nv == 'Median' else uend
        off = dv(0.32 * (half if half else (1 if nv == 'Ulnar' else -1)), 0, 0.12)
        pts = [src, src * 0.4 + ap[0] * 0.6 + dv(0, 0, 0.2)] + [q + off for q in ap[1:]]
        addx('n_pdig_%s_%d' % (nv[0].lower(), i + 1), '%s palmar digital nerve: %s' % (nv, fn), sd, pts, 0.035, 'nerve', roots=rts, par='n_med1' if nv == 'Median' else 'n_uln')
    da = VP('dpa_arch_' + sd)
    addx('n_udb', 'Deep branch of ulnar nerve', sd, [uend, uend + dv(-0.4, -0.6, -0.5)] + [q + dv(0, 0, -0.3) for q in da[::-1]] + [da[0] + dv(-1.2, -0.5, 0.3)], 0.045, 'nerve', roots=['C8', 'T1'], par='n_uln')
    dc = aty(uln, 89)
    addx('n_udcb', 'Dorsal cutaneous branch of ulnar nerve', sd, [dc, sk(aty(uln, 85) + dv(0.8, 0, -1), dv(0.7, 0, -0.7)), sk(uend + dv(0.6, -1, -1.4), dv(0.4, 0, -1)), sk(VP('dig5_' + sd)[1] + dv(0, 0, -0.6), dv(0, 0, -1), 0.15)], 0.04, 'nerve', roots=['C8'], par='n_uln')
    rend = rad[-1]
    for j, art in enumerate(('dig1', 'dig2')):
        q = VP(art + '_' + sd)
        addx('n_srdd_%d' % (j + 1), 'Superficial radial nerve: dorsal digital branch', sd, [rend, sk(q[0] + dv(0, 0.6, -0.8), dv(0, 0, -1), 0.15), sk(q[1] + dv(0, 0, -0.6), dv(0, 0, -1), 0.15)], 0.035, 'nerve', roots=['C6', 'C7'], par='n_rad')
    # ---------------- muscular branches (upper limb) ----------------
    mb('mb_bic', 'Musculocutaneous branch to biceps', sd, musc, 0.45, 'short head of biceps brachii', ['C5', 'C6'], par='n_musc')
    mb('mb_brach', 'Musculocutaneous branch to brachialis', sd, musc, 0.62, 'brachialis', ['C5', 'C6'], par='n_musc')
    mb('mb_tri', 'Radial branch to triceps', sd, rad, 0.2, 'long head of triceps brachii', ['C7', 'C8'], par='n_rad')
    mb('mb_br', 'Radial branch to brachioradialis', sd, rad, 0.48, 'brachioradialis', ['C5', 'C6'], par='n_rad')
    mb('mb_ecrl', 'Radial branch to extensor carpi radialis longus', sd, rad, 0.52, 'extensor carpi radialis longus', ['C6', 'C7'], par='n_rad')
    mb('mb_pt', 'Median branch to pronator teres', sd, med, 0.42, 'pronator teres', ['C6', 'C7'], par='n_med')
    mb('mb_fds', 'Median branch to flexor digitorum superficialis', sd, med, 0.52, 'flexor digitorum superficialis', ['C7', 'C8'], par='n_med')
    mb('mb_fcr', 'Median branch to flexor carpi radialis', sd, med, 0.45, 'flexor carpi radialis', ['C6', 'C7'], par='n_med')
    mb('mb_fcu', 'Ulnar branch to flexor carpi ulnaris', sd, uln, 0.5, 'flexor carpi ulnaris', ['C8', 'T1'], par='n_uln')
    mb('mb_fdp', 'Ulnar branch to flexor digitorum profundus (ring, little)', sd, uln, 0.56, 'flexor digitorum profundus', ['C8'], par='n_uln')
    mb('mb_del', 'Axillary branch to deltoid', sd, ax, 0.8, 'acromial part of deltoid', ['C5', 'C6'], par='n_ax')

    # ---------------- lower limb ----------------
    fem, saph, obt, tib, cfn, sur, sci = NP('n_fem_' + sd), NP('n_saph_' + sd), NP('n_obt_' + sd), NP('n_tib_' + sd), NP('n_cfn_' + sd), NP('n_sur_' + sd), NP('n_sci_' + sd)
    for j, (dx, nm) in enumerate([(-1.8, 'intermediate'), (2.2, 'medial')]):
        addx('n_acft_%d' % (j + 1), 'Anterior cutaneous nerve of thigh (%s)' % nm, sd, [fem[3], fem[4] + dv(dx * 0.5, 0, 0.8)] + [sk(aty(fem + saph[2:3], y) + dv(dx, 0, 1.2), dv(dx * 0.2, 0, 1)) for y in (68, 60, 52)], 0.04, 'nerve', roots=['L2', 'L3'], par='n_fem')
    addx('n_ipb', 'Infrapatellar branch of saphenous nerve', sd, [aty(saph, 55), sk(aty(saph, 51) + dv(-1.5, 0, 1.5), dv(-0.2, 0, 1)), sk(s(-9.6, 46.5, 10.0), dv(-0.1, 0, 1)), sk(s(-11.4, 45.8, 9.0), dv(-0.6, 0, 0.8))], 0.04, 'nerve', roots=['L3', 'L4'], par='n_saph')
    of = obt[3]
    addx('n_obt_p', 'Obturator nerve: posterior division', sd, [of, of + dv(-0.9, -5, -2.0), of + dv(-1.6, -12, -3.2), of + dv(-1.8, -18, -3.6)], 0.07, 'nerve', roots=['L3', 'L4'], par='n_obt')
    addx('n_obt_c', 'Cutaneous branch of obturator nerve', sd, [obt[-1], sk(obt[-1] + dv(1.2, -3, 0), dv(1, 0, 0.2)), sk(obt[-1] + dv(1.2, -8, -0.2), dv(1, 0, 0.1))], 0.035, 'nerve', roots=['L2', 'L3'], par='n_obt')
    lsc = [cfn[1], sk(cfn[1] + dv(-0.6, -4, -0.8), dv(-0.6, 0, -0.8)), sk(cfn[1] + dv(-0.4, -10, -1.2), dv(-0.5, 0, -0.9)), sk(cfn[1] + dv(0, -15, -1.4), dv(-0.4, 0, -1))]
    addx('n_lsc', 'Lateral sural cutaneous nerve', sd, lsc, 0.04, 'nerve', roots=['L5', 'S1', 'S2'], par='n_cfn')
    addx('n_scb', 'Sural communicating branch', sd, [lsc[1], sk(aty(sur, 30) + dv(-0.8, 0, -0.4), dv(-0.3, 0, -1)), aty(sur, 24)], 0.035, 'nerve', roots=['S1', 'S2'], par='n_cfn')
    addx('n_mcal', 'Medial calcaneal branches of tibial nerve', sd, [aty(tib, 6.0), sk(tib[3] + dv(0.8, -2.4, -0.6), dv(0.6, -0.3, -0.6), 0.2), sk(tib[3] + dv(0.2, -5.6, -1.2), dv(0.2, -1, -0.3), 0.2)], 0.04, 'nerve', roots=['S1', 'S2'], par='n_tib')
    toes = ['big toe', 'second toe', 'third toe', 'fourth toe', 'little toe']
    mpl, lpl = NP('n_mpl_' + sd), NP('n_lpl_' + sd)
    for i, t in enumerate(toes):
        ph = cent('proximal phalanx of ' + t, sd); mt = cent(['first', 'second', 'third', 'fourth', 'fifth'][i] + ' metatarsal bone', sd)
        if ph is None or mt is None: continue
        src = mpl[2] if i < 3 else lpl[-1]
        pl = lambda q: q + np.array([0, -0.7, 0])
        nm = 'Medial plantar' if i < 3 else 'Lateral plantar'
        addx('n_pldig_%d' % (i + 1), '%s digital nerve: %s' % (nm, t), sd, [src, pl(mt * 0.5 + src * 0.5), pl(mt * 0.3 + ph * 0.7), pl(ph) + np.array([0, 0, 1.0])], 0.035, 'nerve', roots=['L4', 'L5'] if i < 3 else ['S1', 'S2'], par='n_mpl' if i < 3 else 'n_lpl')
        if 0 < i < 4:
            q = cent('proximal phalanx of ' + t, sd)
            addx('n_ddig_%d' % (i + 1), 'Superficial fibular nerve: dorsal digital branch (%s)' % t, sd, [NP('n_sfn_' + sd)[-1], sk(mt + np.array([0, 1.2, 0]), [0, 1, 0.1], 0.15), sk(q + np.array([0, 0.8, 0]), [0, 1, 0.1], 0.15)], 0.032, 'nerve', roots=['L5', 'S1'], par='n_sfn')
    b1, b2 = cent('proximal phalanx of big toe', sd), cent('proximal phalanx of second toe', sd)
    if b1 is not None:
        web = (b1 + b2) / 2
        addx('n_dfnw', 'Deep fibular nerve: first web space', sd, [NP('n_dfn_' + sd)[-1], sk(web + np.array([0, 1.0, -1.0]), [0, 1, 0.1], 0.15), sk(web + np.array([0, 0.8, 0.8]), [0, 1, 0.1], 0.15)], 0.035, 'nerve', roots=['L5'], par='n_dfn')
    # gluteal region and perineum
    for j, r in enumerate(('L1', 'L2', 'L3')):
        x = -3.5 - 2.2 * j
        addx('n_clu_s%d' % (j + 1), 'Superior cluneal nerve (%s dorsal ramus)' % r, sd, [s(-2.6 - 0.4 * j, 101.5 - 3.2 * j, 1.0), sk(s(x, 96.5 - 1.0 * j, 0.5), dv(-0.2, 0, -1)), sk(s(x - 1.5, 92.5, -1.0), dv(-0.2, 0.2, -1)), sk(s(x - 2.5, 88.0, -1.0), dv(-0.2, 0, -1))], 0.035, 'ramus', roots=[r])
    for j, r in enumerate(('S1', 'S2', 'S3')):
        y = 88.5 - 2.4 * j
        addx('n_clu_m%d' % (j + 1), 'Middle cluneal nerve (%s dorsal ramus)' % r, sd, [s(-1.6, y, 0.6), sk(s(-3.5, y - 0.4, 0.0), dv(-0.2, 0, -1)), sk(s(-6.0, y - 1.2, 0.0), dv(-0.4, 0, -1))], 0.032, 'ramus', roots=[r])
    pf = NP('n_pfc_' + sd)
    addx('n_clu_i', 'Inferior cluneal nerves (posterior femoral cutaneous)', sd, [pf[2], sk(pf[2] + dv(-1.5, 0.5, -1.0), dv(-0.2, 0.3, -1)), sk(pf[2] + dv(-4.0, 2.8, -0.6), dv(-0.4, 0.5, -1))], 0.035, 'nerve', roots=['S1', 'S2', 'S3'], par='n_pfc')
    pud = NP('n_pud_' + sd)
    addx('n_per', 'Perineal nerve (pudendal)', sd, [pud[4], pud[4] + dv(1.0, -1.2, 2.0), s(-1.6, 77.2, 11.2), s(-0.8, 77.4, 12.2)], 0.04, 'nerve', roots=['S2', 'S3', 'S4'], par='n_pud')
    PLX = s(-4.6, 86.4, 6.4)
    addx('n_pir', 'Nerve to piriformis', sd, [PLX, s(-5.4, 86.8, 4.8), s(-6.0, 87.0, 3.4)], 0.035, 'nerve', roots=['S1', 'S2'])
    addx('n_qf', 'Nerve to quadratus femoris', sd, [PLX, s(-6.6, 82.6, 5.0), s(-8.6, 78.6, 3.4)], 0.04, 'nerve', roots=['L4', 'L5', 'S1'])
    addx('n_oi', 'Nerve to obturator internus', sd, [PLX, s(-5.6, 82.8, 4.4), s(-5.4, 80.6, 4.6), s(-5.0, 81.0, 6.8)], 0.04, 'nerve', roots=['L5', 'S1', 'S2'])
    # muscular branches (lower limb)
    mb('mb_rf', 'Femoral branch to rectus femoris', sd, fem, 0.8, 'rectus femoris', ['L2', 'L3', 'L4'], par='n_fem')
    mb('mb_vl', 'Femoral branch to vastus lateralis', sd, fem, 0.85, 'vastus lateralis', ['L3', 'L4'], par='n_fem')
    mb('mb_vm', 'Femoral branch to vastus medialis', sd, fem, 0.9, 'vastus medialis', ['L3', 'L4'], par='n_fem')
    mb('mb_sar', 'Femoral branch to sartorius', sd, fem, 0.75, 'sartorius', ['L2', 'L3'], par='n_fem')
    mb('mb_pec', 'Femoral branch to pectineus', sd, fem, 0.7, 'pectineus', ['L2', 'L3'], par='n_fem')
    mb('mb_al', 'Obturator branch to adductor longus', sd, obt, 0.75, 'adductor longus', ['L2', 'L3', 'L4'], par='n_obt')
    mb('mb_gr', 'Obturator branch to gracilis', sd, obt, 0.85, 'gracilis', ['L2', 'L3'], par='n_obt')
    mb('mb_bfl', 'Sciatic branch to biceps femoris (long head)', sd, sci, 0.45, 'long head of biceps femoris', ['L5', 'S1', 'S2'], par='n_sci')
    mb('mb_st', 'Sciatic branch to semitendinosus', sd, sci, 0.5, 'semitendinosus', ['L5', 'S1', 'S2'], par='n_sci')
    mb('mb_sm', 'Sciatic branch to semimembranosus', sd, sci, 0.6, 'semimembranosus', ['L5', 'S1', 'S2'], par='n_sci')
    mb('mb_gm', 'Tibial branch to gastrocnemius (medial head)', sd, tib, 0.06, 'medial head of gastrocnemius', ['S1', 'S2'], par='n_tib')
    mb('mb_gl', 'Tibial branch to gastrocnemius (lateral head)', sd, tib, 0.07, 'lateral head of gastrocnemius', ['S1', 'S2'], par='n_tib')
    mb('mb_sol', 'Tibial branch to soleus', sd, tib, 0.15, 'soleus', ['S1', 'S2'], par='n_tib')
    mb('mb_tp', 'Tibial branch to tibialis posterior', sd, tib, 0.3, 'tibialis posterior', ['L4', 'L5'], par='n_tib')
    mb('mb_ta', 'Deep fibular branch to tibialis anterior', sd, NP('n_dfn_' + sd), 0.25, 'tibialis anterior', ['L4', 'L5'], par='n_dfn')
    mb('mb_ehl', 'Deep fibular branch to extensor hallucis longus', sd, NP('n_dfn_' + sd), 0.5, 'extensor hallucis longus', ['L5'], par='n_dfn')
    mb('mb_fl', 'Superficial fibular branch to fibularis longus', sd, NP('n_sfn_' + sd), 0.2, 'fibularis longus', ['L5', 'S1'], par='n_sfn')

    # ---------------- trunk: lateral cutaneous branches of intercostal nerves ----------------
    for n in range(2, 12):
        try: ic = NP('ic_T%d_%s' % (n, sd))
        except StopIteration: continue
        i = int(np.argmax([sg * p[0] for p in ic]))
        a = ic[i]; o = np.array([sg, 0, 0.0])
        addx('ic_lc_%d' % n, 'Lateral cutaneous branch of intercostal nerve T%d' % n, sd, [a, sk(a + np.array([0, -0.5, 0.4]), o + np.array([0, -0.2, 0.3]), 0.3), sk(a + np.array([0, -1.6, 2.2]), o * 0.6 + np.array([0, -0.2, 0.8]), 0.3), sk(a + np.array([0, -1.6, -1.8]), o * 0.6 + np.array([0, -0.2, -0.8]), 0.3)], 0.035, 'nerve', roots=['T%d' % n])

    # ---------------- head and neck: cranial nerve branches and ganglia ----------------
    v1 = NP('cn5_1_' + sd); v2 = NP('cn5_2_' + sd); v3 = NP('cn5_3_' + sd)
    gang('g_tri', 'Trigeminal (Gasserian) ganglion', sd, s(-2.55, 152.1, 10.6), dv(-0.3, -0.2, 1), 1.3, 0.2, g='cranial', cn=5)
    addx('cn5_lac', 'Lacrimal nerve (V1)', sd, [v1[2], s(-3.2, 153.9, 14.4), s(-3.7, 154.3, 15.6), sk(s(-3.8, 154.3, 16.4), dv(-0.3, 0, 1), 0.3)], 0.035, 'cranial', cn=5, div=1)
    addx('cn5_st', 'Supratrochlear nerve (V1)', sd, [v1[3], s(-1.6, 154.6, 16.0), sk(s(-1.3, 155.2, 16.8), dv(0, 0.3, 1), 0.25), sk(s(-1.2, 158.0, 16.2), dv(0, 0.3, 1), 0.25)], 0.032, 'cranial', cn=5, div=1)
    nc = [v1[1], s(-1.6, 153.4, 13.2), s(-1.3, 153.5, 14.8)]
    addx('cn5_nc', 'Nasociliary nerve (V1)', sd, nc, 0.04, 'cranial', cn=5, div=1)
    addx('cn5_it', 'Infratrochlear nerve (V1)', sd, [nc[-1], s(-1.3, 153.6, 16.2), sk(s(-1.2, 153.5, 17.2), dv(0.2, 0, 1), 0.25)], 0.03, 'cranial', cn=5, div=1)
    addx('cn5_en', 'External nasal nerve (V1, tip of the nose)', sd, [nc[-1], s(-0.7, 152.6, 16.0), s(-0.5, 151.4, 17.6), sk(s(-0.35, 150.2, 18.0), dv(0.1, 0, 1), 0.2)], 0.03, 'cranial', cn=5, div=1)
    gang('g_ptp', 'Pterygopalatine ganglion', sd, s(-2.6, 151.25, 12.9), dv(0, 1, 0), 0.5, 0.11, g='auto', cn=7)
    addx('cn5_zy', 'Zygomatic nerve (V2)', sd, [v2[2], s(-3.6, 151.6, 14.4), s(-4.4, 151.6, 15.4), sk(s(-4.8, 151.4, 16.0), dv(-0.4, 0, 1), 0.25)], 0.03, 'cranial', cn=5, div=2)
    addx('cn5_io', 'Infraorbital nerve (V2)', sd, [v2[3], v2[4], sk(s(-2.6, 151.0, 17.2), dv(0, 0, 1), 0.3), sk(s(-2.2, 149.6, 17.8), dv(0, -0.2, 1), 0.25), sk(s(-1.2, 149.0, 18.6), dv(0.2, -0.3, 1), 0.25)], 0.045, 'cranial', cn=5, div=2)
    addx('cn5_sa', 'Superior alveolar nerves (V2, upper teeth)', sd, [v2[2], s(-3.0, 150.4, 14.0), s(-2.7, 149.1, 15.4), s(-2.0, 148.9, 16.6)], 0.03, 'cranial', cn=5, div=2)
    addx('cn5_gp', 'Greater palatine nerve (V2, hard palate)', sd, [s(-2.6, 151.0, 12.9), s(-2.3, 150.0, 13.1), s(-1.6, 149.3, 14.2), s(-0.8, 149.3, 15.4)], 0.03, 'cranial', cn=5, div=2)
    fo = v3[2]
    addx('cn5_bu', 'Buccal nerve (V3, cheek)', sd, [fo, s(-3.9, 149.0, 13.4), s(-4.0, 148.4, 15.0), sk(s(-3.8, 148.0, 16.0), dv(-0.5, 0, 1), 0.3)], 0.035, 'cranial', cn=5, div=3)
    addx('cn5_ms', 'Nerve to masseter (V3)', sd, [fo, s(-4.4, 150.0, 12.0), s(-5.0, 149.6, 12.6), s(-5.2, 148.0, 13.2)], 0.035, 'cranial', cn=5, div=3)
    addx('cn5_dt', 'Deep temporal nerves (V3, temporalis)', sd, [fo, s(-4.0, 151.0, 12.0), s(-4.6, 153.2, 12.4), s(-5.0, 155.0, 12.2)], 0.03, 'cranial', cn=5, div=3)
    addx('cn5_my', 'Nerve to mylohyoid (V3)', sd, [v3[3], s(-3.2, 146.6, 13.4), s(-2.2, 145.4, 14.4)], 0.03, 'cranial', cn=5, div=3)
    addx('cn5_mn', 'Mental nerve (V3, chin and lower lip)', sd, [v3[5], sk(s(-2.0, 145.6, 17.4), dv(0, 0, 1), 0.25), sk(s(-1.2, 146.4, 18.0), dv(0, 0.3, 1), 0.2)], 0.035, 'cranial', cn=5, div=3)
    gang('g_otic', 'Otic ganglion', sd, s(-3.15, 150.2, 11.5), dv(0, 1, 0), 0.4, 0.09, g='auto', cn=9)
    gang('g_sm', 'Submandibular ganglion', sd, s(-2.5, 147.2, 13.8), dv(0, 1, 0), 0.4, 0.09, g='auto', cn=7)
    gang('g_cil', 'Ciliary ganglion', sd, s(-2.7, 153.3, 14.0), dv(0, 0, 1), 0.35, 0.08, g='auto', cn=3)
    addx('n_scil', 'Short ciliary nerves (pupil constriction, accommodation)', sd, [s(-2.7, 153.3, 14.2), s(-2.8, 153.4, 15.0), s(-2.9, 153.3, 15.7)], 0.025, 'auto', cn=3)
    f7 = NP('cn7_' + sd)
    gang('g_gen', 'Geniculate ganglion (VII)', sd, f7[2], dv(-1, 0, 0.3), 0.45, 0.1, g='cranial', cn=7)
    addx('cn7_gp', 'Greater petrosal nerve (VII, tears)', sd, [f7[2], s(-3.2, 152.1, 10.2), s(-2.8, 151.7, 11.6), s(-2.6, 151.3, 12.6)], 0.03, 'cranial', cn=7)
    addx('cn7_ct', 'Chorda tympani (VII, taste anterior 2/3 of tongue)', sd, [along(f7, 0.75), s(-4.2, 151.0, 9.4), s(-3.8, 150.2, 10.6), s(-3.4, 149.2, 11.8), along(NP('cn5_3l_' + sd), 0.3)], 0.03, 'cranial', cn=7)
    addx('cn7_pa', 'Posterior auricular nerve (VII)', sd, [f7[-1], s(-5.6, 149.6, 8.2), s(-6.0, 150.8, 7.6)], 0.03, 'cranial', cn=7)
    g9 = NP('cn9_' + sd)
    addx('cn9_cs', 'Carotid sinus nerve (IX, baroreceptors)', sd, [g9[2], s(-3.0, 146.0, 10.2), s(-2.7, 143.8, 10.8)], 0.03, 'cranial', cn=9)
    addx('cn9_tp', 'Tympanic and lesser petrosal nerve (IX, parotid)', sd, [g9[1], s(-3.6, 150.8, 8.8), s(-3.4, 150.6, 10.4), s(-3.15, 150.2, 11.4)], 0.025, 'cranial', cn=9)
    vg = NP('cn10_' + sd)
    addx('cn10_au', 'Auricular branch of vagus (ear canal, cough reflex)', sd, [vg[1], s(-4.0, 150.2, 7.6), s(-4.9, 150.8, 7.9)], 0.025, 'cranial', cn=10)
    addx('cn10_ph', 'Pharyngeal branch of vagus (soft palate, gag)', sd, [vg[2], s(-2.2, 147.6, 9.6), s(-1.4, 147.4, 10.0)], 0.03, 'cranial', cn=10)
    sl = [aty(vg, 147.5), s(-2.6, 145.8, 10.5)]
    addx('cn10_sl', 'Superior laryngeal nerve (X)', sd, sl, 0.035, 'cranial', cn=10)
    addx('cn10_sli', 'Internal laryngeal nerve (sensation above the cords)', sd, [sl[-1], s(-1.9, 145.0, 11.4), s(-1.2, 144.6, 11.9)], 0.03, 'cranial', cn=10)
    addx('cn10_sle', 'External laryngeal nerve (cricothyroid, pitch)', sd, [sl[-1], s(-2.1, 143.8, 11.2), s(-1.4, 142.6, 11.9)], 0.028, 'cranial', cn=10)
    if sd == 'R':   # right recurrent laryngeal hooks under the right subclavian artery
        sub = VP('sub_R'); hook = sub[min(4, len(sub) - 1)]
        rl = [aty(vg, 136.8), hook + np.array([-0.3, -0.6, 0.6]), hook + np.array([0.2, -0.9, -0.4]), hook + np.array([1.4, 0, -1.2]), np.array([-1.4, 138.0, 9.3]), np.array([-1.3, 141.0, 10.0]), np.array([-1.3, 143.2, 11.0])]
    else:           # left recurrent laryngeal hooks under the aortic arch beside the ligamentum arteriosum
        arch = VP('arch'); a = min(arch, key=lambda p: abs(p[0] - 2.2) + abs(p[2] - 8.2))
        rl = [aty(vg, 131.2), a + np.array([0.3, -1.0, 0.4]), a + np.array([-0.2, -1.4, -0.8]), a + np.array([-0.8, -0.4, -1.8]), np.array([1.4, 133.0, 7.6]), np.array([1.3, 137.0, 8.6]), np.array([1.3, 141.0, 10.0]), np.array([1.3, 143.2, 11.0])]
    addx('cn10_rl', 'Recurrent laryngeal nerve (X)', sd, rl, 0.04, 'cranial', cn=10)
    addx('cn10_cd', 'Cardiac branches of vagus', sd, [aty(vg, 134.0), s(-1.6, 131.0, 9.6), s(-0.4, 128.6, 9.2)], 0.03, 'auto', cn=10)
    addx('cn10_pl', 'Pulmonary branches of vagus', sd, [aty(vg, 127.0), s(-3.4, 126.6, 7.4), s(-4.6, 126.2, 7.8)], 0.03, 'auto', cn=10)
    addx('cn10_tr', 'Anterior vagal trunk (to stomach, liver)' if sd == 'L' else 'Posterior vagal trunk (to celiac plexus, gut to midgut)', sd, [vg[-1], np.array([2.6, 106.0, 13.6]) if sd == 'L' else np.array([-1.2, 107.6, 11.6]), np.array([4.0, 104.6, 15.2]) if sd == 'L' else np.array([-0.7, 107.8, 11.3])], 0.04, 'auto', cn=10)
    g12 = NP('cn12_' + sd)
    ansa = [along(g12, 0.45), s(-2.6, 143.8, 11.8), s(-2.3, 140.8, 11.8), s(-2.0, 139.4, 11.2)]
    addx('n_ansa_s', 'Ansa cervicalis: superior root (C1, along XII)', sd, ansa, 0.03, 'nerve', roots=['C1'])
    addx('n_ansa_i', 'Ansa cervicalis: inferior root (C2, C3)', sd, [SN('C3', sd) + dv(-0.4, 0, 0.6), s(-3.0, 141.0, 10.6), ansa[-1]], 0.03, 'nerve', roots=['C2', 'C3'])
    addx('n_ansa_b', 'Ansa cervicalis: branches to infrahyoid muscles', sd, [ansa[-1], s(-1.4, 140.0, 12.4), s(-0.9, 142.6, 12.6)], 0.025, 'nerve', roots=['C1', 'C2', 'C3'])

    # ---------------- sympathetic ganglia, rami communicantes, splanchnic nerves ----------------
    sy = NP('symp_' + sd)
    gang('g_scg', 'Superior cervical ganglion', sd, (sy[0] + sy[1]) / 2, sy[0] - sy[1], 2.6, 0.17)
    gang('g_mcg', 'Middle cervical ganglion', sd, aty(sy, 139.6), dv(0, 1, 0), 0.8, 0.1)
    gang('g_stel', 'Stellate (cervicothoracic) ganglion', sd, aty(sy, 135.6), dv(0, 1, -0.3), 1.4, 0.16)
    yT = {}
    for lv in ['T%d' % i for i in range(2, 13)] + ['L1', 'L2', 'L3', 'L4']:
        try: sn = SN(lv, sd)
        except KeyError: continue
        g = aty(sy, sn[1]); yT[lv] = g
        gang('g_sy_' + lv, 'Sympathetic trunk ganglion ' + lv, sd, g, dv(0, 1, 0), 0.55, 0.085)
        if lv in ('L3', 'L4'): continue
        addx('rc_' + lv, 'Rami communicantes %s (white: preganglionic in; grey: postganglionic out)' % lv, sd, [sn, sn * 0.5 + g * 0.5 + dv(0, -0.3, 0.2), g], 0.03, 'auto', roots=[lv])
    cel = np.array([sg * 1.5, 107.7, 11.4]); ar = np.array([sg * 1.9, 105.6, 11.4]); ren = VP('ra_' + sd)[3] if 'ra_' + sd in VES else ar
    gsn = [yT['T6'], yT['T7'] * 0.6 + yT['T8'] * 0.4 + dv(0.4, 0, 1.0), yT['T9'] + dv(0.6, 0, 1.6), yT['T11'] + dv(0.5, 0, 2.2), cel + dv(-0.2, 1.4, -0.6), cel]
    addx('n_gsn', 'Greater splanchnic nerve (T5 to T9)', sd, gsn, 0.05, 'auto', roots=['T5', 'T6', 'T7', 'T8', 'T9'])
    for lv in ('T5', 'T7', 'T8', 'T9'): addx('n_gsn_' + lv, 'Greater splanchnic nerve (T5 to T9)', sd, [yT.get(lv, yT['T6']), along(gsn, 0.18 + 0.08 * ['T5', 'T7', 'T8', 'T9'].index(lv))], 0.03, 'auto', roots=[lv])
    addx('n_lsn', 'Lesser splanchnic nerve (T10, T11)', sd, [yT['T10'], yT['T11'] + dv(0.6, 0, 1.4), yT['T12'] + dv(0.4, 0, 1.8), ar], 0.04, 'auto', roots=['T10', 'T11'])
    addx('n_lesn', 'Least splanchnic nerve (T12)', sd, [yT['T12'], yT['T12'] + dv(0.2, -1.0, 1.4), ren], 0.035, 'auto', roots=['T12'])
    addx('n_lumsp', 'Lumbar splanchnic nerves (L1, L2)', sd, [yT['L1'], yT['L2'] + dv(0.8, 0, 1.4), np.array([sg * 1.4, 100.6, 12.6])], 0.035, 'auto', roots=['L1', 'L2'])
    gang('g_cel', 'Celiac ganglion', sd, cel, np.array([0, 1, 0.4]), 1.3, 0.2)
    gang('g_ar', 'Aorticorenal ganglion', sd, ar, np.array([0, 1, 0]), 0.8, 0.13)
    addx('n_ccard', 'Cervical cardiac nerves (sympathetic, heart rate and contractility)', sd, [(sy[0] + sy[1]) / 2, aty(sy, 139.6) + dv(0.6, 0, 1.0), aty(sy, 135.6) + dv(0.8, -0.5, 1.4), s(-0.8, 130.0, 9.6), s(0.4 * sg * -1, 128.6, 9.0)], 0.03, 'auto')
    addx('n_hyp', 'Hypogastric nerve', sd, [np.array([0, 93.6, 11.0]), s(-1.6, 91.0, 9.8), s(-2.6, 87.8, 9.2), s(-3.0, 85.0, 9.4)], 0.04, 'auto')
    gang('p_ihp', 'Inferior hypogastric (pelvic) plexus', sd, s(-2.8, 83.8, 9.8), dv(0, 1, 0.6), 2.2, 0.22)

# midline autonomic plexuses on the aorta
desc = VP('desc')
gang('g_smg', 'Superior mesenteric ganglion', 'M', VP('sma')[0] + np.array([0, -0.3, 0.6]), np.array([1, 0, 0]), 1.6, 0.17)
gang('g_img', 'Inferior mesenteric ganglion', 'M', VP('ima')[0] + np.array([0, -0.2, 0.5]), np.array([1, 0, 0]), 1.3, 0.14)
gang('p_card', 'Cardiac plexus', 'M', np.array([0.3, 128.7, 9.2]), np.array([1, 0, 0.2]), 2.4, 0.2)
addx('p_cel', 'Celiac plexus (around the celiac trunk)', 'M', [np.array([-1.5, 107.7, 11.4]), np.array([-0.8, 108.3, 12.2]), np.array([0.2, 108.5, 12.4]), np.array([1.0, 108.3, 12.2]), np.array([1.5, 107.7, 11.4])], 0.08, 'auto')
addx('p_int', 'Intermesenteric (aortic) plexus', 'M', [aty(desc, 106.4) + np.array([0, 0, 0.9]), aty(desc, 103.5) + np.array([0, 0, 0.9]), aty(desc, 100.4) + np.array([0, 0, 0.9])], 0.06, 'auto')
addx('p_shp', 'Superior hypogastric plexus (presacral nerve)', 'M', [aty(desc, 99.0) + np.array([0, 0, 0.8]), desc[-1] + np.array([0, -0.8, 0.4]), np.array([0, 93.6, 11.0])], 0.08, 'auto')
print('extra nerves', len(NEW))
