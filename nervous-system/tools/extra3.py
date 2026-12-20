# Round 5 additions (2026-12-20): the named nerves, branches, ganglia and autonomic plexuses still missing after
# extra.py and extra2.py (audit against a full list of cranial, cervical, brachial, thoracic, lumbar, sacral and
# autonomic nerves). Appended to ../nerves.json; safe to re-run (it first removes everything marked x3).
# Anchors: the traced nerves already in nerves.json, BodyParts3D muscles/bones (body.py), the skin surface, and the
# vascular simulator's arteries (../../vascular/vessels.json) for the plexuses that ride on vessels.
#   python3 extra3.py        (needs numpy and trimesh; run after extra2.py)
import json, numpy as np, trimesh, body
P = body.load()
SKIN = body.find(P, 'skin', 'M'); SKM = trimesh.Trimesh(SKIN.v, SKIN.f, process=False)
D = json.load(open('../nerves.json')); D['nerves'] = [n for n in D['nerves'] if not n.get('x3')]
NB = {n['k']: n for n in D['nerves']}
VES = {v['k']: v for v in json.load(open('../../vascular/vessels.json'))['v']}
OUT = []
def R(a): return [round(float(x), 2) for x in a]
def S(sd, x, y, z): return np.array([x if sd == 'R' else -x, y, z], float)
def NP(k): return [np.array(p, float) for p in NB[k]['pts']]
def VP(k): return [np.array(p, float) for p in VES[k]['pts']]
def along(pts, t):
    pts = np.array(pts, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; x = t * d[-1]
    i = int(min(max(np.searchsorted(d, x, side='right') - 1, 0), len(pts) - 2)); f = (x - d[i]) / max(1e-9, d[i + 1] - d[i])
    return pts[i] * (1 - f) + pts[i + 1] * f
def aty(pts, y):
    for a, b in zip(pts[:-1], pts[1:]):
        if (a[1] - y) * (b[1] - y) <= 0 and a[1] != b[1]: f = (y - a[1]) / (b[1] - a[1]); return a * (1 - f) + b * f
    return min(pts, key=lambda p: abs(p[1] - y)).copy()
def toSkin(p, d, depth=0.22):
    p = np.asarray(p, float); d = np.asarray(d, float); d = d / np.linalg.norm(d)
    loc, _, _ = SKM.ray.intersects_location(np.array([p]), np.array([d]))
    if not len(loc): return p
    return loc[np.argmin(np.linalg.norm(loc - p, axis=1))] - d * depth
def cent(name, sd):
    p = body.find(P, name, sd)
    return None if p is None else p.v.mean(0)
def bone(name, sd): return body.find(P, name, sd)
def add(k, n, sd, pts, r, g, **kw):
    kw = {a: b for a, b in kw.items() if b is not None}
    OUT.append(dict(k=k + ('' if sd == 'M' else '_' + sd), n=n, side=sd, pts=[R(p) for p in pts], r=r, g=g, x3=1, **kw))
def mb(k, n, sd, trunk, t, muscle, roots, par, frac=0.7, r=0.035, bend=None):
    c = cent(muscle, sd)
    if c is None: print('  no muscle', muscle); return
    a = along(trunk, t); m = a + (c - a) * 0.45 + (np.zeros(3) if bend is None else bend)
    add(k, n, sd, [a, m, a + (c - a) * frac], r, 'nerve', roots=roots, par=par, mb=1)
def gang(k, n, sd, c, axis, length, r, g='auto', **kw):
    c = np.asarray(c, float); a = np.asarray(axis, float); a = a / np.linalg.norm(a)
    add(k, n, sd, [c - a * length / 2, c - a * length / 4, c, c + a * length / 4, c + a * length / 2], r, g, ganglion=1, **kw)
def seg(pts, t0, t1, n=8): return [along(pts, t0 + (t1 - t0) * i / (n - 1)) for i in range(n)]
def helix(pts, t0, t1, rad, turns, phase, n=36):
    """A strand winding around a vessel centreline: how autonomic plexuses ride on arteries."""
    out = []
    for i in range(n):
        t = t0 + (t1 - t0) * i / (n - 1); c = along(pts, t); c2 = along(pts, min(1, t + 0.01)); c1 = along(pts, max(0, t - 0.01))
        ax = c2 - c1; ax /= max(1e-9, np.linalg.norm(ax))
        u = np.cross(ax, [0, 1, 0]) if abs(ax[1]) < 0.9 else np.cross(ax, [1, 0, 0]); u /= np.linalg.norm(u); v = np.cross(ax, u)
        a = phase + 2 * np.pi * turns * i / (n - 1); out.append(c + rad * (np.cos(a) * u + np.sin(a) * v))
    return out
def plexus(k, n, sd, pts, t0, t1, rad=0.32, turns=2.5, **kw):
    """Two interlacing strands round a vessel, stored as one structure (pts joined by a short bridge)."""
    a = helix(pts, t0, t1, rad, turns, 0); b = helix(pts, t0, t1, rad, turns, np.pi)
    add(k, n, sd, a + b[::-1], kw.pop('r', 0.03), 'auto', **kw)
def back(x, y, depth=0.3):
    loc, _, _ = SKM.ray.intersects_location(np.array([[x, y, -60.0]]), np.array([[0, 0, 1.0]]))
    return np.array([x, y, loc[:, 2].min() + depth]) if len(loc) else None

EYE = body.find(P, 'eyeball', 'M')
for sd in 'RL':
    dv = lambda x, y, z: S(sd, x, y, z); A = dv; lat = -1 if sd == 'R' else 1
    ev = EYE.v[(EYE.v[:, 0] < 0) if sd == 'R' else (EYE.v[:, 0] > 0)]; eye = ev.mean(0); er = (ev.max(0) - ev.min(0)).mean() / 2
    cn3, v1, v2, v3, nc, io, zy, my, mn = (NP(k + '_' + sd) for k in ('cn3', 'cn5_1', 'cn5_2', 'cn5_3', 'cn5_nc', 'cn5_io', 'cn5_zy', 'cn5_my', 'cn5_mn'))
    cn7, cn8, cn9, cn10, acc = (NP(k + '_' + sd) for k in ('cn7', 'cn8', 'cn9', 'cn10', 'n_acc_c'))
    ptp = np.array(NB['g_ptp_' + sd]['pts'][2]); otic = np.array(NB['g_otic_' + sd]['pts'][2]); scg = NP('g_scg_' + sd)
    # =================== cranial nerves ===================
    s3 = cn3[3]
    add('cn3_sd', 'Oculomotor nerve: superior division (superior rectus, levator palpebrae superioris)', sd,
        [s3, s3 + dv(0, 0.5, 0.7), eye + dv(0, er + 0.15, -er * 0.9), eye + dv(0, er + 0.12, -er * 0.2)], 0.035, 'cranial', cn=3, par='cn3')
    add('cn3_id', 'Oculomotor nerve: inferior division (medial and inferior rectus, inferior oblique, ciliary ganglion)', sd,
        [s3, s3 + dv(0, -0.45, 0.6), eye + dv(0.25, -er - 0.1, -er * 0.9), eye + dv(-0.2, -er - 0.1, 0.1), eye + dv(-0.55, -er * 0.8, er * 0.5)], 0.035, 'cranial', cn=3, par='cn3')
    add('cn3_mr', 'Oculomotor branch to medial rectus', sd, [eye + dv(0.25, -er - 0.1, -er * 0.9), eye + dv(er * 0.7, -er * 0.5, -er * 0.8), eye + dv(er + 0.12, 0, -er * 0.3)], 0.03, 'cranial', cn=3, par='cn3')
    fr0 = v1[2]
    add('cn5_fr', 'Frontal nerve (V1, roof of the orbit; splits into supraorbital and supratrochlear)', sd,
        [fr0, eye + dv(0, er + 0.35, -er * 0.6), eye + dv(0, er + 0.4, er * 0.4), eye + dv(0.1, er + 0.35, er * 0.95)], 0.04, 'cranial', cn=5, div=1, par='cn5_1')
    add('cn5_lci', 'Long ciliary nerves (V1; cornea, corneal reflex, sympathetic fibres to the pupil dilator)', sd,
        [nc[1], nc[1] + (eye - nc[1]) * 0.45 + dv(0, 0.2, 0), eye + dv(0.25, 0.15, -er - 0.05)], 0.025, 'cranial', cn=5, div=1, par='cn5_nc')
    add('cn5_ae', 'Anterior ethmoidal nerve (V1; nasal cavity, becomes the external nasal nerve)', sd,
        [nc[-1], A(-0.7, nc[-1][1] + 0.1, nc[-1][2] + 0.8), A(-0.45, nc[-1][1] - 0.4, nc[-1][2] + 1.5), A(-0.35, nc[-1][1] - 1.8, nc[-1][2] + 2.8)], 0.03, 'cranial', cn=5, div=1, par='cn5_nc')
    add('cn5_pe', 'Posterior ethmoidal nerve (V1; sphenoid and posterior ethmoid sinuses)', sd,
        [nc[1], A(-0.9, nc[1][1] + 0.15, nc[1][2] + 0.7), A(-0.5, nc[1][1] + 0.1, nc[1][2] + 1.1)], 0.025, 'cranial', cn=5, div=1, par='cn5_nc')
    add('cn5_tent', 'Tentorial nerve (meningeal branch of V1; dura of the tentorium and falx)', sd,
        [v1[1], v1[1] + dv(0.4, 0.6, -1.3), v1[1] + dv(0.5, 1.4, -3.6), v1[1] + dv(0.2, 2.4, -6.6)], 0.025, 'cranial', cn=5, div=1, par='cn5_1')
    add('cn5_np', 'Nasopalatine nerve (V2; nasal septum, palate behind the upper incisors)', sd,
        [ptp, A(-0.5, ptp[1] + 0.3, ptp[2] + 0.9), A(-0.2, ptp[1] - 0.5, ptp[2] + 2.8), A(-0.12, ptp[1] - 1.8, ptp[2] + 4.3)], 0.03, 'cranial', cn=5, div=2, par='cn5_2')
    add('cn5_lp', 'Lesser palatine nerves (V2; soft palate, tonsil)', sd,
        [ptp, ptp + dv(0.15, -1.0, 0.0), ptp + dv(0.6, -1.8, 0.3), ptp + dv(0.9, -2.1, -0.1)], 0.025, 'cranial', cn=5, div=2, par='cn5_2')
    m1 = cent('upper first molar', sd); pm = cent('upper second premolar', sd); ca = cent('upper canine', sd)
    p0 = along(v2, 0.55)
    add('cn5_psa', 'Posterior superior alveolar nerve (V2; upper molars, maxillary sinus)', sd,
        [p0, p0 + dv(-0.9, -0.5, 0.4), m1 + dv(-0.8, 1.1, -0.6), m1 + dv(-0.2, 0.55, 0)], 0.03, 'cranial', cn=5, div=2, par='cn5_2')
    q0 = along(io, 0.3)
    add('cn5_msa', 'Middle superior alveolar nerve (V2; upper premolars)', sd, [q0, q0 + dv(-0.3, -1.0, 0.2), pm + dv(-0.2, 0.6, 0)], 0.025, 'cranial', cn=5, div=2, par='cn5_io')
    q1 = along(io, 0.55)
    add('cn5_asa', 'Anterior superior alveolar nerve (V2; upper canine and incisors)', sd, [q1, q1 + dv(0.3, -1.0, 0.1), ca + dv(0, 0.7, -0.1)], 0.025, 'cranial', cn=5, div=2, par='cn5_io')
    z1 = zy[-1]
    add('cn5_zt', 'Zygomaticotemporal nerve (V2; skin of the temple; carries the lacrimal secretomotor fibres)', sd,
        [z1, z1 + dv(-0.6, 0.6, -1.0), toSkin(z1 + dv(-1.0, 1.6, -2.6), dv(-1, 0.1, 0), 0.2), toSkin(z1 + dv(-1.0, 3.2, -3.4), dv(-1, 0.2, 0), 0.2)], 0.025, 'cranial', cn=5, div=2, par='cn5_zy')
    add('cn5_zf', 'Zygomaticofacial nerve (V2; skin over the cheekbone)', sd,
        [z1, z1 + dv(-0.4, -0.4, 0.6), toSkin(z1 + dv(-0.5, -0.9, 1.0), dv(-0.6, 0, 0.8), 0.2)], 0.025, 'cranial', cn=5, div=2, par='cn5_zy')
    add('cn5_pha', 'Pharyngeal nerve (V2; mucosa of the nasopharynx)', sd, [ptp, ptp + dv(0.8, -0.2, -0.8), ptp + dv(1.5, -0.5, -1.4)], 0.025, 'cranial', cn=5, div=2, par='cn5_2')
    add('cn5_mm', 'Meningeal branch of V2 (middle meningeal nerve; dura of the middle cranial fossa)', sd,
        [v2[0], v2[0] + dv(-0.6, 0.4, -0.4), v2[0] + dv(-1.6, 1.4, -0.3), v2[0] + dv(-2.6, 2.6, -0.6)], 0.025, 'cranial', cn=5, div=2, par='cn5_2')
    mma = VP('mma_' + sd)
    add('cn5_ns', 'Nervus spinosus (meningeal branch of V3; enters the skull with the middle meningeal artery)', sd,
        [v3[1], v3[1] + dv(-0.8, 0.0, 0.6), along(mma, 0.08) + dv(0.15, 0, 0), along(mma, 0.25) + dv(0.15, 0, 0), along(mma, 0.45) + dv(0.15, 0, 0)], 0.025, 'cranial', cn=5, div=3, par='cn5_3')
    mb('cn5_mpt', 'Nerve to medial pterygoid (V3; also supplies tensor veli palatini and tensor tympani)', sd, v3, 0.12, 'medial pterygoid', None, 'cn5_3', frac=0.6)
    mb('cn5_lpt', 'Nerve to lateral pterygoid (V3; opens the jaw and moves it sideways)', sd, v3, 0.18, 'upper head of lateral pterygoid', None, 'cn5_3', frac=0.6)
    add('cn5_tvp', 'Nerve to tensor veli palatini (V3; opens the Eustachian tube on swallowing)', sd, [otic, otic + dv(0.5, -0.6, 0.3), otic + dv(0.9, -1.2, 0.6)], 0.022, 'cranial', cn=5, div=3, par='cn5_3')
    add('cn5_tt', 'Nerve to tensor tympani (V3; damps loud chewing sounds)', sd, [otic, otic + dv(-0.4, 0.6, -1.0), otic + dv(-0.7, 1.1, -2.0)], 0.022, 'cranial', cn=5, div=3, par='cn5_3')
    mb('cn5_ad', 'Nerve to anterior belly of digastric (V3, from the nerve to mylohyoid)', sd, my, 0.95, 'anterior belly of digastric', None, 'cn5_my', frac=0.7)
    lc, li = cent('lower canine', sd), cent('lower central incisor', sd)
    add('cn5_inc', 'Incisive nerve (V3, end of the inferior alveolar nerve; lower canine and incisors)', sd, [mn[0], lc + dv(0, -0.6, -0.15), li + dv(0, -0.6, -0.15)], 0.025, 'cranial', cn=5, div=3, par='cn5_ia')
    # facial nerve branches
    add('cn7_ni', 'Nervus intermedius (VII: taste, tears, saliva, skin of the ear)', sd, [p + dv(0, -0.18, 0.12) for p in cn7[:3]], 0.03, 'cranial', cn=7, par='cn7')
    st = along(cn7, 0.72)
    add('cn7_st', 'Nerve to stapedius (VII; loss gives hyperacusis)', sd, [st, st + dv(0.25, 0.15, 0.25), st + dv(0.45, 0.2, 0.35)], 0.02, 'cranial', cn=7, par='cn7')
    mb('cn7_dg', 'Facial branch to posterior belly of digastric', sd, cn7, 0.9, 'posterior belly of digastric', None, 'cn7', frac=0.55, r=0.03)
    mb('cn7_sh', 'Facial branch to stylohyoid', sd, cn7, 0.9, 'stylohyoid', None, 'cn7', frac=0.6, r=0.03)
    gp = NP('cn7_gp_' + sd); vj = gp[2] + (gp[3] - gp[2]) * 0.15
    add('n_ptc', 'Nerve of the pterygoid canal (Vidian nerve: greater + deep petrosal, to the pterygopalatine ganglion)', sd, [vj + dv(-0.08, 0, 0), (vj + ptp) / 2 + dv(-0.1, 0.05, 0), ptp + dv(-0.05, 0, -0.1)], 0.035, 'cranial', cn=7, par='cn7_gp')
    ica = VP('ica_' + sd); ic0 = along(ica, 0.78)
    add('n_dpet', 'Deep petrosal nerve (sympathetic fibres from the internal carotid plexus)', sd, [ic0, (ic0 + vj) / 2 + dv(0, 0.2, 0), vj], 0.025, 'auto', par='symp')
    # VIII
    e8 = cn8[-1]
    add('cn8_c', 'Cochlear nerve (VIII; hearing)', sd, [p + dv(0, -0.13, 0.12) for p in cn8] + [e8 + dv(-0.35, -0.22, 0.45)], 0.04, 'cranial', cn=8, par='cn8')
    add('cn8_sv', 'Superior vestibular nerve (VIII; utricle, anterior and lateral canals)', sd, [p + dv(0, 0.13, -0.05) for p in cn8] + [e8 + dv(-0.45, 0.3, -0.05)], 0.035, 'cranial', cn=8, par='cn8')
    add('cn8_iv', 'Inferior vestibular nerve (VIII; saccule, posterior canal)', sd, [p + dv(0, -0.05, -0.15) for p in cn8] + [e8 + dv(-0.45, -0.2, -0.35)], 0.035, 'cranial', cn=8, par='cn8')
    gang('g_spir', 'Spiral ganglion (cochlear neurons in the modiolus)', sd, e8 + dv(-0.4, -0.25, 0.5), dv(-0.3, 0.2, 0.6), 0.45, 0.07, g='cranial', cn=8)
    gang('g_scar', 'Vestibular (Scarpa) ganglion', sd, e8 + dv(0.15, 0.03, -0.02), dv(1, 0, 0), 0.5, 0.08, g='cranial', cn=8)
    # IX
    a9 = cn9[0] + (cn9[1] - cn9[0]) * 0.8; b9 = cn9[1] + (cn9[2] - cn9[1]) * 0.22
    gang('g_9s', 'Superior ganglion of glossopharyngeal nerve (IX, in the jugular foramen)', sd, a9, cn9[1] - cn9[0], 0.35, 0.065, g='cranial', cn=9)
    gang('g_9i', 'Inferior (petrosal) ganglion of glossopharyngeal nerve (IX; taste and carotid body neurons)', sd, b9, cn9[2] - cn9[1], 0.5, 0.08, g='cranial', cn=9)
    s9 = along(cn9, 0.55)
    add('cn9_sp', 'Nerve to stylopharyngeus (IX; the only muscle IX moves)', sd, [s9, s9 + dv(0.45, -0.4, 0.35), s9 + dv(0.9, -0.9, 0.5)], 0.025, 'cranial', cn=9, par='cn9')
    add('cn9_ph', 'Pharyngeal branches of IX (sensory limb of the gag reflex)', sd, [s9, s9 + dv(0.8, -0.3, 0.2), s9 + dv(1.6, -0.5, 0.4), s9 + dv(2.0, -0.7, 0.55)], 0.025, 'cranial', cn=9, par='cn9')
    t9 = along(cn9, 0.78)
    add('cn9_tn', 'Tonsillar branches of IX (palatine tonsil; referred ear pain after tonsillectomy)', sd, [t9, t9 + dv(0.35, 0.6, 0.3), t9 + dv(0.6, 1.2, 0.35)], 0.022, 'cranial', cn=9, par='cn9')
    e9 = cn9[-1]
    add('cn9_lg', 'Lingual branches of IX (taste and touch, posterior third of the tongue)', sd, [e9, e9 + dv(0.5, 0.5, 0.3), e9 + dv(0.9, 0.9, 0.7), e9 + dv(1.15, 1.0, 1.4)], 0.025, 'cranial', cn=9, par='cn9')
    # X
    a10 = cn10[0] + (cn10[1] - cn10[0]) * 0.85; b10 = cn10[1] + (cn10[2] - cn10[1]) * 0.33
    gang('g_10s', 'Superior (jugular) ganglion of vagus (X; skin of the ear canal, dura)', sd, a10, cn10[1] - cn10[0], 0.35, 0.075, g='cranial', cn=10)
    gang('g_10i', 'Inferior (nodose) ganglion of vagus (X; sensory neurons of heart, lungs and gut)', sd, b10, cn10[2] - cn10[1], 0.9, 0.1, g='cranial', cn=10)
    add('cn10_mn', 'Meningeal branch of vagus (dura of the posterior cranial fossa)', sd, [a10, a10 + dv(0.3, 0.5, -1.0), a10 + dv(0.5, 1.0, -2.4)], 0.022, 'cranial', cn=10, par='cn10')
    ph = NP('cn10_ph_' + sd)[-1]
    add('p_phar', 'Pharyngeal plexus (IX, X and sympathetic fibres on the middle constrictor)', sd,
        [ph + dv(0, 1.0, 0), ph + dv(0.35, 0.4, 0.15), ph + dv(-0.1, -0.3, 0.1), ph + dv(0.35, -1.0, 0.2), ph + dv(-0.05, -1.7, 0.15), ph + dv(0.3, -2.4, 0.2)], 0.025, 'auto', par='cn10')
    # XI cranial root, XI muscular branches
    add('cn11_cr', 'Cranial root of accessory nerve (joins the vagus; larynx and palate)', sd, [A(-0.75, 149.9, 8.0), A(-1.8, 150.0, 7.75), a10 + dv(0.2, -0.05, 0.05)], 0.03, 'cranial', cn=11, par='cn10')
    mb('mb_scm', 'Accessory branch to sternocleidomastoid (turns the head to the opposite side)', sd, acc, 0.46, 'sternocleidomastoid', ['C1', 'C2', 'C3'], 'n_acc_c', frac=0.5, r=0.04)
    mb('mb_trap', 'Accessory branch to trapezius (shoulder shrug)', sd, acc, 0.93, 'descending part of trapezius', ['C3', 'C4'], 'n_acc_c', frac=0.5, r=0.04)
    # sympathetic head and neck
    add('n_icp', 'Internal carotid nerve and plexus (sympathetic to the eye, face and cerebral arteries)', sd,
        [scg[-1]] + [along(ica, t) + dv(0.22, 0, -0.15) for t in (0.25, 0.45, 0.65, 0.85, 1.0)], 0.03, 'auto', par='symp')
    eca = VP('eca_' + sd)
    add('n_ecp', 'External carotid plexus (sympathetic: sweating and blood vessels of the face)', sd,
        [scg[2], (scg[2] + along(eca, 0.15)) / 2 + dv(-0.2, 0, 0.2)] + [along(eca, t) + dv(0.2, 0, 0.2) for t in (0.2, 0.5, 0.8, 1.0)], 0.025, 'auto', par='symp')
    mcg, stel = NP('g_mcg_' + sd)[2], NP('g_stel_' + sd)[2]; sub = VP('sub_' + sd)
    sa = along(sub, 0.25)
    add('n_ansa_sub', 'Ansa subclavia (sympathetic loop around the subclavian artery)', sd, [mcg, sa + dv(0, 0.4, 0.65), sa + dv(0, -0.55, 0.55), sa + dv(0, -0.8, -0.3), stel], 0.03, 'auto', par='symp')
    gang('g_vert', 'Vertebral ganglion (small sympathetic ganglion by the vertebral artery)', sd, mcg + (stel - mcg) * 0.38 + dv(0.15, 0, -0.35), stel - mcg, 0.4, 0.07)
    vert = VP('vert_' + sd)
    add('n_vertn', 'Vertebral nerve (sympathetic plexus on the vertebral artery)', sd, [stel] + [along(vert, t) + dv(0.18, 0, -0.18) for t in (0.08, 0.25, 0.45, 0.6)], 0.025, 'auto', par='symp')
    # =================== cervical plexus ===================
    d1 = NP('dr_C1_' + sd)
    mb('n_subocc', 'Suboccipital nerve (C1 dorsal ramus; suboccipital muscles, no skin)', sd, d1, 0.7, 'rectus capitis posterior major', ['C1'], 'dr_C1', frac=0.8)
    mb('mb_obl_s', 'Suboccipital branch to obliquus capitis superior', sd, d1, 0.7, 'obliquus capitis superior', ['C1'], 'dr_C1', frac=0.8, r=0.03)
    mb('mb_obl_i', 'Suboccipital branch to obliquus capitis inferior', sd, d1, 0.7, 'obliquus capitis inferior', ['C1'], 'dr_C1', frac=0.8, r=0.03)
    mb('mb_lcap', 'Cervical plexus branches to longus capitis (C1 to C3)', sd, NP('sn_C2_' + sd), 1.0, 'longus capitis', ['C1', 'C2', 'C3'], 'cp_roots', frac=0.7)
    mb('mb_lcol', 'Cervical plexus branches to longus colli (C2 to C6)', sd, NP('sn_C3_' + sd), 1.0, 'vertical intermediate part of longus colli', ['C2', 'C3', 'C4'], 'cp_roots', frac=0.7)
    mb('mb_rca', 'C1 branches to rectus capitis anterior and lateralis', sd, NP('sn_C1_' + sd), 1.0, 'rectus capitis lateralis', ['C1'], 'cp_roots', frac=0.8, r=0.03)
    mb('mb_levs', 'Cervical plexus branches to levator scapulae (C3, C4)', sd, NP('sn_C4_' + sd), 1.0, 'levator scapulae', ['C3', 'C4'], 'cp_roots', frac=0.45)
    mb('mb_scal', 'Ventral rami branches to the scalene muscles (C4 to C8)', sd, NP('sn_C5_' + sd), 1.0, 'scalenus medius', ['C4', 'C5', 'C6'], 'bp_root', frac=0.6)
    phr, sclv = NP('n_phr_' + sd), NP('n_sclv_' + sd)
    a = along(sclv, 0.35); b = along(phr, 0.3)
    add('n_aphr', 'Accessory phrenic nerve (C5, from the nerve to subclavius; joins the phrenic)', sd, [a, (a + b) / 2 + dv(-0.2, 0, 0.6), b], 0.03, 'nerve', roots=['C5'], par='n_phr')
    pe = phr[-1]
    add('n_phab', 'Phrenicoabdominal branches (phrenic below the diaphragm; referred shoulder-tip pain)', sd, [pe, pe + dv(0.5, -1.0, -0.6), pe + dv(1.4, -2.2, -1.4), pe + dv(2.4, -3.1, -2.2)], 0.03, 'nerve', roots=['C3', 'C4', 'C5'], par='n_phr')
    # =================== brachial plexus branches ===================
    rad, pin, ain, med, uln, udb, ssc, ds, lp, mpn = (NP(k + '_' + sd) for k in ('n_rad', 'n_pin', 'n_ain', 'n_med', 'n_uln', 'n_udb', 'n_ssc', 'n_ds', 'n_lp', 'n_mp'))
    mb('mb_subs', 'Upper subscapular nerve to subscapularis (C5, C6)', sd, ssc, 0.3, 'subscapularis', ['C5', 'C6'], 'n_ssc', frac=0.55)
    mb('mb_tmaj', 'Lower subscapular nerve to teres major (C5, C6)', sd, ssc, 0.95, 'teres major', ['C5', 'C6'], 'n_ssc', frac=0.6)
    mb('mb_rhmaj', 'Dorsal scapular branch to rhomboid major', sd, ds, 0.9, 'rhomboid major', ['C5'], 'n_ds', frac=0.55)
    mb('mb_rhmin', 'Dorsal scapular branch to rhomboid minor', sd, ds, 0.7, 'rhomboid minor', ['C5'], 'n_ds', frac=0.6)
    mb('mb_pmajc', 'Lateral pectoral branch to clavicular head of pectoralis major', sd, lp, 0.8, 'clavicular part of pectoralis major', ['C5', 'C6', 'C7'], 'n_lp', frac=0.55)
    mb('mb_pmajs', 'Lateral pectoral branch to sternocostal head of pectoralis major', sd, lp, 1.0, 'sternocostal part of pectoralis major', ['C5', 'C6', 'C7'], 'n_lp', frac=0.45)
    mb('mb_pmin', 'Medial pectoral branch to pectoralis minor', sd, mpn, 0.6, 'pectoralis minor', ['C8', 'T1'], 'n_mp', frac=0.6)
    mb('mb_pmaja', 'Medial pectoral branch to lower (abdominal) pectoralis major', sd, mpn, 1.0, 'abdominal part of pectoralis major', ['C8', 'T1'], 'n_mp', frac=0.45)
    mb('mb_trilg', 'Radial branch to long head of triceps', sd, rad, 0.1, 'long head of triceps brachii', ['C6', 'C7', 'C8'], 'n_rad', frac=0.5)
    mb('mb_trilt', 'Radial branch to lateral head of triceps', sd, rad, 0.3, 'lateral head of triceps brachii', ['C6', 'C7', 'C8'], 'n_rad', frac=0.6)
    mb('mb_trimd', 'Ulnar collateral nerve (radial branch to medial head of triceps)', sd, rad, 0.2, 'medial head of triceps brachii', ['C6', 'C7', 'C8'], 'n_rad', frac=0.75)
    mb('mb_ecrb', 'Radial (deep branch) to extensor carpi radialis brevis', sd, rad, 0.62, 'extensor carpi radialis brevis', ['C7', 'C8'], 'n_rad', frac=0.55)
    mb('mb_sup2', 'Posterior interosseous branch to supinator (PIN passes through it at the arcade of Frohse)', sd, pin, 0.08, 'supinator', ['C6', 'C7'], 'n_pin', frac=0.55)
    mb('mb_edm', 'Posterior interosseous branch to extensor digiti minimi', sd, pin, 0.42, 'extensor digiti minimi', ['C7', 'C8'], 'n_pin')
    mb('mb_epb', 'Posterior interosseous branch to extensor pollicis brevis', sd, pin, 0.6, 'extensor pollicis brevis', ['C7', 'C8'], 'n_pin')
    mb('mb_pl', 'Median branch to palmaris longus', sd, med, 0.62, 'palmaris longus', ['C7', 'C8'], 'n_med', frac=0.55)
    mb('mb_fdpm', 'Anterior interosseous branch to flexor digitorum profundus (index, middle)', sd, ain, 0.2, 'flexor digitorum profundus', ['C8', 'T1'], 'n_ain', frac=0.45)
    rmb = NP('n_rmb_' + sd)
    mb('mb_fpbs', 'Recurrent median branch to flexor pollicis brevis (superficial head)', sd, rmb, 0.8, 'superficial head of flexor pollicis brevis', ['C8', 'T1'], 'n_rmb', frac=0.7, r=0.03)
    pm2, pm3 = NP('n_pdig_m_2_' + sd), NP('n_pdig_m_3_' + sd)
    mb('mb_lum12', 'Median branches to the 1st and 2nd lumbricals', sd, pm2, 0.3, 'set of lumbricals of hand', ['C8', 'T1'], 'n_med1', frac=0.55, r=0.025)
    mb('mb_lum34', 'Deep ulnar branches to the 3rd and 4th lumbricals', sd, udb, 0.55, 'set of lumbricals of hand', ['C8', 'T1'], 'n_udb', frac=0.6, r=0.025)
    mb('mb_addp', 'Deep ulnar branch to adductor pollicis (Froment sign)', sd, udb, 0.95, 'oblique head of adductor pollicis', ['C8', 'T1'], 'n_udb', frac=0.6, r=0.03)
    mb('mb_addpt', 'Deep ulnar branch to adductor pollicis (transverse head)', sd, udb, 0.9, 'transverse head of adductor pollicis', ['C8', 'T1'], 'n_udb', frac=0.6, r=0.03)
    mb('mb_dio', 'Deep ulnar branches to the dorsal interossei (finger abduction)', sd, udb, 0.7, 'set of dorsal interossei of hand', ['C8', 'T1'], 'n_udb', frac=0.6, r=0.03)
    mb('mb_pio', 'Deep ulnar branches to the palmar interossei (finger adduction)', sd, udb, 0.6, 'set of palmar interossei of hand', ['C8', 'T1'], 'n_udb', frac=0.6, r=0.03)
    mb('mb_fdmh', 'Deep ulnar branch to flexor digiti minimi (hand)', sd, udb, 0.2, 'flexor digiti minimi brevis of hand', ['C8', 'T1'], 'n_udb', frac=0.6, r=0.03)
    mb('mb_odmh', 'Deep ulnar branch to opponens digiti minimi (hand)', sd, udb, 0.25, 'opponens digiti minimi of hand', ['C8', 'T1'], 'n_udb', frac=0.6, r=0.03)
    mb('mb_fpbd', 'Deep ulnar branch to flexor pollicis brevis (deep head)', sd, udb, 0.97, 'deep head of flexor pollicis brevis', ['C8', 'T1'], 'n_udb', frac=0.6, r=0.03)
    ue = uln[-1]
    add('n_usb', 'Superficial branch of ulnar nerve (palmaris brevis; skin of little finger and half the ring finger)', sd, [ue, ue + dv(0.05, -0.8, 0.35), ue + dv(-0.1, -1.6, 0.6)], 0.05, 'nerve', roots=['C8', 'T1'], par='n_uln')
    u8 = aty(uln, ue[1] + 6)
    add('n_upcb', 'Palmar cutaneous branch of ulnar nerve (skin of the hypothenar eminence)', sd,
        [u8, toSkin(u8 + dv(0.1, -3.0, 0.4), (0, 0, 1), 0.2), toSkin(ue + dv(0.4, -2.0, 0.5), (0, 0, 1), 0.2)], 0.03, 'nerve', roots=['C8'], par='n_uln')
    m0, u0 = along(med, 0.55), along(uln, 0.62)
    add('n_mga', 'Martin-Gruber anastomosis (median to ulnar in the forearm; about 1 in 6 people)', sd, [m0, (m0 + u0) / 2 + dv(0, -0.4, -0.3), u0], 0.03, 'nerve', roots=['C8', 'T1'], par='n_med')
    # the second proper palmar digital nerve of the thumb, index, middle and little fingers
    for key, fn, nerve in (('n_pdig_m_1', 'thumb', 'median'), ('n_pdig_m_2', 'index finger', 'median'), ('n_pdig_m_3', 'middle finger', 'median'), ('n_pdig_u_6', 'little finger', 'ulnar')):
        ex = NP(key + '_' + sd); pr, di = cent('proximal phalanx of ' + fn, sd), cent('distal phalanx of ' + fn, sd)
        if pr is None or di is None: print('  no phalanx', fn); continue
        axis = di - pr; axis /= np.linalg.norm(axis)
        nrm = np.array([0, 0, 1.0]) if fn != 'thumb' else S(sd, 0.7, 0, 0.7) / np.linalg.norm([0.7, 0.7])
        sdir = np.cross(axis, nrm); sdir /= np.linalg.norm(sdir)
        c = (pr + di) / 2; e = ex[-1]
        radial = ((e - c) @ sdir) * (sdir[0] * lat) > 0   # sdir[0]*lat > 0: +sdir points to the radial (lateral) side
        new = [ex[0], ex[1]] + [p - 2 * ((p - c) @ sdir) * sdir * min(1, i / 2) for i, p in enumerate(ex[2:], 1)]
        side = 'ulnar' if radial else 'radial'
        add('n_pdig2_' + key[-1], 'Proper palmar digital nerve: %s, %s side (%s)' % (fn, side, nerve), sd, new, 0.035, 'nerve', roots=['C6', 'C7'] if nerve == 'median' and fn != 'middle finger' else ['C7', 'C8'] if nerve == 'median' else ['C8'], par=key)
    # =================== trunk and spine ===================
    for lv in ('L1', 'L2', 'L3', 'L4', 'L5'):
        dr = NP('dr_%s_%s' % (lv, sd)); s0 = dr[1]
        add('mbr_' + lv, 'Medial branch of %s dorsal ramus (facet joint and multifidus; medial branch block / ablation)' % lv, sd,
            [s0, s0 + dv(0.55, -0.55, -0.8), s0 + dv(1.0, -0.85, -1.5), s0 + dv(1.5, -0.9, -2.3)], 0.03, 'ramus', roots=[lv], par='dr_' + lv, seg=lv)
        add('lbr_' + lv, 'Lateral branch of %s dorsal ramus (iliocostalis; upper ones become the superior cluneal nerves)' % lv, sd,
            [s0, s0 + dv(-0.8, -0.4, -0.6), s0 + dv(-1.8, -0.8, -1.2), s0 + dv(-2.6, -1.0, -1.9)], 0.03, 'ramus', roots=[lv], par='dr_' + lv, seg=lv)
        sn = NP('sn_%s_%s' % (lv, sd))[0]; yb = sn[1]
        add('svn_' + lv, 'Sinuvertebral (recurrent meningeal) nerve %s (disc annulus, posterior longitudinal ligament, dura)' % lv, sd,
            [sn, sn + dv(0.45, 0.15, 0.55), A(-0.45, yb + 0.45, sn[2] + 0.85), A(-0.12, yb + 1.0, sn[2] + 0.9)], 0.022, 'ramus', roots=[lv], par='sn_' + lv, seg=lv)
    for lv in ('C3', 'C4', 'C5', 'C6', 'C7'):
        dr = NP('dr_%s_%s' % (lv, sd)); s0 = dr[1]
        add('mbr_' + lv, 'Medial branch of %s dorsal ramus (cervical facet joint; whiplash pain, medial branch block)' % lv + (' (deep branch; the superficial one is the third occipital nerve)' if lv == 'C3' else ''), sd,
            [s0, s0 + dv(0.15, -0.2, -0.7), s0 + dv(0.75, -0.35, -1.35), s0 + dv(1.5, -0.4, -1.9)], 0.028, 'ramus', roots=[lv], par='dr_' + lv, seg=lv)
    # lumbar plexus muscular and cutaneous
    l3 = NP('lp_fem_L3_' + sd); fem = NP('n_fem_' + sd); obt = NP('n_obt_' + sd); ihy = NP('n_ihy_' + sd); iin = NP('n_iin_' + sd)
    mb('mb_psoas', 'Lumbar ventral rami branches to psoas major (L1 to L3)', sd, l3, 0.5, 'psoas major', ['L1', 'L2', 'L3'], 'lp_fem', frac=0.45)
    mb('mb_iliac', 'Femoral branch to iliacus', sd, fem, 0.08, 'iliacus', ['L2', 'L3'], 'n_fem', frac=0.5)
    mb('mb_ql', 'Ventral rami branches to quadratus lumborum (T12 to L4)', sd, NP('sn_L1_' + sd), 1.0, 'quadratus lumborum', ['T12', 'L1', 'L2', 'L3'], 'sn_L1', frac=0.55)
    h0 = along(ihy, 0.45)
    add('n_ihy_lc', 'Lateral cutaneous branch of iliohypogastric nerve (skin over the side of the buttock)', sd,
        [h0, toSkin(h0 + dv(-1.0, -0.6, -0.6), dv(-1, 0, -0.3), 0.2), toSkin(h0 + dv(-1.5, -3.0, -1.4), dv(-1, 0, -0.4), 0.2)], 0.03, 'nerve', roots=['L1'], par='n_ihy')
    ie = iin[-1]
    add('n_iin_asl', 'Anterior scrotal (or labial) nerves (end of the ilioinguinal nerve)', sd, [ie, ie + dv(0.4, -1.2, 0.3), ie + dv(0.9, -2.5, 0.1)], 0.03, 'nerve', roots=['L1'], par='n_iin')
    ob0 = l3[-1] + np.array([0, -1.2, 0.2]); pec = cent('pectineus', sd)
    add('n_aobt', 'Accessory obturator nerve (variant in about 1 in 10; over the pubis to pectineus and the hip)', sd,
        [ob0, ob0 + dv(-0.4, -4.0, 1.8), ob0 + dv(-0.9, -9.0, 3.6), pec + (ob0 - pec) * 0.2], 0.03, 'nerve', roots=['L3', 'L4'], par='n_obt')
    fm = bone('femur', sd); fv = fm.v; top = fv[:, 1].max(); hd = fv[fv[:, 1] > top - 4]
    head = hd[np.argsort(hd[:, 0] * lat)[:max(20, len(hd) // 3)]].mean(0)   # medial third of the top 4 cm = femoral head
    o0 = along(obt, 0.42)
    add('n_obt_hip', 'Articular branch of obturator nerve to the hip (why hip disease is felt in the knee)', sd, [o0, o0 + (head - o0) * 0.5 + dv(0, -0.4, -0.3), head + dv(0.6, -0.9, -0.2)], 0.025, 'nerve', roots=['L2', 'L3', 'L4'], par='n_obt')
    f0 = along(fem, 0.18)
    add('n_fem_hip', 'Articular branches of femoral nerve to the anterior hip capsule (PENG block target)', sd, [f0, (f0 + head) / 2 + dv(-0.3, 0.2, 0.6), head + dv(-0.2, 0.2, 1.3)], 0.025, 'nerve', roots=['L2', 'L3', 'L4'], par='n_fem')
    for gk, nm, src, art, fr in (('gn_sm', 'Superior medial genicular nerve (knee; genicular nerve block and ablation target)', 'n_saph', 'smg', 0.25),
                                  ('gn_sl', 'Superior lateral genicular nerve (knee; genicular nerve block and ablation target)', 'n_sci', 'slg', 1.0),
                                  ('gn_im', 'Inferior medial genicular nerve (knee; genicular nerve block and ablation target)', 'n_tib', 'img', 0.0),
                                  ('gn_il', 'Inferior lateral genicular nerve (knee joint capsule)', 'n_cfn', 'ilg', 0.1)):
        ap = VP('%s_%s' % (art, sd)); sp = along(NP(src + '_' + sd), fr)
        pts = [sp, (sp + along(ap, 0.25)) / 2] + [along(ap, t) + (along(ap, t) - along(ap, 0)) * 0.0 + dv(0, 0.25, 0) for t in (0.35, 0.65, 1.0)]
        add(gk, nm, sd, pts, 0.025, 'nerve', roots=['L3', 'L4'] if 'medial' in nm and 'Superior' in nm else ['L4', 'L5', 'S1'], par=src)
    # sacral plexus muscular and cutaneous
    sgl, igl, oi, qf, sci, tib, cfn, dfn, sfn, sur, lpl, mpl, pud, pfc, saph = (NP(k + '_' + sd) for k in ('n_sgl', 'n_igl', 'n_oi', 'n_qf', 'n_sci', 'n_tib', 'n_cfn', 'n_dfn', 'n_sfn', 'n_sur', 'n_lpl', 'n_mpl', 'n_pud', 'n_pfc', 'n_saph'))
    mb('mb_gmed', 'Superior gluteal branch to gluteus medius (Trendelenburg gait if weak)', sd, sgl, 0.6, 'gluteus medius', ['L4', 'L5', 'S1'], 'n_sgl', frac=0.5)
    mb('mb_gmin', 'Superior gluteal branch to gluteus minimus', sd, sgl, 0.75, 'gluteus minimus', ['L4', 'L5', 'S1'], 'n_sgl', frac=0.6)
    mb('mb_tfl', 'Superior gluteal branch to tensor fasciae latae', sd, sgl, 1.0, 'tensor fasciae latae', ['L4', 'L5', 'S1'], 'n_sgl', frac=0.5)
    mb('mb_gmax', 'Inferior gluteal branch to gluteus maximus (rising from a chair, climbing stairs)', sd, igl, 1.0, 'gluteus maximus', ['L5', 'S1', 'S2'], 'n_igl', frac=0.4)
    mb('mb_gems', 'Branch to superior gemellus (with the nerve to obturator internus)', sd, oi, 0.4, 'gemellus superior', ['L5', 'S1', 'S2'], 'n_oi', frac=0.6, r=0.03)
    mb('mb_gemi', 'Branch to inferior gemellus (with the nerve to quadratus femoris)', sd, qf, 0.6, 'gemellus inferior', ['L4', 'L5', 'S1'], 'n_qf', frac=0.6, r=0.03)
    mb('mb_bfs', 'Common fibular (sciatic) branch to short head of biceps femoris (the only hamstring from the fibular part)', sd, sci, 0.75, 'short head of biceps femoris', ['L5', 'S1', 'S2'], 'n_sci', frac=0.55)
    mb('mb_amh', 'Tibial (sciatic) branch to adductor magnus, hamstring part', sd, sci, 0.55, 'adductor magnus', ['L4', 'S1'], 'n_sci', frac=0.45)
    mb('mb_plant', 'Tibial branch to plantaris', sd, tib, 0.05, 'plantaris', ['S1', 'S2'], 'n_tib', frac=0.55, r=0.03)
    mb('mb_ft', 'Deep fibular branch to fibularis tertius', sd, dfn, 0.8, 'fibularis tertius', ['L5', 'S1'], 'n_dfn', frac=0.6, r=0.03)
    de = dfn[-1]
    mb('mb_edb', 'Lateral terminal branch of deep fibular nerve to extensor digitorum brevis', sd, [de, de + dv(-0.4, -0.4, 0.4)], 0.2, 'extensor digitorum brevis', ['L5', 'S1'], 'n_dfn', frac=0.7, r=0.03)
    mb('mb_ehb', 'Lateral terminal branch of deep fibular nerve to extensor hallucis brevis', sd, [de, de + dv(-0.4, -0.4, 0.4)], 0.2, 'extensor hallucis brevis', ['L5', 'S1'], 'n_dfn', frac=0.7, r=0.03)
    mb('mb_adq', 'Lateral plantar branch to abductor digiti minimi (foot)', sd, lpl, 0.5, 'abductor digiti minimi of foot', ['S1', 'S2'], 'n_lpl', frac=0.6, r=0.03)
    mb('mb_fdmf', 'Lateral plantar (superficial) branch to flexor digiti minimi brevis (foot)', sd, lpl, 0.95, 'flexor digiti minimi brevis of foot', ['S1', 'S2'], 'n_lpl', frac=0.6, r=0.03)
    l7 = along(lpl, 0.7)
    lpd = [l7, l7 + dv(0.9, 0.35, 0.9), l7 + dv(2.4, 0.45, 1.6), l7 + dv(3.8, 0.35, 2.2)]
    add('n_lpld', 'Deep branch of lateral plantar nerve (interossei, adductor hallucis, lateral lumbricals)', sd, lpd, 0.04, 'nerve', roots=['S1', 'S2'], par='n_lpl')
    add('n_lpls', 'Superficial branch of lateral plantar nerve (skin of the 4th and 5th toes, flexor digiti minimi)', sd, [l7, l7 + dv(-0.4, -0.15, 0.8), lpl[-1] + dv(0, -0.05, 0.3)], 0.04, 'nerve', roots=['S1', 'S2'], par='n_lpl')
    mb('mb_addho', 'Deep lateral plantar branch to adductor hallucis (oblique head)', sd, lpd, 0.9, 'oblique head of adductor hallucis', ['S2', 'S3'], 'n_lpl', frac=0.6, r=0.03)
    mb('mb_addht', 'Deep lateral plantar branch to adductor hallucis (transverse head)', sd, lpd, 0.8, 'transverse head of adductor hallucis', ['S2', 'S3'], 'n_lpl', frac=0.6, r=0.03)
    mb('mb_dif', 'Deep lateral plantar branches to the dorsal interossei (foot)', sd, lpd, 0.6, 'set of dorsal interossei of foot', ['S2', 'S3'], 'n_lpl', frac=0.6, r=0.03)
    mb('mb_pif', 'Deep lateral plantar branches to the plantar interossei (foot)', sd, lpd, 0.5, 'second plantar interosseous of foot', ['S2', 'S3'], 'n_lpl', frac=0.6, r=0.03)
    mb('mb_lumf', 'Deep lateral plantar branches to the 2nd to 4th lumbricals (foot)', sd, lpd, 0.4, 'third lumbrical of foot', ['S2', 'S3'], 'n_lpl', frac=0.6, r=0.03)
    mb('mb_lumf1', 'Medial plantar branch to the 1st lumbrical (foot)', sd, mpl, 0.8, 'first lumbrical of foot', ['S2', 'S3'], 'n_mpl', frac=0.6, r=0.03)
    mb('mb_fhb', 'Medial plantar branch to flexor hallucis brevis', sd, mpl, 0.7, 'medial head of flexor hallucis brevis', ['S1', 'S2'], 'n_mpl', frac=0.6, r=0.03)
    mt3, mt4 = bone('third metatarsal bone', sd), bone('fourth metatarsal bone', sd)
    if mt3 is not None and mt4 is not None:
        h3 = mt3.v[np.argsort(-mt3.v[:, 2])[:30]].mean(0); h4 = mt4.v[np.argsort(-mt4.v[:, 2])[:30]].mean(0); web = (h3 + h4) / 2 + np.array([0, -0.75, 0])
        m7 = along(mpl, 0.55)
        add('n_cpd3', 'Third common plantar digital nerve (Morton neuroma between the 3rd and 4th metatarsal heads)', sd,
            [m7, m7 + (web - m7) * 0.4 + np.array([0, -0.15, 0]), web, web + np.array([0, -0.1, 1.2])], 0.035, 'nerve', roots=['S1', 'S2'], par='n_mpl')
        add('n_lplc', 'Communicating branch of lateral plantar nerve (joins the third common plantar digital nerve)', sd, [along(lpl, 0.85), (along(lpl, 0.85) + web) / 2 + np.array([0, -0.2, 0]), web], 0.025, 'nerve', roots=['S1', 'S2'], par='n_lpl')
    t0 = tib[0]; s0 = sur[0]
    add('n_msc', 'Medial sural cutaneous nerve (tibial; joins the sural communicating branch to form the sural nerve)', sd, [t0, t0 + dv(0.25, -3.5, -2.0), s0 + dv(0, 1.5, 0.0), s0], 0.04, 'nerve', roots=['S1', 'S2'], par='n_tib')
    sa = along(sur, 0.8)
    add('n_lcal', 'Lateral calcaneal branches of sural nerve (skin of the outer heel)', sd, [sa, toSkin(sa + dv(0.3, -1.2, -0.6), dv(-0.3, 0, -1), 0.15), toSkin(sa + dv(0.5, -2.2, -0.9), dv(-0.2, -0.4, -1), 0.15)], 0.025, 'nerve', roots=['S1', 'S2'], par='n_sur')
    se = sfn[-1]; hal = cent('proximal phalanx of big toe', sd)
    add('n_mdcf', 'Medial dorsal cutaneous nerve of foot (superficial fibular; big toe and 2nd web)', sd, [se, toSkin(se + dv(0.8, -0.4, 2.0), (0, 1, 0.2), 0.15), toSkin(hal + dv(0.6, 0.4, -1.4), (0, 1, 0.1), 0.15), toSkin(hal + dv(0.5, 0.3, 0.6), (0, 1, 0.3), 0.12)], 0.03, 'nerve', roots=['L5', 'S1'], par='n_sfn')
    add('n_idcf', 'Intermediate dorsal cutaneous nerve of foot (superficial fibular; 3rd to 5th toes)', sd, [se, toSkin(se + dv(-1.0, -0.3, 1.6), (0, 1, 0.1), 0.15), toSkin(se + dv(-1.6, -0.7, 3.8), (0, 1, 0.2), 0.15)], 0.03, 'nerve', roots=['L5', 'S1'], par='n_sfn')
    s5 = along(saph, 0.55)
    add('n_mcrc', 'Medial crural cutaneous branches of saphenous nerve (skin of the inner leg)', sd, [s5, toSkin(s5 + dv(0.5, -3.0, 0.3), dv(1, 0, 0.3), 0.18), toSkin(s5 + dv(0.6, -8.0, -0.2), dv(1, 0, 0.1), 0.18)], 0.025, 'nerve', roots=['L3', 'L4'], par='n_saph')
    pf = along(pfc, 0.12)
    add('n_pfc_p', 'Perineal branch of posterior femoral cutaneous nerve (skin of the scrotum or labium majus)', sd, [pf, pf + dv(1.6, -2.4, 2.0), A(-2.6, 77.6, 8.6), A(-1.8, 77.0, 11.0)], 0.025, 'nerve', roots=['S2', 'S3'], par='n_pfc')
    s3n = NP('sn_S3_' + sd)[-1]; bk = back(S(sd, -3.6, 0, 0)[0], 79.5)
    add('n_perfc', 'Perforating cutaneous nerve (S2, S3; pierces the sacrotuberous ligament to the lower buttock)', sd, [s3n, s3n + dv(-0.6, -3.0, -2.6), bk + np.array([0, 0.6, 0.8]), bk], 0.025, 'nerve', roots=['S2', 'S3'], par='sp_S3')
    s4n = NP('sn_S4_' + sd)[-1]
    mb('n_lev', 'Nerve to levator ani (S3, S4; pelvic floor, continence)', sd, [s4n, s4n + dv(-0.3, -0.5, 0.6)], 1.0, 'iliococcygeus', ['S3', 'S4'], 'sp_S4', frac=0.6, r=0.03)
    mb('n_coccm', 'Nerve to coccygeus (S4, S5)', sd, [s4n, s4n + dv(-0.3, -0.5, 0.6)], 1.0, 'coccygeus', ['S4', 'S5'], 'sp_S4', frac=0.6, r=0.03)
    mb('n_pubco', 'Branch to pubococcygeus and puborectalis (S3, S4 and the pudendal nerve)', sd, [s4n, s4n + dv(-0.3, -0.5, 0.6)], 1.0, 'puborectalis', ['S3', 'S4'], 'sp_S4', frac=0.6, r=0.03)
    pe = pud[-1]
    add('n_dnp', 'Dorsal nerve of the penis (or clitoris) (end of the pudendal nerve; sensation, erection reflex)', sd, [pud[-2], pe, pe + dv(0.25, -0.9, 1.2), pe + dv(0.35, -2.6, 2.6)], 0.03, 'nerve', roots=['S2', 'S3', 'S4'], par='n_pud')
    per = NP('n_per_' + sd)[-1]
    add('n_psln', 'Posterior scrotal (or labial) nerves (perineal branch of pudendal)', sd, [per, per + dv(-0.2, -0.6, 0.8), per + dv(-0.3, -1.4, 1.6)], 0.025, 'nerve', roots=['S2', 'S3', 'S4'], par='n_per')
    # =================== autonomic ===================
    sy = NP('symp_' + sd)
    for i, lv in enumerate(('S1', 'S2', 'S3', 'S4')):
        yy = NP('sn_%s_%s' % (lv, sd))[0][1] - 0.3; c = aty(sy, yy)
        gang('g_ssg_' + lv, 'Sacral sympathetic ganglion %s' % lv, sd, c, aty(sy, yy - 0.5) - aty(sy, yy + 0.5), 0.5, 0.075)
    c2 = aty(sy, NP('sn_S2_' + sd)[0][1] - 0.3); ih = NP('p_ihp_' + sd)[2]
    add('n_ssp', 'Sacral splanchnic nerves (sympathetic, from the sacral chain to the inferior hypogastric plexus)', sd, [c2, c2 + (ih - c2) * 0.5 + dv(-0.4, 0, 0), ih], 0.03, 'auto', par='symp')
    t3 = NP('g_sy_T3_' + sd)[2]; card = np.array(NB['p_card']['pts'][2])
    add('n_tcard', 'Thoracic cardiac nerves (T1 to T4 sympathetic: raise heart rate and contractility)', sd, [t3, t3 + (card - t3) * 0.35 + dv(0, 0.6, 0.6), t3 + (card - t3) * 0.75 + dv(0, 0.2, 0.2), card], 0.03, 'auto', par='symp')
    br = VP('brona_' + sd); pl = NP('cn10_pl_' + sd)
    plexus('p_pulm', 'Pulmonary plexus (vagus narrows the airways, sympathetic widens them; cough reflex)', sd, br, 0.45, 1.0, rad=0.28, turns=2, par='cn10')
    add('p_pulm_v', 'Pulmonary plexus: vagal and sympathetic roots at the lung hilum', sd, [pl[-1], (pl[-1] + along(br, 0.8)) / 2 + dv(0, 0.3, 0.2), along(br, 0.8), t3 + (along(br, 0.8) - t3) * 0.4, t3], 0.025, 'auto', par='cn10')
    ra = VP('ra_' + sd); g_ar = np.array(NB['g_ar_' + sd]['pts'][2])
    plexus('p_ren', 'Renal plexus (sympathetic to kidney vessels and renin; renal denervation target)', sd, ra, 0.1, 1.0, rad=0.35, turns=3)
    add('p_ren_r', 'Renal plexus: roots from the aorticorenal ganglion and lesser splanchnic nerve', sd, [g_ar, along(ra, 0.2) + dv(0, 0.35, 0.2)], 0.03, 'auto')
    ms = VP('msra_' + sd); cel = np.array(NB['g_cel_' + sd]['pts'][2])
    add('p_adr', 'Suprarenal plexus (preganglionic sympathetic fibres straight to the adrenal medulla)', sd, [cel] + [along(ms, t) + dv(0, 0.3, 0.2) for t in (0.3, 0.6, 0.85, 1.0)], 0.03, 'auto', par='n_gsn')
    go = VP('gona_' + sd)
    add('p_gon', 'Testicular (or ovarian) plexus (on the gonadal artery; testicular pain referred to T10)', sd, [along(go, t) + dv(0.2, 0, 0.2) for t in np.linspace(0.02, 1.0, 10)], 0.025, 'auto')
    ur0 = along(ra, 0.85); bl = along(VP('svesa_' + sd), 1.0)
    add('p_uret', 'Ureteric plexus (renal colic pain runs from loin to groin, T11 to L2)', sd, [ur0 + dv(0, -0.8, -0.6), ur0 + dv(0.6, -6.0, -0.4), A(-3.6, 92.0, 9.2), A(-3.6, 87.5, 9.5), A(-2.9, 84.5, 10.6), bl + dv(-0.4, 0.4, -0.2)], 0.025, 'auto', par='p_ihp')
    ihp = NP('p_ihp_' + sd)
    add('p_ves', 'Vesical plexus (parasympathetic S2 to S4 empties the bladder; sympathetic closes the bladder neck)', sd, [ihp[-1], ihp[-1] + (bl - ihp[-1]) * 0.5 + dv(0, 0.4, 0), bl, bl + dv(0.6, -0.8, 0.6)], 0.03, 'auto', par='p_ihp')
    add('p_prost', 'Prostatic (or uterovaginal) plexus (from the inferior hypogastric plexus)', sd, [ihp[0], ihp[0] + dv(0.4, -1.4, 0.6), ihp[0] + dv(0.9, -2.4, 1.2), ihp[0] + dv(1.4, -3.0, 2.0)], 0.03, 'auto', par='p_ihp')
    pr3 = ihp[0] + dv(1.4, -3.0, 2.0)
    add('n_cav', 'Cavernous nerves (parasympathetic: erection; run beside the prostate and are spared in nerve-sparing prostatectomy)', sd, [pr3, pr3 + dv(0.3, -1.0, 1.4), pr3 + dv(0.5, -1.6, 3.0), pr3 + dv(0.6, -1.4, 4.6)], 0.025, 'auto', par='p_ihp')
    mr = VP('mreca_' + sd)
    add('p_mrect', 'Middle rectal plexus (pelvic splanchnic fibres to the rectum; defecation)', sd, [ihp[1], ihp[1] + (along(mr, 0.6) - ihp[1]) * 0.5, along(mr, 0.6) + dv(0, 0.2, 0.2), along(mr, 1.0) + dv(0, 0.2, 0.2)], 0.025, 'auto', par='p_ihp')

# ---------------- midline: vagal branches to the gut and the plexuses on the aortic branches ----------------
ant, post = NP('cn10_tr_L'), NP('cn10_tr_R'); celp = np.array(NB['p_cel']['pts'][2])
pha = VP('pha') if 'pha' in VES else VP('cha')
add('cn10_hep', 'Hepatic branch of anterior vagal trunk (liver, gallbladder; runs in the lesser omentum)', 'M', [ant[1], ant[1] + np.array([-1.6, 1.3, 0.3]), ant[1] + np.array([-3.8, 2.2, 0.0]), ant[1] + np.array([-5.6, 2.6, -0.8])], 0.03, 'cranial', cn=10, par='cn10_tr')
add('cn10_cel', 'Celiac branch of posterior vagal trunk (to the celiac plexus: gut as far as the midgut)', 'M', [post[1], (post[1] + celp) / 2 + np.array([0, 0.3, 0.3]), celp], 0.035, 'cranial', cn=10, par='cn10_tr')
a1 = ant[-1]
add('cn10_lat_a', 'Anterior nerve of Latarjet (lesser curvature to the antrum, "crow\'s foot"; highly selective vagotomy)', 'M', [ant[1], a1 + np.array([-1.0, -0.4, 0.3]), a1 + np.array([-2.6, -1.4, 0.2]), a1 + np.array([-4.4, -2.0, -0.2]), a1 + np.array([-5.0, -2.6, -0.6])], 0.03, 'cranial', cn=10, par='cn10_tr')
add('cn10_lat_p', 'Posterior nerve of Latarjet (posterior lesser curvature of the stomach)', 'M', [post[-1], post[-1] + np.array([2.2, -1.0, 1.0]), post[-1] + np.array([1.2, -2.6, 2.4]), post[-1] + np.array([-0.6, -3.6, 2.8])], 0.03, 'cranial', cn=10, par='cn10_tr')
add('cn10_grassi', 'Criminal nerve of Grassi (posterior vagal branch to the fundus; missed in vagotomy, ulcer recurs)', 'M', [post[-1], post[-1] + np.array([1.6, 1.0, 0.6]), post[-1] + np.array([3.4, 2.0, 0.6]), post[-1] + np.array([4.6, 2.8, 0.2])], 0.025, 'cranial', cn=10, par='cn10_tr')
plexus('p_hep', 'Hepatic plexus (on the hepatic artery: liver, gallbladder, bile ducts)', 'M', VP('cha') + pha[1:], 0.0, 1.0, rad=0.3, turns=4)
plexus('p_spl', 'Splenic plexus (on the splenic artery: spleen and pancreas)', 'M', VP('spa'), 0.0, 0.85, rad=0.3, turns=6)
plexus('p_lgast', 'Left gastric plexus (on the left gastric artery: stomach and lower oesophagus)', 'M', VP('lga') + VP('lga2')[1:] if 'lga2' in VES else VP('lga'), 0.0, 1.0, rad=0.25, turns=3)
plexus('p_sma', 'Superior mesenteric plexus (on the superior mesenteric artery: small bowel to the mid transverse colon)', 'M', VP('sma'), 0.0, 1.0, rad=0.35, turns=4)
plexus('p_ima', 'Inferior mesenteric plexus (on the inferior mesenteric artery: distal colon and upper rectum)', 'M', VP('ima') + VP('sra')[1:], 0.0, 0.8, rad=0.3, turns=6)
for lv, y in (('L3', None), ('L4', None), ('L5', None)):
    vb = bone({'L3': 'third lumbar vertebra', 'L4': 'fourth lumbar vertebra', 'L5': 'fifth lumbar vertebra'}[lv], 'M')
    v = vb.v; body_pts = v[(np.abs(v[:, 0]) < 1.6)]; zf = np.percentile(body_pts[:, 2], 92); yc = np.median(body_pts[:, 1])
    zc = NB['sn_%s_R' % lv]['pts'][0][2] + 0.9
    add('bvn_' + lv, 'Basivertebral nerve %s (endplate pain; basivertebral nerve ablation)' % lv, 'M', [[0, yc + 0.9, zc], [0, yc + 0.3, zc + 0.5], [0, yc, zc + 1.4], [0.35, yc - 0.15, zc + 2.2], [-0.3, yc + 0.2, zc + 2.6]], 0.025, 'ramus', roots=[lv], par='svn_' + lv, seg=lv)

D['nerves'] += OUT
json.dump(D, open('../nerves.json', 'w'), separators=(',', ':'))
ks = sorted(set(o['k'].rsplit('_', 1)[0] if o['side'] != 'M' else o['k'] for o in OUT))
print(len(OUT), 'added;', len(ks), 'distinct;', len(D['nerves']), 'nerves in total')
json.dump(ks, open('/tmp/x3keys.json', 'w'))
