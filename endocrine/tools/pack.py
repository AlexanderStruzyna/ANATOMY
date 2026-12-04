# Packs the endocrine simulator's meshes into ../endo.bin + ../meta.json.
# Body: the musculoskeletal simulator's BodyParts3D skin, skeleton and neck muscles. Glands, brain, organs and great
# vessels: BodyParts3D STLs ($BP3D clone, git clone --filter=blob:none Kevin-Mattheus-Moerman/BodyParts3D).
# BodyParts3D has no thyroid, parathyroid or female organs, so those are modelled here from anatomical landmarks
# (trachea, thyroid cartilage, carotids, bladder) at the real proportions of this body.
# Per-part fields: c = material class, g = gland id (tap target), sub = sub-region name; per-vertex label byte 'a' where
# a gland has regions (pituitary: 0 anterior, 1 posterior; pancreas: 0 head, 1 neck, 2 body, 3 tail; adrenal: 0 cortex rim).
import json, os, numpy as np, trimesh, fast_simplification as fs
from scipy.spatial import cKDTree
import body, cline
H = os.path.dirname(os.path.abspath(__file__))
BP3D = os.environ.get('BP3D', '/tmp/claude-0/-home-user/bb0302dc-339e-5838-ac3c-bef836700817/scratchpad/bp3d') + '/assets/BodyParts3D_data/stl/'
def simp(v, f, tgt):
    v = np.asarray(v, np.float32); f = np.asarray(f, np.int32)
    if len(f) > tgt * 1.05: v, f = fs.simplify(v, f, target_reduction=1 - tgt / len(f))
    return np.asarray(v, float), np.asarray(f)
def stl(i, tgt, big=True):
    m = trimesh.load(BP3D + i + '.stl', process=True)
    if big:
        cc = m.split(only_watertight=False)
        if len(cc) > 1: m = trimesh.util.concatenate([c for c in cc if len(c.faces) > len(m.faces) * 0.02])
    v, f = simp(m.vertices, m.faces, tgt); return cline.tr(v), f
items = []
def add(id, n, c, v, f, **kw): items.append(dict(id=id, n=n, c=c, v=np.asarray(v, float), f=np.asarray(f), **kw))

# ---------------- body from the MSK simulator ----------------
P = body.load()
skin = [p for p in P if p.c == 'skin'][0]; add('skin', 'Skin', 'skin', skin.v, skin.f)
NECK = ('sternohyoid', 'sternothyroid', 'omohyoid', 'thyrohyoid', 'sternocleidomastoid', 'platysma')
for p in P:
    if p.c in ('bone', 'cartilage'):
        v, f = simp(p.v, p.f, max(60, int(len(p.f) * (0.16 if p.c == 'bone' else 0.4))))
        add(p.id, p.name, 'bone' if p.c == 'bone' else 'cart', v, f)
    elif p.c == 'organ': add(p.id, p.name, 'eye', p.v, p.f)
    elif p.c == 'muscle' and any(k in p.base for k in NECK) and 'platysma' not in p.base:
        v, f = simp(p.v, p.f, 1200); add(p.id, p.name, 'muscle', v, f)

# ---------------- brain and the hypothalamic-pituitary unit ----------------
GYR = 'FMA72653 FMA72654 FMA72655 FMA72656 FMA72661 FMA72662 FMA72665 FMA72666 FMA72667 FMA72668 FMA72669 FMA72670 FMA72685 FMA72686 FMA72687 FMA72688 FMA72689 FMA72690 FMA72705 FMA72706 FMA72717 FMA72718 FMA72800 FMA72801 FMA72804 FMA72805 FMA72977 FMA72978 BP49 BP50 BP51 FMA72975 FMA72976'.split()
for i in GYR:
    v, f = stl(i, 1100); add(i, 'Cerebrum', 'brain', v, f)
for i, n, t in [('FMA67944', 'Cerebellum', 5000), ('FMA67943', 'Pons', 1500), ('FMA62004', 'Medulla oblongata', 1200), ('FMA61993nsn', 'Midbrain', 1500),
                ('FMA86464', 'Corpus callosum', 2500), ('FMA258714', 'Right thalamus', 1500), ('FMA258716', 'Left thalamus', 1500)]:
    v, f = stl(i, t); add(i, n, 'deep', v, f)
