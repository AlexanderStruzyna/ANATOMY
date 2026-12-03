# Builds the vessel tree for the vascular simulator: centre lines (cm, y up, +z anterior, subject's right = -x),
# radii, parents and branch points. Central vessels come from BodyParts3D meshes (centre lines extracted by cline.py);
# limb, head and neck vessels are drawn from bone landmarks (shared with the musculoskeletal simulator's struct.js)
# and snapped to the skin or brain surface where they run on it. Writes ../vessels.json.
import json, os, numpy as np, trimesh
from scipy.spatial import cKDTree
import body, cline, mskpaths
BP3D = os.environ.get('BP3D', '/tmp/claude-0/-home-user/ca3613d5-94ae-5ca3-b8ed-45af7d62771c/scratchpad/bp3d') + '/assets/BodyParts3D_data/stl/'
PP = body.load()
SKIN = [p for p in PP if p.c == 'skin'][0]
sk_tree = cKDTree(SKIN.v)
# skin vertex normals (outward)
_sm = trimesh.Trimesh(SKIN.v, SKIN.f, process=False); SKN = np.asarray(_sm.vertex_normals)
GYR = 'FMA72653 FMA72654 FMA72655 FMA72656 FMA72661 FMA72662 FMA72665 FMA72666 FMA72667 FMA72668 FMA72669 FMA72670 FMA72685 FMA72686 FMA72687 FMA72688 FMA72689 FMA72690 FMA72705 FMA72706 FMA72717 FMA72718 FMA72800 FMA72801 FMA72804 FMA72805 FMA72977 FMA72978 BP49 BP50 BP51'.split()
CTX = np.concatenate([cline.tr(trimesh.load(BP3D + i + '.stl').vertices) for i in GYR]); ctx_tree = cKDTree(CTX)
CTX_C = np.array([0, 157.5, 9.0])

def onskin(p, depth=0.25):
    d, i = sk_tree.query(p); return SKIN.v[i] - SKN[i] * depth
def oncortex(p, out=0.12):
    d, i = ctx_tree.query(p); q = CTX[i]; n = q - CTX_C; n /= np.linalg.norm(n); return q + n * out
def mir(p, side):
    p = np.array(p, float)
    if side == 'L': p[0] = -p[0]
    return p
def bone(name, side='R'):
    nm = name.replace('#', 'right' if side == 'R' else 'left').lower()
    for p in PP:
        if p.name.lower() == nm: return p
    raise Exception('no bone ' + nm)
def bc(name, side, f=(0.5, 0.5, 0.5), o=(0, 0, 0)):
    """point in a bone's bounding box: f = fractions (x from the lateral side, y up, z forward); o = cm offset (x lateral)"""
    v = bone(name, side).v; lo, hi = v.min(0), v.max(0)
    fx = 1 - f[0] if side == 'R' else f[0]
    p = np.array([lo[0] + fx * (hi[0] - lo[0]), lo[1] + f[1] * (hi[1] - lo[1]), lo[2] + f[2] * (hi[2] - lo[2])])
    return p + np.array([-o[0] if side == 'R' else o[0], o[1], o[2]])

V = {}   # key -> vessel
def add(k, n, kind, pts, r, parent=None, side='M', **kw):
    pts = np.asarray(pts, float)
    r = np.asarray(r, float)
    if r.ndim == 0: r = np.full(len(pts), float(r))
    elif len(r) == 2 and len(pts) != 2: r = np.linspace(r[0], r[1], len(pts))
    V[k] = dict(k=k, n=n, kind=kind, pts=pts, r=r, parent=parent, side=side, **kw)
    return V[k]

def nearest_on(k, p):
    q = V[k]['pts']; i = int(np.argmin(((q - p) ** 2).sum(1))); return q[i].copy(), i
def attach_start(k, parent, pts):
    """artery: first point moves to the closest point of the parent's centre line"""
    a, _ = nearest_on(parent, np.asarray(pts[0])); return [a] + list(pts[1:])
def attach_end(k, parent, pts):
    a, _ = nearest_on(parent, np.asarray(pts[-1])); return list(pts[:-1]) + [a]

# ---------------- BodyParts3D vessels ----------------
MESHV = []
def bp(k, fid, n, kind, parent=None, side='M', hint=None, flow_rev=False, **kw):
    """centre line from the mesh; hint = a point near the end blood enters (arteries) or the end it comes from (veins)"""
    if hint is None and parent is not None:
        hint = V[parent]['pts']
    if hint is not None and np.ndim(hint) == 2:
        # choose the end closest to the parent's line
        m = trimesh.load(BP3D + fid + '.stl', process=True); v = cline.tr(m.vertices); a, b = cline.far_pair(v)
        tr_ = cKDTree(hint); da, _ = tr_.query(v[a]); db, _ = tr_.query(v[b])
        h = v[a] if da < db else v[b]
    else: h = np.asarray(hint) if hint is not None else None
    p, r, m, v = cline.line(BP3D + fid + '.stl', h)
    if flow_rev: p, r = p[::-1], r[::-1]
    add(k, n, kind, p, r, parent, side, mesh=fid, **kw); MESHV.append(k)

