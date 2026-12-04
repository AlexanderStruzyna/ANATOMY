# Third wave: regional close-ups. Every small named branch and the anastomoses of the face and nose, ear, hip, knee,
# ankle and wrist, run inside gen.py after more.py (same helpers in scope). The knee and hip vessels from more.py are
# replaced here by versions built on local bone frames (condyles, femoral head and neck, malleoli).
def box(name, side, sel=None):
    v = bone(name, side).v
    if sel is not None: v = v[sel(v)]
    return v.min(0), v.max(0)
def bp_(b, s, fx, fy, fz, o=(0, 0, 0)):
    """point in a local box: fx from the LATERAL side (0 lateral, 1 medial), fy up, fz forward; o = cm offset, x lateral"""
    lo, hi = b; x = (lo[0] + (hi[0] - lo[0]) * fx) if s == 'R' else (hi[0] - (hi[0] - lo[0]) * fx)
    return np.array([x + (-o[0] if s == 'R' else o[0]), lo[1] + (hi[1] - lo[1]) * fy + o[1], lo[2] + (hi[2] - lo[2]) * fz + o[2]])
def sk(p, d=0.3): return onskin(np.asarray(p, float), d)

for s in 'RL':
    S = '_' + s; L_ = LR(s)
    def P_(*q): return M(s, *q)
    # ======================= face and nose =======================
    fa = V['fac' + S]['pts']
    ang = [fa[-2], sk(mir([-1.7, 150.6, 19.0], s), 0.35), sk(mir([-1.5, 152.0, 18.6], s), 0.35), sk(mir([-1.4, 153.0, 17.9], s), 0.35)]
    add('angart' + S, L_ + ' angular artery', 'a', ang, 0.045, 'fac' + S, s, term=1)
    add('slab' + S, L_ + ' superior labial artery', 'a', [at('fac' + S, 0.62)] + [sk(mir(q, s), 0.4) for q in [[-2.4, 147.6, 18.8], [-1.2, 147.9, 19.5], [-0.05, 148.0, 19.7]]], 0.05, 'fac' + S, s, term=1)
    add('ilab' + S, L_ + ' inferior labial artery', 'a', [at('fac' + S, 0.5)] + [sk(mir(q, s), 0.4) for q in [[-2.4, 146.5, 18.4], [-1.2, 146.4, 19.0], [-0.05, 146.4, 19.2]]], 0.045, 'fac' + S, s, term=1)
    add('lnas' + S, L_ + ' lateral nasal artery', 'a', [at('fac' + S, 0.8)] + [sk(mir(q, s), 0.3) for q in [[-1.6, 149.6, 19.4], [-1.0, 149.8, 20.2]]], 0.035, 'fac' + S, s, term=1)
    add('sept' + S, L_ + ' septal branch of the superior labial artery', 'a', [sk(mir([-0.4, 148.0, 19.6], s), 0.45), mir([-0.2, 148.9, 19.2], s), mir([-0.2, 149.6, 19.0], s)], 0.03, 'slab' + S, s, term=1)
    mx = V['maxa' + S]['pts']; mxe = mx[-1]
    add('sphp' + S, L_ + ' sphenopalatine artery', 'a', [mxe, mir([-1.4, 151.2, 16.4], s), mir([-0.3, 150.8, 17.2], s), mir([-0.25, 150.1, 18.4], s), mir([-0.2, 149.6, 19.0], s)], 0.05, 'maxa' + S, s, term=1)
    add('gpal' + S, L_ + ' greater palatine artery', 'a', [mxe, mir([-2.2, 149.4, 15.8], s), mir([-1.6, 148.3, 16.4], s), mir([-0.6, 148.3, 18.0], s), mir([-0.2, 149.0, 18.8], s)], 0.04, 'maxa' + S, s, term=1)
    oph = V['ophth' + S]['pts']
    add('aeth' + S, L_ + ' anterior ethmoidal artery', 'a', [at('ophth' + S, 0.7), mir([-1.0, 153.2, 16.6], s), mir([-0.3, 153.0, 17.2], s), mir([-0.25, 151.4, 18.4], s), mir([-0.2, 149.8, 19.0], s)], 0.035, 'ophth' + S, s, term=1)
    add('peth' + S, L_ + ' posterior ethmoidal artery', 'a', [at('ophth' + S, 0.45), mir([-1.0, 152.9, 15.6], s), mir([-0.4, 152.8, 16.0], s)], 0.03, 'ophth' + S, s, term=1)
    add('cra' + S, L_ + ' central retinal artery', 'a', [at('ophth' + S, 0.55), mir([-2.4, 152.7, 15.2], s), mir([-2.4, 152.7, 15.6], s)], 0.025, 'ophth' + S, s, term=1)
    add('lacr' + S, L_ + ' lacrimal artery', 'a', [at('ophth' + S, 0.4), mir([-3.0, 153.0, 15.4], s), mir([-3.7, 153.3, 16.6], s), mir([-3.9, 153.4, 17.2], s)], 0.03, 'ophth' + S, s, term=1)
    add('supor' + S, L_ + ' supraorbital artery', 'a', [oph[-1], mir([-2.4, 154.2, 17.6], s)] + [sk(mir(q, s), 0.3) for q in [[-2.6, 156.0, 18.2], [-2.8, 158.6, 17.6], [-2.6, 161.0, 15.8]]], 0.04, 'ophth' + S, s, term=1)
    add('suptr' + S, L_ + ' supratrochlear artery', 'a', [oph[-1], mir([-1.2, 154.3, 17.8], s)] + [sk(mir(q, s), 0.3) for q in [[-1.1, 156.4, 18.4], [-1.0, 159.0, 17.8]]], 0.035, 'ophth' + S, s, term=1)
    add('dnas' + S, L_ + ' dorsal nasal artery', 'a', [oph[-1], mir([-1.0, 153.4, 18.0], s), ang[-1]], 0.03, 'ophth' + S, s, term=1)
    add('tfac' + S, L_ + ' transverse facial artery', 'a', [at('sta' + S, 0.12)] + [sk(mir(q, s), 0.4) for q in [[-6.0, 150.8, 13.2], [-5.2, 150.4, 15.0], [-4.2, 150.2, 16.2]]], 0.04, 'sta' + S, s, term=1)
    add('infor' + S, L_ + ' infraorbital artery', 'a', [mxe, mir([-2.6, 151.6, 16.8], s), mir([-2.4, 151.5, 17.8], s)] + [sk(mir([-2.4, 150.8, 18.8], s), 0.3)], 0.04, 'maxa' + S, s, term=1)
    ia = [mx[1], mir([-4.5, 148.8, 12.4], s), mir([-4.2, 147.2, 13.2], s), mir([-3.8, 145.8, 14.8], s), mir([-2.6, 145.0, 16.8], s)]
    add('ialv' + S, L_ + ' inferior alveolar artery', 'a', ia, 0.045, 'maxa' + S, s)
    add('ment' + S, L_ + ' mental artery', 'a', [ia[-1]] + [sk(mir(q, s), 0.3) for q in [[-2.2, 144.6, 18.0], [-1.2, 144.0, 18.4]]], 0.035, 'ialv' + S, s, term=1)
    add('dtemp' + S, L_ + ' deep temporal arteries', 'a', [at('maxa' + S, 0.3), mir([-5.2, 151.4, 12.2], s), mir([-5.9, 153.6, 12.0], s), mir([-6.3, 156.4, 11.2], s)], 0.045, 'maxa' + S, s, term=1)
    add('masst' + S, L_ + ' masseteric artery', 'a', [at('maxa' + S, 0.25), mir([-5.4, 149.4, 12.4], s), mir([-5.6, 148.0, 13.2], s)], 0.04, 'maxa' + S, s, term=1)
    add('bucc' + S, L_ + ' buccal artery', 'a', [at('maxa' + S, 0.6), mir([-4.2, 149.2, 14.6], s), mir([-3.8, 148.2, 16.0], s)], 0.035, 'maxa' + S, s, term=1)
    # face veins
    fv = V['facv' + S]['pts']
    ptp = [mir([-4.6, 150.4, 12.4], s), mir([-4.4, 149.6, 13.4], s), mir([-5.0, 149.6, 11.6], s)]
    add('ptpl' + S, L_ + ' pterygoid venous plexus', 'v', ptp + [V['rmv' + S]['pts'][1]], 0.08, 'rmv' + S, s)
    add('dfacv' + S, L_ + ' deep facial vein', 'v', [ptp[1], mir([-4.0, 149.0, 15.2], s), fv[2]], 0.06, 'facv' + S, s)
    add('supv' + S, L_ + ' supraorbital and supratrochlear veins', 'v', [sk(mir(q, s), 0.3) for q in [[-2.6, 160.0, 16.6], [-2.2, 157.0, 18.2], [-1.6, 154.6, 18.2]]] + [fv[0]], 0.06, 'facv' + S, s)
    # ======================= ear =======================
    add('aaur' + S, L_ + ' anterior auricular branches (superficial temporal)', 'a', [at('sta' + S, 0.2)] + [sk(mir(q, s), 0.15) for q in [[-7.0, 152.6, 10.6], [-7.2, 153.8, 10.2], [-7.3, 154.8, 9.6]]], 0.03, 'sta' + S, s, term=1)
    pa = V['pauri' + S]['pts']
    add('aurb' + S, L_ + ' auricular branch of the posterior auricular artery', 'a', [pa[-2]] + [sk(mir(q, s), 0.15) for q in [[-6.9, 151.6, 8.6], [-7.3, 153.0, 8.8], [-7.6, 154.4, 9.2], [-7.4, 155.2, 9.8]]], 0.035, 'pauri' + S, s, term=1)
    add('stym' + S, L_ + ' stylomastoid artery', 'a', [pa[1], mir([-5.4, 149.6, 9.4], s), mir([-5.3, 150.6, 9.4], s), mir([-5.2, 151.4, 9.8], s)], 0.03, 'pauri' + S, s, term=1)
    add('daur' + S, L_ + ' deep auricular artery', 'a', [mx[0] * 0.7 + mx[1] * 0.3, mir([-5.8, 150.6, 10.6], s), mir([-6.4, 151.6, 10.2], s)], 0.03, 'maxa' + S, s, term=1)
    add('atym' + S, L_ + ' anterior tympanic artery', 'a', [mx[0] * 0.5 + mx[1] * 0.5, mir([-5.2, 150.8, 10.8], s), mir([-5.4, 151.6, 10.0], s)], 0.025, 'maxa' + S, s, term=1)
    ai = V['aica' + S]['pts']
    add('laby' + S, L_ + ' labyrinthine (internal auditory) artery', 'a', [ai[1], mir([-2.8, 151.8, 9.2], s), mir([-3.8, 151.9, 9.0], s), mir([-4.6, 152.0, 9.2], s)], 0.025, 'aica' + S, s, term=1, cereb=1)
    add('paurv' + S, L_ + ' posterior auricular vein', 'v', [sk(mir(q, s), 0.2) for q in [[-7.0, 155.4, 7.6], [-6.8, 153.0, 7.8], [-6.2, 150.8, 9.0]]] + [V['ej' + S]['pts'][0]], 0.06, 'ej' + S, s)
    sg = V['sig' + S]['pts']
    add('mastem' + S, L_ + ' mastoid emissary vein', 'v', [sk(mir([-6.0, 151.0, 6.2], s), 0.3), mir([-5.6, 151.4, 5.6], s), sg[3]], 0.05, 'sig' + S, s)

    # ======================= hip =======================
    fv_ = bone('# femur', s).v; ytop = fv_[:, 1].max()
    up = fv_[fv_[:, 1] > ytop - 6]
    med = up[(up[:, 0] > np.median(up[:, 0])) if s == 'R' else (up[:, 0] < np.median(up[:, 0]))]
    head = med[med[:, 1] > ytop - 3.5].mean(0)
    lat = up[(up[:, 0] < np.percentile(up[:, 0], 12)) if s == 'R' else (up[:, 0] > np.percentile(up[:, 0], 88))]
    gtr = lat.mean(0)
    ltr = fv_[(fv_[:, 1] < ytop - 6) & (fv_[:, 1] > ytop - 9.5)]; ltr = ltr[(ltr[:, 0] > np.percentile(ltr[:, 0], 85)) if s == 'R' else (ltr[:, 0] < np.percentile(ltr[:, 0], 15))].mean(0)
    neck = head * 0.55 + gtr * 0.45
    def H(p, o): return p + mir(o, s)
    # replace the circumflex arteries with routes around the real neck and trochanters
    pf0 = at('pfa' + S, 0.06)
    mc = [pf0, H(ltr, [0.6, 0.6, 2.0]), H(ltr, [0.4, 0.8, -0.6]), H(neck, [0, -1.2, -1.6]), H(gtr, [0.6, -0.4, -1.4])]
    add('mcfa' + S, L_ + ' medial circumflex femoral artery', 'a', mc, [0.1, 0.07], 'pfa' + S, s)
    add('retin' + S, L_ + ' retinacular (subcapsular) arteries to the femoral head', 'a', [mc[-2], H(neck, [0.3, -0.3, -1.1]), H(head, [-0.3, 0.2, -1.0]), H(head, [0.2, 0.8, -0.2])], 0.035, 'mcfa' + S, s, term=1)
    lc0 = at('pfa' + S, 0.1); lc1 = H(gtr, [-0.2, -2.6, 3.2])
    add('lcfa' + S, L_ + ' lateral circumflex femoral artery (descending branch)', 'a', [lc0, lc1, bcl('# femur', s, (0.12, 0.74, 0.85)), bcl('# femur', s, (0.2, 0.52, 0.85)), bcl('# femur', s, (0.25, 0.28, 0.8)), bcl('# femur', s, (0.3, 0.1, 0.8))], [0.12, 0.06], 'pfa' + S, s, term=1)
    add('lcfaa' + S, L_ + ' lateral circumflex femoral artery (ascending branch)', 'a', [lc1, H(neck, [0.2, -0.4, 1.8]), H(gtr, [0, 1.2, 1.4]), H(gtr, [0.2, 2.6, 0.4])], 0.06, 'lcfa' + S, s, term=1)
    add('lcfat' + S, L_ + ' lateral circumflex femoral artery (transverse branch)', 'a', [lc1, H(gtr, [0.9, -3.2, 1.2]), H(gtr, [0.9, -3.4, -1.2]), H(ltr, [-0.6, -0.4, -1.8])], 0.05, 'lcfa' + S, s, term=1)
    add('ligt' + S, L_ + ' artery of the ligamentum teres (foveal artery)', 'a', [at('obt' + S, 0.55), H(head, [-1.2, -0.8, 0.6]), H(head, [-0.9, -0.2, 0.2])], 0.025, 'obt' + S, s, term=1)
    ig = V['iglut' + S]['pts']
    add('cruc' + S, L_ + ' cruciate anastomosis (inferior gluteal to first perforating)', 'a', [ig[-2], H(ltr, [0.2, -0.2, -2.2]), V['perf1' + S]['pts'][-1]], 0.045, 'iglut' + S, s, term=1)
    sgp = V['sglut' + S]['pts']
    add('troch' + S, L_ + ' trochanteric anastomosis (deep branch of the superior gluteal)', 'a', [sgp[2], H(gtr, [0.4, 2.6, -1.4]), H(gtr, [0, 0.8, -0.6])], 0.045, 'sglut' + S, s, term=1)

    # ======================= knee =======================
    fl = box('# femur', s, lambda v: v[:, 1] < v[:, 1].min() + 5.5)
    tb = box('# tibia', s, lambda v: v[:, 1] > v[:, 1].max() - 4)
    pt = bone('# patella', s).v.mean(0)
    pp = 'pop' + S
    add('slg' + S, L_ + ' superior lateral genicular artery', 'a', [at(pp, 0.33), bp_(fl, s, 0.08, 0.75, 0.25, (0.5, 0, 0)), bp_(fl, s, -0.05, 0.8, 0.65, (0.4, 0, 0)), pt + mir([-1.9, 1.6, 0.3], s)], 0.045, pp, s, term=1)
    add('smg' + S, L_ + ' superior medial genicular artery', 'a', [at(pp, 0.33), bp_(fl, s, 0.92, 0.75, 0.25, (-0.5, 0, 0)), bp_(fl, s, 1.05, 0.8, 0.65, (-0.4, 0, 0)), pt + mir([1.9, 1.6, 0.3], s)], 0.045, pp, s, term=1)
    add('mgen' + S, L_ + ' middle genicular artery (to the cruciate ligaments)', 'a', [at(pp, 0.55), bp_(fl, s, 0.5, 0.1, 0.25), bp_(fl, s, 0.5, 0.05, 0.5)], 0.03, pp, s, term=1)
    fh = bone('# fibula', s).v; fhd = fh[fh[:, 1] > fh[:, 1].max() - 2.5].mean(0)
    add('ilg' + S, L_ + ' inferior lateral genicular artery', 'a', [at(pp, 0.85), bp_(tb, s, 0.05, 0.75, 0.15, (0.6, 0, 0)), fhd + mir([-0.2, 1.4, 1.0], s), bp_(tb, s, -0.02, 0.85, 0.9, (0.3, 0, 0)), pt + mir([-1.6, -2.0, 0.3], s)], 0.04, pp, s, term=1)
    add('img' + S, L_ + ' inferior medial genicular artery', 'a', [at(pp, 0.85), bp_(tb, s, 0.95, 0.55, 0.2, (-0.5, 0, 0)), bp_(tb, s, 1.02, 0.55, 0.7, (-0.4, 0, 0)), pt + mir([1.6, -2.0, 0.3], s)], 0.04, pp, s, term=1)
    sf = V['sfa' + S]['pts']
    add('dgen' + S, L_ + ' descending genicular artery', 'a', [at('sfa' + S, 0.93), bp_(fl, s, 1.0, 1.6, 0.6, (-0.6, 0, 0)), bp_(fl, s, 1.05, 0.9, 0.8, (-0.4, 0, 0)), pt + mir([2.0, 1.0, 0.1], s)], 0.045, 'sfa' + S, s, term=1)
    add('saphb' + S, L_ + ' saphenous branch of the descending genicular artery', 'a', [at('dgen' + S, 0.45), bp_(fl, s, 1.1, 0.5, 0.4, (-0.6, 0, 0)), bp_(tb, s, 1.05, 0.4, 0.4, (-0.8, 0, 0)), bcl('# tibia', s, (1.1, 0.75, 0.4))], 0.035, 'dgen' + S, s, term=1)
    ring = [pt + mir([np.cos(a) * 1.9, np.sin(a) * 2.2, 0.4], s) for a in np.linspace(0, 2 * np.pi, 13)]
    add('patring' + S, L_ + ' patellar anastomosis (circumpatellar ring)', 'a', ring, 0.035, 'slg' + S, s, term=1)
    add('atrec' + S, L_ + ' anterior tibial recurrent artery', 'a', [at('ata' + S, 0.1), bp_(tb, s, 0.25, 0.3, 1.0, (0, 0, 0.3)), pt + mir([-0.8, -2.4, 0.3], s)], 0.035, 'ata' + S, s, term=1)
    add('ptrec' + S, L_ + ' posterior tibial recurrent artery', 'a', [at('ata' + S, 0.03), bp_(tb, s, 0.4, 0.6, 0.05), bp_(tb, s, 0.45, 0.95, 0.15)], 0.025, 'ata' + S, s, term=1)
    add('cfib' + S, L_ + ' circumflex fibular artery', 'a', [at('tpt' + S, 0.4), fhd + mir([0.6, -1.4, -0.6], s), fhd + mir([-0.6, -1.6, 0.4], s), fhd + mir([-0.3, -1.4, 1.2], s)], 0.03, 'tpt' + S, s, term=1)
    add('gastv' + S, L_ + ' gastrocnemius (sural) veins', 'v', [p + mir([0.4, 0, -0.3], s) for p in V['sural' + S]['pts'][::-1][:-1]] + [at('popv' + S, 0.25)], [0.08, 0.12], 'popv' + S, s)

    # ======================= ankle and foot =======================
    tl = box('# tibia', s, lambda v: v[:, 1] < v[:, 1].min() + 4); fl2 = box('# fibula', s, lambda v: v[:, 1] < v[:, 1].min() + 4)
    mm = bp_(tl, s, 1.0, 0.2, 0.5); lm = bp_(fl2, s, 0.0, 0.2, 0.5)
    add('almal' + S, L_ + ' anterior lateral malleolar artery', 'a', [at('ata' + S, 0.9), lm + mir([0.3, 0.6, 1.4], s), lm + mir([0.5, -0.4, 0.4], s)], 0.03, 'ata' + S, s, term=1)
    add('ammal' + S, L_ + ' anterior medial malleolar artery', 'a', [at('ata' + S, 0.9), mm + mir([-0.3, 0.6, 1.4], s), mm + mir([-0.5, -0.4, 0.4], s)], 0.03, 'ata' + S, s, term=1)
    add('perfp' + S, L_ + ' perforating branch of the peroneal artery', 'a', [at('pera' + S, 0.85), bp_(fl2, s, 0.8, 1.2, 0.5, (-0.6, 0, 0)), bp_(fl2, s, 0.7, 0.9, 1.1, (-0.4, 0, 0.6)), lm + mir([0.3, 0.6, 1.4], s)], 0.03, 'pera' + S, s, term=1)
    ca = box('# calcaneus', s)
    add('mcalc' + S, L_ + ' medial calcaneal branches', 'a', [at('pta' + S, 0.88), bp_(ca, s, 1.05, 0.5, 0.3), bp_(ca, s, 0.95, 0.2, 0.1)], 0.03, 'pta' + S, s, term=1)
    add('lcalc' + S, L_ + ' lateral calcaneal branches', 'a', [V['pera' + S]['pts'][-1], bp_(ca, s, -0.05, 0.5, 0.3), bp_(ca, s, 0.05, 0.2, 0.1)], 0.03, 'pera' + S, s, term=1)
    cb = box('# cuboid bone', s)
    add('ltars' + S, L_ + ' lateral tarsal artery', 'a', [at('dpa' + S, 0.25), bp_(cb, s, 0.5, 1.05, 0.5), bp_(cb, s, -0.05, 0.9, 0.5)], 0.035, 'dpa' + S, s, term=1)
    add('fdma' + S, L_ + ' first dorsal metatarsal artery', 'a', [V['dpa' + S]['pts'][-2], bcl('# first metatarsal bone', s, (0.0, 1.0, 0.7)), bcl('Proximal phalanx of # great toe', s, (0.1, 1.0, 0.6)) if any(p.name.lower() == ('proximal phalanx of %s great toe' % ('right' if s == 'R' else 'left')) for p in PP) else bcl('# first metatarsal bone', s, (0.0, 1.0, 1.0))], 0.03, 'dpa' + S, s, term=1)

    # ======================= wrist and hand =======================
    rb = box('# radius', s, lambda v: v[:, 1] < v[:, 1].min() + 3); ub = box('# ulna', s, lambda v: v[:, 1] < v[:, 1].min() + 3)
    rd = V['rad' + S]['pts']
    snuff = bp_(rb, s, 0.0, 0.0, 0.3, (0.3, -0.6, 0))
    add('radsn' + S, L_ + ' radial artery in the anatomical snuffbox', 'a', [rd[-2], bp_(rb, s, 0.05, 0.3, 0.75, (0.3, 0, 0)), snuff, V['dpa_arch' + S]['pts'][1]], 0.07, 'rad' + S, s)
    add('dcarp' + S, L_ + ' dorsal carpal arch', 'a', [snuff, bp_(rb, s, 0.5, -0.3, -0.05, (0, -0.4, -0.3)), bp_(ub, s, 0.5, -0.3, -0.05, (0, -0.4, -0.3)), bp_(ub, s, 1.0, -0.2, 0.3, (-0.2, -0.4, 0))], 0.035, 'radsn' + S, s, term=1)
    add('spbr' + S, L_ + ' superficial palmar branch of the radial artery', 'a', [at('rad' + S, 0.93), bcl('# first metacarpal bone', s, (0.5, 0.0, 1.0), (0, 0, 0.5)), V['spa_arch' + S]['pts'][-1]], 0.04, 'rad' + S, s, term=1)
    add('pcarp' + S, L_ + ' palmar carpal arch', 'a', [at('rad' + S, 0.9), bp_(rb, s, 0.5, -0.2, 1.05, (0, -0.4, 0.2)), bp_(ub, s, 0.5, -0.2, 1.05, (0, -0.4, 0.2)), at('uln' + S, 0.9)], 0.03, 'rad' + S, s, term=1)