for i, n, t in [('FMA78454', 'Third ventricle', 2000), ('FMA78449', 'Right lateral ventricle', 2500), ('FMA78450', 'Left lateral ventricle', 2500)]:
    v, f = stl(i, t); add(i, n, 'csf', v, f)
for i, n, t in [('FMA62045', 'Optic chiasm', 1500), ('FMA62382', 'Right optic tract', 900), ('FMA67936', 'Left optic tract', 900)]:
    v, f = stl(i, t); add(i, n, 'nerve', v, f)
v, f = stl('FMA74877', 900); add('FMA74877', 'Mammillary bodies', 'deep', v, f, g='hypothal', sub='Mammillary bodies')
v, f = stl('FMA62008nsn', 4000); add('FMA62008nsn', 'Hypothalamus', 'gland', v, f, g='hypothal'); HYP = v
v, f = stl('FMA62327', 600) if os.path.exists(BP3D + 'FMA62327.stl') else (None, None)
if v is not None: add('FMA62327', 'Tuber cinereum and median eminence', 'gland', v, f, g='hypothal', sub='Median eminence')
v, f = stl('FMA13889', 3000); PIT = v
# anterior lobe (adenohypophysis) is the front ~75%; posterior lobe (neurohypophysis) the back
z0, z1 = v[:, 2].min(), v[:, 2].max(); lab = (v[:, 2] < z0 + 0.3 * (z1 - z0)).astype(np.uint8)
add('FMA13889', 'Pituitary gland', 'gland', v, f, g='pituitary', a=lab[:, None])
v, f = stl('FMA62033', 1500); add('FMA62033', 'Pineal gland', 'gland', v, f, g='pineal')

# ---------------- neck: larynx, trachea, thyroid, parathyroids ----------------
v, f = stl('FMA55099', 3000); add('FMA55099', 'Thyroid cartilage', 'cart2', v, f); TC = v
v, f = stl('FMA7394', 4000); add('FMA7394', 'Trachea', 'cart2', v, f); TR = v
v, f = stl('FMA7409', 3000); add('FMA7409', 'Bronchi', 'cart2', v, f)
v, f = stl('FMA7131', 1600); add('FMA7131', 'Esophagus', 'gut', v, f); ES = v
def tr_c(y):   # trachea centre and half-widths at height y
    s = TR[np.abs(TR[:, 1] - y) < 0.3]; lo, hi = s.min(0), s.max(0); return (lo + hi) / 2, (hi - lo) / 2
VES = {}
for i, n, kind, t in [('FMA3736', 'Ascending aorta', 'a', 1800), ('FMA3768', 'Aortic arch', 'a', 2500), ('FMA3784', 'Descending aorta', 'a', 5000), ('FMA3932nsn', 'Brachiocephalic trunk', 'a', 900),
                      ('FMA3941', 'Right common carotid artery', 'a', 1400), ('FMA4058', 'Left common carotid artery', 'a', 1600), ('FMA3953', 'Right subclavian artery', 'a', 1200), ('FMA4694', 'Left subclavian artery', 'a', 1200),
                      ('FMA50737', 'Celiac trunk', 'a', 600), ('FMA14749', 'Superior mesenteric artery', 'a', 1200), ('FMA14752', 'Right renal artery', 'a', 800), ('FMA14753', 'Left renal artery', 'a', 800),
                      ('FMA14765', 'Right common iliac artery', 'a', 700), ('FMA14766', 'Left common iliac artery', 'a', 700),
                      ('FMA10951', 'Inferior vena cava', 'v', 3000), ('FMA4720', 'Superior vena cava', 'v', 1000), ('FMA4754', 'Right internal jugular vein', 'v', 600), ('FMA4762', 'Left internal jugular vein', 'v', 600),
                      ('FMA4751', 'Right brachiocephalic vein', 'v', 700), ('FMA4761', 'Left brachiocephalic vein', 'v', 900), ('FMA14335', 'Right renal vein', 'v', 700), ('FMA14336', 'Left renal vein', 'v', 900),
                      ('FMA14331', 'Splenic vein', 'v', 900), ('FMA14332', 'Superior mesenteric vein', 'v', 900), ('FMA21387', 'Right common iliac vein', 'v', 700), ('FMA21388', 'Left common iliac vein', 'v', 700)]:
    v, f = stl(i, t); add(i, n, 'art' if kind == 'a' else 'vein', v, f); VES[i] = v