# aorta and branches
bp('asc', 'FMA3736', 'Ascending aorta', 'a', hint=[1.4, 125.0, 10.6])
bp('arch', 'FMA3768', 'Aortic arch', 'a', 'asc')
bp('desc', 'FMA3784', 'Descending aorta (thoracic and abdominal)', 'a', 'arch')
bp('bct', 'FMA3932nsn', 'Brachiocephalic trunk', 'a', 'arch')
bp('cca_R', 'FMA3941', 'Right common carotid artery', 'a', 'bct', 'R')
bp('sub_R', 'FMA3953', 'Right subclavian artery', 'a', 'bct', 'R')
bp('cca_L', 'FMA4058', 'Left common carotid artery', 'a', 'arch', 'L')
bp('sub_L', 'FMA4694', 'Left subclavian artery', 'a', 'arch', 'L')
bp('celiac', 'FMA50737', 'Celiac trunk', 'a', 'desc')
bp('lga', 'FMA14768', 'Left gastric artery', 'a', 'celiac')
bp('cha', 'FMA14771', 'Common hepatic artery', 'a', 'celiac')
bp('spa', 'FMA14773', 'Splenic artery', 'a', 'celiac')
bp('sma', 'FMA14749', 'Superior mesenteric artery', 'a', 'desc')
bp('ima', 'FMA14750', 'Inferior mesenteric artery', 'a', 'desc')
bp('ra_R', 'FMA14752', 'Right renal artery', 'a', 'desc', 'R')
bp('ra_L', 'FMA14753', 'Left renal artery', 'a', 'desc', 'L')
bp('cia_R', 'FMA14765', 'Right common iliac artery', 'a', 'desc', 'R')
bp('cia_L', 'FMA14766', 'Left common iliac artery', 'a', 'desc', 'L')
bp('eia_R', 'FMA18806', 'Right external iliac artery', 'a', 'cia_R', 'R')
bp('eia_L', 'FMA18807', 'Left external iliac artery', 'a', 'cia_L', 'L')
bp('iia_R', 'FMA18809', 'Right internal iliac artery', 'a', 'cia_R', 'R')
bp('iia_L', 'FMA18810', 'Left internal iliac artery', 'a', 'cia_L', 'L')
# veins (points in the direction of flow, toward the heart)
bp('svc', 'FMA4720', 'Superior vena cava', 'v', hint=[-2, 128.5, 11.5], flow_rev=True)
bp('bcv_R', 'FMA4751', 'Right brachiocephalic vein', 'v', 'svc', 'R', flow_rev=True)
bp('bcv_L', 'FMA4761', 'Left brachiocephalic vein', 'v', 'svc', 'L', flow_rev=True)
bp('ij_R', 'FMA4754', 'Right internal jugular vein', 'v', 'bcv_R', 'R', flow_rev=True)
bp('ij_L', 'FMA4762', 'Left internal jugular vein', 'v', 'bcv_L', 'L', flow_rev=True)
bp('scv_R', 'FMA4755', 'Right subclavian vein', 'v', 'bcv_R', 'R', flow_rev=True)
bp('scv_L', 'FMA4763', 'Left subclavian vein', 'v', 'bcv_L', 'L', flow_rev=True)
bp('ivc', 'FMA10951', 'Inferior vena cava', 'v', hint=[-0.7, 96, 11.6])
bp('rv_R', 'FMA14335', 'Right renal vein', 'v', 'ivc', 'R', flow_rev=True)
bp('rv_L', 'FMA14336', 'Left renal vein', 'v', 'ivc', 'L', flow_rev=True)
bp('civ_R', 'FMA21387', 'Right common iliac vein', 'v', 'ivc', 'R', flow_rev=True)
bp('civ_L', 'FMA21388', 'Left common iliac vein', 'v', 'ivc', 'L', flow_rev=True)
bp('eiv_R', 'FMA18885', 'Right external iliac vein', 'v', 'civ_R', 'R', flow_rev=True)
bp('eiv_L', 'FMA18886', 'Left external iliac vein', 'v', 'civ_L', 'L', flow_rev=True)
bp('iiv_R', 'FMA18887', 'Right internal iliac vein', 'v', 'civ_R', 'R', flow_rev=True)
bp('iiv_L', 'FMA18888', 'Left internal iliac vein', 'v', 'civ_L', 'L', flow_rev=True)
bp('splv', 'FMA14331', 'Splenic vein', 'p', hint=[9.6, 110, 9], flow_rev=False)
bp('smv', 'FMA14332', 'Superior mesenteric vein', 'p', hint=[0, 104.4, 14])
# the splenic vein runs from the spleen to the confluence: make sure the spleen end is first
if V['splv']['pts'][0][0] < V['splv']['pts'][-1][0]: V['splv']['pts'] = V['splv']['pts'][::-1]; V['splv']['r'] = V['splv']['r'][::-1]
if V['smv']['pts'][0][1] > V['smv']['pts'][-1][1]: V['smv']['pts'] = V['smv']['pts'][::-1]; V['smv']['r'] = V['smv']['r'][::-1]

def ensure_flow_into(k, parent):
    """veins: the last point must be the one nearest to the parent"""
    p = V[k]['pts']; t = cKDTree(V[parent]['pts']); d0, _ = t.query(p[0]); d1, _ = t.query(p[-1])
    if d0 < d1: V[k]['pts'] = p[::-1]; V[k]['r'] = V[k]['r'][::-1]
for k in ['bcv_R', 'bcv_L', 'ij_R', 'ij_L', 'scv_R', 'scv_L', 'rv_R', 'rv_L', 'civ_R', 'civ_L', 'eiv_R', 'eiv_L', 'iiv_R', 'iiv_L']:
    ensure_flow_into(k, V[k]['parent'])
# svc flows down into the right atrium; ivc flows up
if V['svc']['pts'][0][1] < V['svc']['pts'][-1][1]: V['svc']['pts'] = V['svc']['pts'][::-1]; V['svc']['r'] = V['svc']['r'][::-1]
if V['ivc']['pts'][0][1] > V['ivc']['pts'][-1][1]: V['ivc']['pts'] = V['ivc']['pts'][::-1]; V['ivc']['r'] = V['ivc']['r'][::-1]

# ---------------- drawn vessels ----------------
MSK = mskpaths.specs()
def msk(key, side):
    return [mskpaths.resolve(PP, q, side) for q in MSK[key]['pts']]