CAR = {'R': VES['FMA3941'], 'L': VES['FMA4058']}
def ellipsoid(c, r, sub=3):
    s = trimesh.creation.icosphere(subdivisions=sub); v = s.vertices * np.array(r) + np.array(c); return v, s.faces
def push_out(v, y0, y1, extra=0.05, keep=None):
    """push vertices that fall inside the trachea (an elliptic tube) out to its surface"""
    v = v.copy()
    for k in range(len(v)):
        y = v[k, 1]
        if y < y0 or y > y1: continue
        c, hw = tr_c(np.clip(y, 130.5, 141.2)); d = (v[k] - c)[[0, 2]] / (hw[[0, 2]] + extra)
        r = np.hypot(*d)
        if r < 1: v[k, [0, 2]] = c[[0, 2]] + d / max(r, 1e-6) * (hw[[0, 2]] + extra)
    return v
def push_from(v, pts, rad):
    t = cKDTree(pts); d, j = t.query(v); m = d < rad
    dirv = v[m] - pts[j[m]]; n = np.linalg.norm(dirv, axis=1)[:, None] + 1e-9
    v = v.copy(); v[m] = pts[j[m]] + dirv / n * rad; return v
def smooth(v, f, it=3):
    m = trimesh.Trimesh(v, f, process=False); trimesh.smoothing.filter_taubin(m, iterations=it); return np.asarray(m.vertices)
# thyroid lobes: pear-shaped, upper pole at the oblique line of the thyroid cartilage, lower pole at the 5th-6th ring;
# they hug the trachea and sit anteromedial to the carotid sheath
yt = TC[:, 1].min()   # lower border of the thyroid cartilage ~ cricoid level
THY = {}
for side, sx in (('R', -1), ('L', 1)):
    c, hw = tr_c(yt - 1.6)
    top, bot = yt + 1.3, yt - 3.6; mid = (top + bot) / 2; L = (top - bot) / 2
    v, f = ellipsoid([0, 0, 0], [0.62, L, 0.66], 4)
    u = (v[:, 1] / L)   # -1 bottom .. 1 top
    w = np.where(u > 0, 1 - 0.55 * u ** 2, 1 - 0.15 * u ** 2)    # narrow upper pole, broad lower pole
    v[:, 0] *= w; v[:, 2] *= w
    v[:, 0] += sx * (hw[0] + 0.45) + c[0] - sx * 0.12 * u; v[:, 1] += mid
    v[:, 2] += c[2] + 0.35 + 0.1 * u
    v = push_out(v, bot - 1, top + 1, 0.08)
    v = push_from(v, CAR[side], 0.62)
    v = smooth(v, f, 4); THY[side] = v
    add('thy' + side, ('Right' if side == 'R' else 'Left') + ' thyroid lobe', 'gland', v, f, g='thyroid', sub=('Right' if side == 'R' else 'Left') + ' lobe')
# isthmus across tracheal rings 2-4
c, hw = tr_c(yt - 1.5)
v, f = ellipsoid([0, 0, 0], [1.0, 0.5, 0.28], 4)
v[:, 0] += c[0]; v[:, 1] += yt - 1.5; v[:, 2] += c[2] + hw[2] + 0.1
v = push_out(v, yt - 3, yt, 0.1); v = smooth(v, f, 3)
add('thyI', 'Thyroid isthmus', 'gland', v, f, g='thyroid', sub='Isthmus')
# pyramidal lobe (present in ~40-50%): thin finger up from the isthmus, left of midline, toward the hyoid
p0 = np.array([c[0] + 0.25, yt - 1.2, c[2] + hw[2] + 0.2]); p1 = np.array([c[0] + 0.35, yt + 1.4, TC[:, 2].max() + 0.1])
cyl = trimesh.creation.capsule(height=np.linalg.norm(p1 - p0), radius=0.16, count=[10, 10])
d = (p1 - p0) / np.linalg.norm(p1 - p0); R = trimesh.geometry.align_vectors([0, 0, 1], d)
cv = trimesh.transform_points(cyl.vertices + [0, 0, np.linalg.norm(p1 - p0) / 2], R) + p0
add('thyP', 'Pyramidal lobe', 'gland', cv, cyl.faces, g='thyroid', sub='Pyramidal lobe')
# parathyroids on the back of each lobe: superior pair at the cricoid level, inferior pair near the lower pole
for side, sx in (('R', -1), ('L', 1)):
    lv = THY[side]
    for nm, yy in (('superior', yt - 0.5), ('inferior', yt - 3.0)):
        band = lv[np.abs(lv[:, 1] - yy) < 0.3]; back = band[np.argmin(band[:, 2])]
        v, f = ellipsoid([0, 0, 0], [0.22, 0.3, 0.16], 3); v += back + [sx * 0.05, 0, -0.1]
        add(f'pth{side}{nm[0]}', ('Right ' if side == 'R' else 'Left ') + nm + ' parathyroid', 'para', v, f, g='parathyroid', sub=('Right ' if side == 'R' else 'Left ') + nm)

# ---------------- chest ----------------
v, f = stl('FMA71194', 2500); add('FMA71194', 'Thymus, right lobe', 'gland', v, f, g='thymus')
v, f = stl('FMA71195', 2500); add('FMA71195', 'Thymus, left lobe', 'gland', v, f, g='thymus')
m = trimesh.load(BP3D + 'FMA7274.stl', process=True); cc = sorted(m.split(only_watertight=False), key=lambda x: -len(x.faces)); m = cc[0]
v, f = simp(m.vertices, m.faces, 9000); add('FMA7274', 'Heart', 'heart', cline.tr(v), f, g='heart')
for i, n in [('FMA7333', 'Right upper lobe'), ('FMA7383', 'Right middle lobe'), ('FMA7337', 'Right lower lobe'), ('FMA7370', 'Left upper lobe'), ('FMA7371', 'Left lower lobe')]:
    v, f = stl(i, 2200); add(i, n, 'lung', v, f, g='lung')

# ---------------- abdomen ----------------
for i, n, t, g in [('FMA7197', 'Liver', 6000, 'liver'), ('FMA7202', 'Gallbladder', 900, None), ('FMA7196', 'Spleen', 1800, None), ('FMA7148', 'Stomach', 3500, 'stomach'),
                   ('FMA7206', 'Duodenum', 2500, 'duodenum'), ('FMA7207', 'Jejunum', 5000, None), ('FMA7208', 'Ileum', 5000, None), ('FMA14543nsn', 'Colon', 7000, None), ('FMA14544', 'Rectum', 1500, None)]:
    v, f = stl(i, t); add(i, n, 'organ' if g else 'gut', v, f, **({'g':g} if g else {}))
for i, n, g in [('FMA7204', 'Right kidney', 'kidney'), ('FMA7205', 'Left kidney', 'kidney')]:
    v, f = stl(i, 3500); add(i, n, 'kidney', v, f, g=g)
for i, n in [('FMA15571', 'Right ureter'), ('FMA15572', 'Left ureter'), ('FMA15900', 'Urinary bladder'), ('FMA19667', 'Urethra')]:
    v, f = stl(i, 900 if 'ure' in n.lower() else 1800); add(i, n, 'uro', v, f)
for i, n in [('FMA15629', 'Right adrenal gland'), ('FMA15630', 'Left adrenal gland')]:
    v, f = stl(i, 3500); add(i, n, 'gland', v, f, g='adrenal', sub=n.split()[0] + ' adrenal')
# pancreas: head (right of the SMV, in the duodenal C), neck (over the SMV/portal), body, tail (to the splenic hilum)
v, f = stl('FMA7198nsn', 5000); x = v[:, 0]
lab = np.where(x < -1.6, 0, np.where(x < 0.2, 1, np.where(x < 3.6, 2, 3))).astype(np.uint8)
add('FMA7198nsn', 'Pancreas', 'gland', v, f, g='pancreas', a=lab[:, None])
v, f = stl('FMA10419', 600); add('FMA10419', 'Pancreatic duct', 'duct', v, f, g='pancreas', sub='Pancreatic duct')
# ---------------- pelvis: male (BodyParts3D) ----------------
for i, n, g, t in [('FMA7211', 'Right testis', 'testis', 1500), ('FMA7212', 'Left testis', 'testis', 1500), ('FMA18256', 'Right epididymis', None, 600), ('FMA18257', 'Left epididymis', None, 600),
                   ('FMA9600', 'Prostate', None, 1200), ('FMA19387', 'Right seminal vesicle', None, 700), ('FMA19388', 'Left seminal vesicle', None, 700),
                   ('FMA19235', 'Right vas deferens', None, 500), ('FMA19236', 'Left vas deferens', None, 500),
                   ('FMA19618', 'Corpus cavernosum', None, 900), ('FMA19617nsn', 'Corpus spongiosum', None, 600), ('FMA18247', 'Glans penis', None, 500)]:
    v, f = stl(i, t, big=False)
    if g == 'testis':   # BodyParts3D testes are low-poly: subdivide and smooth
        m = trimesh.Trimesh(v, f).subdivide().subdivide(); trimesh.smoothing.filter_taubin(m, iterations=8); v, f = m.vertices, m.faces
    add(i, n, 'gland' if g else 'male', v, f, sex='m', **({'g':g, 'sub':n} if g else {}))