for s in 'RL':
    S = '_' + s
    # ---- upper limb arteries ----
    a_sub = msk('a_sub', s); brach = msk('a_brach', s)
    end = V['sub' + S]['pts'][-1]
    add('ax' + S, ('Right' if s == 'R' else 'Left') + ' axillary artery', 'a', [end, (end + a_sub[-1]) / 2 + np.array([0, 0.6, -0.5]), a_sub[-1]], [0.3, 0.27], 'sub' + S, s)
    add('brach' + S, ('Right' if s == 'R' else 'Left') + ' brachial artery', 'a', [a_sub[-1]] + brach[1:], [0.24, 0.2], 'ax' + S, s)
    rad = msk('a_rad', s); uln = msk('a_uln', s)
    add('rad' + S, ('Right' if s == 'R' else 'Left') + ' radial artery', 'a', [brach[-1]] + rad[1:], [0.15, 0.12], 'brach' + S, s)
    add('uln' + S, ('Right' if s == 'R' else 'Left') + ' ulnar artery', 'a', [brach[-1]] + uln[1:-1], [0.16, 0.12], 'brach' + S, s)
    # palmar arches and digital arteries (palm faces forward)
    sp = [uln[-2], bc('#  fourth metacarpal bone'.replace('#  ', '# '), s, (0.5, 0.25, 1), (0, 0, 0.35)), bc('# third metacarpal bone', s, (0.5, 0.2, 1), (0, 0, 0.4)), bc('# second metacarpal bone', s, (0.5, 0.3, 1), (0, 0, 0.35)), bc('# first metacarpal bone', s, (0.8, 0.15, 0.8))]
    add('spa_arch' + S, ('Right' if s == 'R' else 'Left') + ' superficial palmar arch', 'a', sp, 0.09, 'uln' + S, s)
    dp = [rad[-1], bc('# second metacarpal bone', s, (0.3, 0.75, 0.6), (0, 0, 0.3)), bc('# third metacarpal bone', s, (0.5, 0.75, 0.9), (0, 0, 0.1)), bc('# fourth metacarpal bone', s, (0.5, 0.78, 0.9), (0, 0, 0.1)), bc('# fifth metacarpal bone', s, (0.6, 0.8, 0.9))]
    add('dpa_arch' + S, ('Right' if s == 'R' else 'Left') + ' deep palmar arch', 'a', dp, 0.08, 'rad' + S, s)
    for fi, fn in enumerate(['index', 'middle', 'ring', 'little']):
        pp = bone('Proximal phalanx of # ' + fn + ' finger', s); mp = bone('Middle phalanx of # ' + fn + ' finger', s); dpn = bone('Distal phalanx of # ' + fn + ' finger', s)
        st = V['spa_arch' + S]['pts']; a0 = st[min(len(st) - 1, [3, 2, 1, 1][fi])] if fi < 3 else st[0] * 0.5 + st[1] * 0.5
        top = bc('Proximal phalanx of # ' + fn + ' finger', s, (0.5, 1.05, 1), (0, 0, 0.25))
        add('dig%d%s' % (fi + 2, S), ('Right' if s == 'R' else 'Left') + ' digital arteries of the ' + fn + ' finger', 'a',
            [a0, top, bc('Proximal phalanx of # ' + fn + ' finger', s, (0.5, 0.4, 1), (0, 0, 0.2)), bc('Middle phalanx of # ' + fn + ' finger', s, (0.5, 0.5, 1), (0, 0, 0.2)), bc('Distal phalanx of # ' + fn + ' finger', s, (0.5, 0.35, 1), (0, 0, 0.15))], [0.06, 0.04], 'spa_arch' + S, s, term=1)
    add('dig1' + S, ('Right' if s == 'R' else 'Left') + ' princeps pollicis (thumb) artery', 'a', [dp[1], bc('# first metacarpal bone', s, (0.5, 0.3, 0.9), (0, 0, 0.2)), bc('Proximal phalanx of # thumb', s, (0.5, 0.5, 1), (0, 0, 0.2)), bc('Distal phalanx of # thumb', s, (0.5, 0.4, 1), (0, 0, 0.1))], [0.06, 0.04], 'dpa_arch' + S, s, term=1)

    # ---- neck and head arteries ----
    cca = V['cca' + S]['pts']; top = cca[-1]
    bif = mir([-2.6, 143.4, 11.0], s)
    V['cca' + S]['pts'] = np.vstack([cca, (top + bif) / 2, bif]); V['cca' + S]['r'] = np.r_[V['cca' + S]['r'], V['cca' + S]['r'][-1], V['cca' + S]['r'][-1] * 1.08]
    add('ica' + S, ('Right' if s == 'R' else 'Left') + ' internal carotid artery', 'a', [mir(p, s) for p in [[-2.6, 143.4, 11.0], [-2.9, 145.5, 9.9], [-2.8, 148.0, 9.6], [-2.3, 149.4, 10.6], [-1.7, 150.4, 11.9], [-1.6, 151.4, 12.6], [-1.6, 152.4, 12.1]]], [0.24, 0.2], 'cca' + S, s)
    add('eca' + S, ('Right' if s == 'R' else 'Left') + ' external carotid artery', 'a', [mir(p, s) for p in [[-2.6, 143.4, 11.0], [-3.2, 145.2, 12.0], [-4.2, 147.5, 11.6], [-5.4, 149.6, 10.9]]], [0.18, 0.14], 'cca' + S, s)
    sta = [mir([-5.4, 149.6, 10.9], s)] + [onskin(mir(p, s), 0.2) for p in [[-6.8, 151.2, 10.9], [-7.0, 153.6, 11.0], [-6.8, 156.2, 11.6], [-5.8, 158.8, 14.6], [-4.0, 160.5, 16.0]]]
    add('sta' + S, ('Right' if s == 'R' else 'Left') + ' superficial temporal artery', 'a', sta, [0.1, 0.06], 'eca' + S, s, term=1)
    fac = [mir([-3.2, 145.2, 12.0], s), mir([-4.2, 145.0, 14.0], s)] + [onskin(mir(p, s), 0.25) for p in [[-4.6, 144.2, 15.8], [-3.6, 146.5, 17.8], [-2.4, 149.3, 18.8], [-1.4, 151.8, 18.6]]]
    add('fac' + S, ('Right' if s == 'R' else 'Left') + ' facial artery', 'a', fac, [0.1, 0.06], 'eca' + S, s, term=1)
    vs = V['sub' + S]['pts']; vstart, _ = nearest_on('sub' + S, mir([-2.8, 136.0, 10.0], s))
    vert = [vstart] + [mir(p, s) for p in [[-3.0, 137.6, 8.6], [-2.9, 139.4, 7.6], [-2.2, 141.2, 7.2], [-2.0, 143.3, 7.5], [-2.0, 144.8, 7.6], [-1.9, 146.8, 7.5], [-2.9, 148.2, 7.4], [-1.4, 149.5, 7.6], [-0.9, 150.4, 9.3], [-0.25, 151.2, 10.1]]]
    add('vert' + S, ('Right' if s == 'R' else 'Left') + ' vertebral artery', 'a', vert, [0.17, 0.15], 'sub' + S, s)
    # circle of Willis and cerebral arteries
    term = V['ica' + S]['pts'][-1]
    aca = [term] + [mir(p, s) for p in [[-0.9, 153.0, 13.2], [-0.25, 153.5, 14.0], [-0.25, 154.6, 15.5], [-0.25, 156.2, 16.0], [-0.25, 158.3, 15.0], [-0.25, 159.8, 12.6], [-0.25, 160.3, 9.6], [-0.25, 159.7, 6.6], [-0.25, 158.6, 4.4]]]
    add('aca' + S, ('Right' if s == 'R' else 'Left') + ' anterior cerebral artery', 'a', aca, [0.11, 0.06], 'ica' + S, s, term=1, cereb=1)
    m1 = [term] + [mir(p, s) for p in [[-2.5, 152.9, 12.2], [-3.4, 153.4, 12.1], [-3.9, 154.4, 11.9]]]
    add('mca' + S, ('Right' if s == 'R' else 'Left') + ' middle cerebral artery (M1)', 'a', m1, [0.13, 0.12], 'ica' + S, s, cereb=1)
    sup = [m1[-1]] + [mir(p, s) for p in [[-4.3, 155.6, 11.8], [-4.4, 157.2, 10.8]]]
    add('mcas' + S, ('Right' if s == 'R' else 'Left') + ' MCA superior division (M2)', 'a', sup, [0.1, 0.09], 'mca' + S, s, cereb=1)
    inf = [m1[-1]] + [mir(p, s) for p in [[-4.4, 155.0, 10.6], [-4.7, 155.4, 8.4]]]
    add('mcai' + S, ('Right' if s == 'R' else 'Left') + ' MCA inferior division (M2)', 'a', inf, [0.1, 0.09], 'mca' + S, s, cereb=1)
    for j, (frm, tgt, nm) in enumerate([('mcas', [-5.4, 159.6, 14.0], 'frontal'), ('mcas', [-5.8, 160.8, 10.6], 'precentral (motor strip)'), ('mcas', [-6.0, 160.0, 7.0], 'parietal'),
                                       ('mcai', [-6.4, 157.4, 4.2], 'angular and posterior temporal'), ('mcai', [-6.6, 155.0, 8.5], 'temporal'), ('mcai', [-6.4, 154.0, 12.0], 'anterior temporal')]):
        st = V[frm + S]['pts'][-1]; t = mir(tgt, s)
        mid = st * 0.45 + t * 0.55; mid = oncortex(mid, 0.1)
        add('mcb%d%s' % (j, S), ('Right' if s == 'R' else 'Left') + ' MCA ' + nm + ' branch', 'a', [st, oncortex(st * 0.75 + t * 0.25, 0.05), mid, oncortex(t, 0.08)], [0.07, 0.045], frm + S, s, term=1, cereb=1)
    pca_pts = [mir(p, s) for p in [[0.0, 153.8, 10.9], [-1.0, 154.0, 10.6], [-2.1, 154.3, 9.3], [-2.7, 154.6, 7.4], [-2.4, 155.0, 4.8], [-1.2, 155.4, 2.6], [-0.7, 156.4, 1.3]]]
    add('pca' + S, ('Right' if s == 'R' else 'Left') + ' posterior cerebral artery', 'a', pca_pts, [0.11, 0.07], 'basilar', s, term=1, cereb=1, defer=1)
    add('pcom' + S, ('Right' if s == 'R' else 'Left') + ' posterior communicating artery', 'a', [V['ica' + S]['pts'][-2] * 0.3 + term * 0.7, mir([-1.4, 153.3, 11.2], s), mir([-1.0, 154.0, 10.6], s)], 0.055, 'ica' + S, s, cereb=1)
    add('sca' + S, ('Right' if s == 'R' else 'Left') + ' superior cerebellar artery', 'a', [mir(p, s) for p in [[0.0, 153.6, 10.9], [-1.6, 153.4, 10.0], [-2.8, 153.0, 7.6], [-3.0, 153.4, 5.0]]], 0.06, 'basilar', s, term=1, cereb=1, defer=1)
    add('aica' + S, ('Right' if s == 'R' else 'Left') + ' anterior inferior cerebellar artery', 'a', [mir(p, s) for p in [[0.0, 151.7, 10.5], [-1.8, 151.5, 9.4], [-3.4, 151.1, 7.4]]], 0.05, 'basilar', s, term=1, cereb=1, defer=1)
    pica_start = V['vert' + S]['pts'][-3]
    add('pica' + S, ('Right' if s == 'R' else 'Left') + ' posterior inferior cerebellar artery', 'a', [pica_start] + [mir(p, s) for p in [[-1.8, 149.4, 8.0], [-2.4, 149.8, 5.6], [-1.5, 150.3, 3.8]]], 0.055, 'vert' + S, s, term=1, cereb=1)
    # internal thoracic (mammary) artery
    its, _ = nearest_on('sub' + S, mir([-2.6, 135.6, 10.6], s))
    add('ita' + S, ('Right' if s == 'R' else 'Left') + ' internal thoracic (mammary) artery', 'a', [its] + [mir(p, s) for p in [[-3.1, 133.6, 13.4], [-3.4, 130.0, 15.6], [-3.4, 124.0, 17.4], [-3.8, 118.0, 18.6]]] + [onskin(mir(p, s), 1.4) for p in [[-4.4, 110.0, 20], [-4.6, 100.0, 20]]], [0.11, 0.08], 'sub' + S, s, term=1)

    # ---- lower limb arteries ----
    fem = msk('a_fem', s); prof = msk('a_prof', s); pop = msk('a_pop', s); ata = msk('a_ata', s); pta = msk('a_pta', s); fib = msk('a_fib', s)
    e = V['eia' + S]['pts'][-1]
    add('cfa' + S, ('Right' if s == 'R' else 'Left') + ' common femoral artery', 'a', [e, e * 0.5 + fem[1] * 0.5 + np.array([0, 0, 0.2]), fem[1]], [0.36, 0.34], 'eia' + S, s)
    add('sfa' + S, ('Right' if s == 'R' else 'Left') + ' superficial femoral artery', 'a', [fem[1]] + fem[2:], [0.31, 0.28], 'cfa' + S, s)
    add('pfa' + S, ('Right' if s == 'R' else 'Left') + ' profunda femoris (deep femoral) artery', 'a', [fem[1] * 0.6 + e * 0.4] + prof[1:], [0.27, 0.16], 'cfa' + S, s, term=1)
    add('pop' + S, ('Right' if s == 'R' else 'Left') + ' popliteal artery', 'a', [fem[-1]] + pop[1:], [0.27, 0.25], 'sfa' + S, s)
    add('ata' + S, ('Right' if s == 'R' else 'Left') + ' anterior tibial artery', 'a', [pop[-1]] + ata[1:-2], [0.16, 0.14], 'pop' + S, s)
    add('dpa' + S, ('Right' if s == 'R' else 'Left') + ' dorsalis pedis artery', 'a', [ata[-3], ata[-2], ata[-1], bc('# second metatarsal bone', s, (0.5, 0.95, 0.45), (0, 0.15, 0)), bc('# first metatarsal bone', s, (0.0, 0.85, 0.85))], [0.12, 0.09], 'ata' + S, s, term=1)
    tpt = pop[-1] * 0.6 + pta[1] * 0.4
    add('tpt' + S, ('Right' if s == 'R' else 'Left') + ' tibioperoneal trunk', 'a', [pop[-1], tpt], 0.2, 'pop' + S, s)
    add('pta' + S, ('Right' if s == 'R' else 'Left') + ' posterior tibial artery', 'a', [tpt] + pta[1:], [0.16, 0.13], 'tpt' + S, s)
    add('pera' + S, ('Right' if s == 'R' else 'Left') + ' peroneal (fibular) artery', 'a', [tpt] + fib[1:], [0.14, 0.1], 'tpt' + S, s, term=1)
    calc = bone('# calcaneus', s).v; mt1 = bc('# first metatarsal bone', s, (0.7, 0.05, 0.5)); mt5 = bc('# fifth metatarsal bone', s, (0.5, 0.05, 0.5))
    pl0 = pta[-1]
    add('mpl' + S, ('Right' if s == 'R' else 'Left') + ' medial plantar artery', 'a', [pl0, pl0 * 0.5 + mt1 * 0.5 + np.array([0, -0.3, -1.5]), mt1 + np.array([0, -0.2, 1.2])], 0.08, 'pta' + S, s, term=1)
    arch = [pl0, bc('# cuboid bone', s, (0.5, 0.0, 0.5), (0, -0.2, 0)), bc('# fifth metatarsal bone', s, (0.5, 0.05, 0.75)), bc('# third metatarsal bone', s, (0.5, 0.05, 0.75)), bc('# second metatarsal bone', s, (0.5, 0.05, 0.7))]
    add('lpl' + S, ('Right' if s == 'R' else 'Left') + ' lateral plantar artery and plantar arch', 'a', arch, [0.1, 0.07], 'pta' + S, s, term=1)

    # ---- veins: head and neck ----
    ijt = V['ij' + S]['pts'][0]
    add('sig' + S, ('Right' if s == 'R' else 'Left') + ' transverse and sigmoid sinus', 'v', [mir([0, 154.6, 0.9], s)] + [oncortex(mir(p, s), 0.25) for p in [[-3.4, 154.2, 1.4], [-5.6, 153.6, 3.6]]] + [mir(p, s) for p in [[-5.6, 152.0, 5.0], [-4.8, 150.4, 6.0], [-3.8, 149.0, 6.8]]], [0.22, 0.26], 'iju' + S, s, defer=1)
    add('iju' + S, ('Right' if s == 'R' else 'Left') + ' internal jugular vein (upper neck)', 'v', [mir(p, s) for p in [[-3.8, 149.0, 6.8], [-4.2, 146.6, 8.6], [-4.0, 143.2, 10.4], [-3.4, 140.8, 11.3]]] + [ijt], [0.3, 0.42], 'ij' + S, s)
    sv = V['scv' + S]['pts']; svl = sv[0]
    ej = [mir([-5.4, 149.4, 10.8], s)] + [onskin(mir(p, s), 0.25) for p in [[-5.5, 146.0, 10.6], [-5.7, 142.0, 10.2]]] + [mir([-5.6, 138.6, 10.6], s), sv[min(len(sv) - 1, 2)]]
    add('ej' + S, ('Right' if s == 'R' else 'Left') + ' external jugular vein', 'v', ej, [0.16, 0.2], 'scv' + S, s)
    # ---- veins: upper limb ----
    vsub = msk('v_sub', s); ceph = msk('v_ceph', s); bas = msk('v_bas', s); mcv = msk('v_mcv', s)
    add('axv' + S, ('Right' if s == 'R' else 'Left') + ' axillary vein', 'v', [vsub[0], vsub[0] * 0.5 + svl * 0.5 + np.array([0, 0.5, 0.6]), svl], [0.34, 0.38], 'scv' + S, s)
    add('ceph' + S, ('Right' if s == 'R' else 'Left') + ' cephalic vein', 'v', [onskin(p, 0.25) for p in ceph[:-1]] + [ceph[-1] * 0.6 + svl * 0.4], [0.14, 0.18], 'axv' + S, s, defer=1)
    bas2 = [onskin(p, 0.25) for p in bas[:2]] + bas[2:]
    add('bas' + S, ('Right' if s == 'R' else 'Left') + ' basilic vein', 'v', bas2, [0.15, 0.22], 'axv' + S, s)
    add('mcv' + S, ('Right' if s == 'R' else 'Left') + ' median cubital vein', 'v', [onskin(p, 0.22) for p in mcv[:-1]] + [mcv[-1]], 0.14, 'bas' + S, s)
    bp_ = V['brach' + S]['pts']; off = mir([0.35, 0, -0.3], s)
    add('brv' + S, ('Right' if s == 'R' else 'Left') + ' brachial veins', 'v', [p + off for p in bp_[::-1]] + [vsub[0]], [0.13, 0.17], 'axv' + S, s, defer=1)
    # ---- veins: lower limb ----
    vfem = msk('v_fem', s); gsv = msk('v_gsv', s); ssv = msk('v_ssv', s)
    eiv0 = V['eiv' + S]['pts'][0]
    add('cfv' + S, ('Right' if s == 'R' else 'Left') + ' common femoral vein', 'v', [vfem[1], vfem[1] * 0.5 + eiv0 * 0.5 + np.array([0, 0, 0.2]), eiv0], [0.4, 0.42], 'eiv' + S, s)
    sfa = V['sfa' + S]['pts']; offv = mir([0.45, 0, -0.35], s)
    add('fv' + S, ('Right' if s == 'R' else 'Left') + ' femoral vein', 'v', [p + offv for p in sfa[::-1]] + [vfem[1]], [0.33, 0.38], 'cfv' + S, s, defer=1)
    add('dfv' + S, ('Right' if s == 'R' else 'Left') + ' deep femoral vein', 'v', [p + offv for p in V['pfa' + S]['pts'][::-1][:-1]] + [vfem[1] * 0.7 + eiv0 * 0.3], [0.18, 0.28], 'cfv' + S, s, defer=1)
    popv = [p + mir([0.4, 0, -0.45], s) for p in V['pop' + S]['pts'][::-1]]
    add('popv' + S, ('Right' if s == 'R' else 'Left') + ' popliteal vein', 'v', popv + [V['fv' + S]['pts'][0]], [0.28, 0.32], 'fv' + S, s, defer=1)
    for a, nm in [('pta', 'posterior tibial veins'), ('ata', 'anterior tibial veins'), ('pera', 'peroneal veins')]:
        q = V[a + S]['pts'][::-1]; o2 = mir([0.3, 0, -0.25], s)
        add(a[:-1] + 'v' + S, ('Right' if s == 'R' else 'Left') + ' ' + nm, 'v', [p + o2 for p in q] + [popv[-2] if a != 'ata' else popv[-2] * 0.5 + popv[-3] * 0.5], [0.12, 0.2], 'popv' + S, s, defer=1)
    add('gsv' + S, ('Right' if s == 'R' else 'Left') + ' great saphenous vein', 'v', [onskin(p, 0.3) for p in gsv[:-1]] + [vfem[1] * 0.4 + eiv0 * 0.6 + mir([0, -0.8, 0.4], s)], [0.16, 0.24], 'cfv' + S, s, defer=1)
    add('ssv' + S, ('Right' if s == 'R' else 'Left') + ' small saphenous vein', 'v', [onskin(p, 0.3) for p in ssv[:-1]] + [popv[0] * 0.3 + popv[1] * 0.7], [0.12, 0.16], 'popv' + S, s, defer=1)