# ---------------- pelvis: female (modelled) ----------------
BL = [it for it in items if it['n'] == 'Urinary bladder'][0]['v']; bc = (BL.min(0) + BL.max(0)) / 2; btop = BL[:, 1].max(); bback = BL[:, 2].min()
# uterus: anteverted, anteflexed pear ~7.5 x 5 x 3 cm (scaled to this body ~0.85), lying on the back-top of the bladder
k = 0.85
v, f = ellipsoid([0, 0, 0], [2.5 * k, 3.75 * k, 1.5 * k], 4)
u = v[:, 1] / (3.75 * k); w = np.where(u > 0, 1.0 - 0.05 * u, 1 - 0.55 * u ** 2 * 0.9); v[:, 0] *= w; v[:, 2] *= np.where(u > 0, 1, 1 - 0.3 * u ** 2)
ang = np.radians(-55)   # tip forward over the bladder
Rx = np.array([[1, 0, 0], [0, np.cos(ang), -np.sin(ang)], [0, np.sin(ang), np.cos(ang)]]); v = v @ Rx.T
UC = np.array([bc[0], btop + 0.4, bback + 1.6]); v += UC; v = smooth(v, f, 3)
add('uterus', 'Uterus', 'repro', v, f, sex='f', g='uterus')
fund = v[np.argmax(v @ (Rx @ [0, 1, 0]))]
for side, sx in (('R', -1), ('L', 1)):
    ov = UC + np.array([sx * 5.2 * k, -0.6, -1.2])
    vv, ff = ellipsoid([0, 0, 0], [0.75 * k, 1.5 * k, 1.0 * k], 3)
    rz = np.radians(sx * 60); Rz = np.array([[np.cos(rz), -np.sin(rz), 0], [np.sin(rz), np.cos(rz), 0], [0, 0, 1]]); vv = vv @ Rz.T + ov
    add('ov' + side, ('Right' if side == 'R' else 'Left') + ' ovary', 'gland', vv, ff, sex='f', g='ovary', sub=('Right' if side == 'R' else 'Left') + ' ovary')
    # uterine tube: from the cornu arching over the ovary to the fimbriae
    cornu = UC + Rx @ np.array([sx * 2.0 * k, 2.6 * k, 0])
    ctrl = np.array([cornu, cornu + [sx * 2.2, 0.6, -0.2], ov + [sx * 1.4, 1.6, 0.4], ov + [sx * 0.2, 1.3, -0.9]])
    t = np.linspace(0, 1, 40)[:, None]
    pts = (1 - t) ** 3 * ctrl[0] + 3 * (1 - t) ** 2 * t * ctrl[1] + 3 * (1 - t) * t ** 2 * ctrl[2] + t ** 3 * ctrl[3]
    rr = 0.14 + 0.18 * t[:, 0] ** 3
    segs = []
    for j in range(len(pts) - 1):
        a, b = pts[j], pts[j + 1]; cy = trimesh.creation.cylinder(radius=rr[j], segment=[a, b], sections=10); segs.append(cy)
    tm = trimesh.util.concatenate(segs); add('tube' + side, ('Right' if side == 'R' else 'Left') + ' uterine tube', 'repro', tm.vertices, tm.faces, sex='f', g='uterus', sub='Uterine tube')
# vagina: tube down and back from the cervix
cerv = UC + Rx @ np.array([0, -3.4 * k, 0])
cy = trimesh.creation.cylinder(radius=0.9, segment=[cerv, cerv + [0, -6.5, -1.6]], sections=16)
add('vagina', 'Vagina', 'repro', cy.vertices, cy.faces, sex='f', g='uterus', sub='Vagina')
# breasts: mammary gland lobes under the chest skin (targets of prolactin and oxytocin)
sk = skin.v
for side, sx in (('R', -1), ('L', 1)):
    ctr = np.array([sx * 9.5, 121.0, 0]); band = sk[(np.abs(sk[:, 0] - ctr[0]) < 1.5) & (np.abs(sk[:, 1] - ctr[1]) < 1.5) & (sk[:, 2] > 10)]
    zf = band[:, 2].max() if len(band) else 18
    v, f = ellipsoid([0, 0, 0], [4.6, 4.2, 2.6], 4); v[:, 2] = np.maximum(v[:, 2], -0.6) * 0.95
    v += [ctr[0], ctr[1], zf - 1.2]
    add('breast' + side, ('Right' if side == 'R' else 'Left') + ' mammary gland', 'breast', v, f, sex='f', g='breast')

# ---------------- anchor points for hormone paths and labels ----------------
def ctr(name):
    for it in items:
        if it['n'] == name: return ((it['v'].min(0) + it['v'].max(0)) / 2).round(2).tolist()
fem = body.find(P, 'femur', 'R'); hum = body.find(P, 'humerus', 'L')
A = dict(hypothal=ctr('Hypothalamus'), pituitary=ctr('Pituitary gland'), pineal=ctr('Pineal gland'), thyroid=[0, yt - 1.6, float(THY['R'][:, 2].mean())],
         parathyroid=ctr('Right inferior parathyroid'), thymus=ctr('Thymus, left lobe'), heart=ctr('Heart'), liver=ctr('Liver'), stomach=ctr('Stomach'), duodenum=ctr('Duodenum'),
         pancreas=ctr('Pancreas'), adrenalR=ctr('Right adrenal gland'), adrenalL=ctr('Left adrenal gland'), kidneyR=ctr('Right kidney'), kidneyL=ctr('Left kidney'),
         testis=ctr('Left testis'), ovary=ctr('Left ovary'), uterus=ctr('Uterus'), breast=ctr('Left mammary gland'), lung=ctr('Right lower lobe'),
         bone=((fem.v.min(0) + fem.v.max(0)) / 2).round(2).tolist(), muscle=(((fem.v.min(0) + fem.v.max(0)) / 2) + [-3.5, 4, 2]).round(2).tolist(),
         fat=[6, 96, 19], skinpt=[-14, 118, 4], gut=ctr('Jejunum'), brain=[0, 158, 8], bladder=ctr('Urinary bladder'), vessels=ctr('Descending aorta'), colon=ctr('Colon'))
LINES = {}
# recurrent laryngeal nerves: up the tracheo-oesophageal groove, right hooks under the subclavian, left under the arch
for side, sx in (('R', -1), ('L', 1)):
    ys = np.linspace(yt + 0.4, yt - 7.0, 18); pts = []
    for y in ys:
        c, hw = tr_c(np.clip(y, 130.5, 141.2)); pts.append([c[0] + sx * (hw[0] * 0.8), y, c[2] - hw[2] * 0.75])
    hook = VES['FMA3953'] if side == 'R' else VES['FMA3768']
    low = hook[np.argmin(hook[:, 1])] if side == 'L' else hook[np.argmin(np.abs(hook[:, 0] + 3.0) + np.abs(hook[:, 1] - hook[:, 1].min()))]
    pts += [[low[0] + sx * 0.2, low[1] - 0.6, low[2] + 0.3], [low[0] + sx * 0.4, low[1] + 0.2, low[2] + 1.2]]
    car = CAR[side]; top = car[np.argmax(car[:, 1])]
    pts += [[top[0] + sx * 0.5, low[1] + 2.5, top[2] - 0.6], [top[0] + sx * 0.5, top[1] + 4, top[2] - 0.6]]
    LINES['rln' + side] = dict(n=('Right' if side == 'R' else 'Left') + ' recurrent laryngeal nerve (and vagus)', c='nerve', r=0.07, pts=np.round(pts, 2).tolist())