# basilar artery (after both vertebrals)
add('basilar', 'Basilar artery', 'a', [np.array([0, 151.2, 10.2]), np.array([0, 152.4, 10.75]), np.array([0, 153.8, 10.9])], 0.16, 'vert_R', 'M', cereb=1)
add('acom', 'Anterior communicating artery', 'a', [np.array([-0.25, 153.5, 14.0]), np.array([0.25, 153.5, 14.0])], 0.045, 'aca_R', 'M', cereb=1)
# superior sagittal sinus
sss = [np.array([0, 155.8, 17.2])] + [oncortex(np.array(p), 0.3) for p in [[0, 159.6, 16.6], [0, 162.6, 13.4], [0, 163.4, 9.0], [0, 162.2, 4.6], [0, 159.0, 1.2]]] + [np.array([0, 154.6, 0.9])]
for p in sss: p[0] = 0
add('sss', 'Superior sagittal sinus', 'v', sss, [0.12, 0.3], 'sig_R', 'M')
# portal venous system and hepatic veins
conf = V['smv']['pts'][-1] * 0.5 + V['splv']['pts'][-1] * 0.5
add('portal', 'Portal vein', 'p', [conf, conf + np.array([-1.6, 1.4, 0.2]), np.array([-3.6, 110.6, 12.8]), np.array([-4.6, 111.6, 12.9])], 0.5, None)
add('rpv', 'Right portal vein branch', 'p', [np.array([-4.6, 111.6, 12.9]), np.array([-6.4, 112.4, 12.3]), np.array([-8.4, 113.4, 11.0])], [0.36, 0.25], 'portal', term=1)
add('lpv', 'Left portal vein branch', 'p', [np.array([-4.6, 111.6, 12.9]), np.array([-3.0, 112.6, 14.2]), np.array([-0.6, 113.6, 15.4]), np.array([1.8, 114.0, 15.4])], [0.3, 0.2], 'portal', term=1)
V['splv']['parent'] = 'portal'; V['smv']['parent'] = 'portal'
ivt, _ = nearest_on('ivc', np.array([-1.6, 119.0, 11.6]))
for k, nm, pts in [('rhv', 'Right hepatic vein', [[-8.6, 114.6, 9.2], [-5.6, 117.2, 10.4]]), ('mhv', 'Middle hepatic vein', [[-4.0, 113.6, 15.0], [-2.8, 117.2, 12.8]]), ('lhv', 'Left hepatic vein', [[2.0, 115.0, 15.0], [-0.4, 117.8, 12.8]])]:
    add(k, nm, 'v', [np.array(p) for p in pts] + [ivt], [0.14, 0.26], 'ivc', 'M')

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'more.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'more2.py')).read())