# thyroid arteries: superior (from the external carotid) and inferior (thyrocervical trunk, behind the carotid)
for side, sx in (('R', -1), ('L', 1)):
    lv = THY[side]; upper = lv[np.argmax(lv[:, 1])]; lower = lv[np.argmin(lv[:, 1])]; car = CAR[side]; ct = car[np.argmax(car[:, 1])]
    LINES['sta' + side] = dict(n='Superior thyroid artery', c='art', r=0.07, pts=np.round([ct + [sx * 0.1, 1.2, 0.3], ct + [sx * 0.05, 0.6, 0.6], upper + [sx * 0.2, 0.8, 0.2], upper + [0, 0.05, 0]], 2).tolist())
    sub = VES['FMA3953'] if side == 'R' else VES['FMA4694']; o = sub[np.argmin(np.abs(sub[:, 0] - sx * 3.6) + 0.3 * np.abs(sub[:, 1] - sub[:, 1].max()))]
    LINES['ita' + side] = dict(n='Inferior thyroid artery', c='art', r=0.07, pts=np.round([o, o + [0, 2.2, 0], [lower[0] + sx * 1.6, lower[1] + 1.2, lower[2] - 0.8], lower + [sx * 0.2, 0.9, -0.3]], 2).tolist())
    ij = VES['FMA4754'] if side == 'R' else VES['FMA4762']; ijc = ij[np.argmin(np.abs(ij[:, 1] - (yt - 1.0)))]
    LINES['mtv' + side] = dict(n='Middle thyroid vein', c='vein', r=0.06, pts=np.round([lv[np.argmax(lv[:, 0] * sx)] * [1, 1, 1] + [0, -0.4, 0], ijc], 2).tolist())
# adrenal veins: right is short and drains straight into the IVC; left drains into the left renal vein
for side in ('R', 'L'):
    ad = [it for it in items if it['n'] == ('Right' if side == 'R' else 'Left') + ' adrenal gland'][0]['v']
    hil = ad[np.argmin(ad[:, 1] + (0 if side == 'L' else 0))] if side == 'L' else ad[np.argmax(ad[:, 0])]
    if side == 'R':
        ivc = VES['FMA10951']; t = ivc[np.argmin(np.linalg.norm(ivc - hil, axis=1))]; pts = [hil, (hil + t) / 2, t]
        LINES['adv' + side] = dict(n='Right adrenal vein (to the IVC)', c='vein', r=0.09, pts=np.round(pts, 2).tolist())
    else:
        rv = VES['FMA14336']; t = rv[np.argmin(np.linalg.norm(rv - hil, axis=1))]
        LINES['adv' + side] = dict(n='Left adrenal vein (to the left renal vein)', c='vein', r=0.09, pts=np.round([hil, (hil + t) / 2 + [0, 0, 0.3], t], 2).tolist())
# pituitary stalk and portal system: median eminence -> stalk -> anterior lobe
ht = items[[it['n'] for it in items].index('Hypothalamus')]['v']; me = ht[np.argmin(ht[:, 1])]; pt = PIT[np.argmax(PIT[:, 1])]
LINES['stalk'] = dict(n='Pituitary stalk (infundibulum)', c='stalk', r=0.13, pts=np.round([me + [0, 0.1, 0], (me + pt) / 2, pt + [0, -0.05, 0]], 2).tolist())
meta = []; buf = bytearray()
for it in items:
    v = it['v']; f = np.asarray(it['f'])
    if len(v) > 65535: raise Exception('too many verts ' + it['n'])
    lo, hi = v.min(0), v.max(0); sc = np.where(hi - lo > 0, hi - lo, 1)
    q = np.round((v - lo) / sc * 65535).astype(np.uint16)
    buf += q.tobytes(); buf += f.astype(np.uint16).tobytes()
    e = dict(id=it['id'], n=it['n'], c=it['c'], v=len(v), t=len(f), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi])
    for k in ('g', 'sub', 'sex'):
        if k in it: e[k] = it[k]
    if 'a' in it:
        a = np.ascontiguousarray(it['a'], np.uint8); e['a'] = a.shape[1]; buf += a.tobytes()
        if len(buf) % 2: buf += b'\0'
    meta.append(e)
open(os.path.join(H, '..', 'endo.bin'), 'wb').write(buf)
json.dump(dict(parts=meta, anchors=A, lines=LINES), open(os.path.join(H, '..', 'meta.json'), 'w'), separators=(',', ':'))
print(len(meta), 'parts', round(len(buf) / 1e6, 2), 'MB', sum(m['t'] for m in meta), 'tris')