# ---------------- tree bookkeeping ----------------
KEYS = list(V)
def resample(p, r, step=0.5):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; n = max(2, int(np.ceil(d[-1] / step)) + 1)
    t = np.linspace(0, d[-1], n); return np.stack([np.interp(t, d, p[:, k]) for k in range(3)], 1), np.interp(t, d, r)
out = []
for k in KEYS:
    v = V[k]
    # connect drawn arteries/veins precisely to the parent line
    par = v['parent']
    tpar = None
    if par:
        q = V[par]['pts']
        if v['kind'] == 'a': end = v['pts'][0]
        else: end = v['pts'][-1]
        i = int(np.argmin(((q - end) ** 2).sum(1)))
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
        tpar = float(d[i] / d[-1]) if d[-1] > 0 else 0
    o = dict(k=k, n=v['n'], kind=v['kind'], side=v['side'], parent=par, tp=None if tpar is None else round(tpar, 3),
             pts=[[round(float(x), 3) for x in p] for p in v['pts']], r=[round(float(x), 3) for x in v['r']])
    for kk in ('mesh', 'term', 'cereb'):
        if v.get(kk): o[kk] = v[kk]
    out.append(o)
json.dump(dict(v=out), open(os.path.join(os.path.dirname(__file__), '..', 'vessels.json'), 'w'), separators=(',', ':'))
print(len(out), 'vessels')
