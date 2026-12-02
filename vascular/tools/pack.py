# Packs the vascular simulator's meshes into ../vasc.bin + ../meta.json (run gen.py first for ../vessels.json).
# Body: the musculoskeletal simulator's BodyParts3D skin and skeleton (bones decimated). Organs, brain, heart, lungs and
# central vessels: BodyParts3D STLs ($BP3D clone). Per-vertex label bytes:
#   skin: [nearest artery index, nearest vein index]; brain: [cerebral artery index]; colon: [0 = SMA, 1 = IMA];
#   heart wall: [0 RCA, 1 LAD, 2 LCx]; pulmonary artery and vein trees: [0 trunk, 1 RUL, 2 RML, 3 RLL, 4 LUL, 5 LLL].
import json, os, numpy as np, trimesh, fast_simplification as fs
from scipy.spatial import cKDTree
import body, cline
H = os.path.dirname(os.path.abspath(__file__))
BP3D = os.environ.get('BP3D', '/tmp/claude-0/-home-user/ca3613d5-94ae-5ca3-b8ed-45af7d62771c/scratchpad/bp3d') + '/assets/BodyParts3D_data/stl/'
VJ = json.load(open(os.path.join(H, '..', 'vessels.json')))['v']
KI = {v['k']: i for i, v in enumerate(VJ)}
def dense(v, step=0.3):
    p = np.array(v['pts']); out = [p[0]]
    for a, b in zip(p[:-1], p[1:]):
        n = max(1, int(np.linalg.norm(b - a) / step))
        for j in range(1, n + 1): out.append(a + (b - a) * j / n)
    return np.array(out)
def tree_of(pred):
    pts, lab = [], []
    for i, v in enumerate(VJ):
        if pred(v): d = dense(v); pts.append(d); lab += [i] * len(d)
    return cKDTree(np.vstack(pts)), np.array(lab)
def simp(v, f, tgt):
    v = np.asarray(v, np.float32); f = np.asarray(f, np.int32)
    if len(f) > tgt * 1.05: v, f = fs.simplify(v, f, target_reduction=1 - tgt / len(f))
    return np.asarray(v, float), np.asarray(f)
def stl(i, tgt):
    m = trimesh.load(BP3D + i + '.stl', process=True); v, f = simp(m.vertices, m.faces, tgt); return cline.tr(v), f

items = []
P = body.load()
# skin with artery and vein labels
skin = [p for p in P if p.c == 'skin'][0]
ta, la = tree_of(lambda v: v['kind'] == 'a' and not v.get('cereb') and v['k'] not in ('asc', 'arch'))
tv, lv = tree_of(lambda v: v['kind'] == 'v' and v['k'] not in ('sss',) and not v['k'].startswith('sig'))
_, ia = ta.query(skin.v); _, iv = tv.query(skin.v)
items.append(dict(id='skin', n='Skin', c='skin', v=skin.v, f=skin.f, a=np.stack([la[ia], lv[iv]], 1).astype(np.uint8)))
for p in P:
    if p.c in ('bone', 'cartilage'):
        v, f = simp(p.v, p.f, max(60, int(len(p.f) * (0.22 if p.c == 'bone' else 0.4))))
        items.append(dict(id=p.id, n=p.name, c='bone' if p.c == 'bone' else 'cart', v=v, f=f))
    elif p.c == 'organ':
        items.append(dict(id=p.id, n=p.name, c='eye', v=p.v, f=p.f))
# organs with their arterial supply (art) for perfusion colouring
ORG = [('FMA7197', 'Liver', 'cha', 9000), ('FMA7196', 'Spleen', 'spa', 3000), ('FMA7204', 'Right kidney', 'ra_R', 4000), ('FMA7205', 'Left kidney', 'ra_L', 4000),
       ('FMA7148', 'Stomach', 'lga', 4000), ('FMA7206', 'Duodenum', 'cha', 3500), ('FMA7207', 'Jejunum', 'sma', 9000), ('FMA7208', 'Ileum', 'sma', 9000),
       ('FMA14543nsn', 'Colon', 'sma', 12000), ('FMA14544', 'Rectum', 'ima', 2500), ('FMA14542', 'Appendix', 'sma', 400), ('FMA7198nsn', 'Pancreas', 'spa', 3000),
       ('FMA7202', 'Gallbladder', 'cha', 1500), ('FMA15900', 'Urinary bladder', 'iia_R', 1500), ('FMA7131', 'Esophagus', 'desc', 1500)]
for i, n, art, tgt in ORG:
    v, f = stl(i, tgt); it = dict(id=i, n=n, c='organ', v=v, f=f, art=art)
    if n == 'Colon': it['a'] = (v[:, 0] > 3.0).astype(np.uint8)[:, None]   # right and transverse colon: SMA; left colon: IMA
    items.append(it)
LOBES = [('FMA7333', 'Right upper lobe', 1), ('FMA7383', 'Right middle lobe', 2), ('FMA7337', 'Right lower lobe', 3), ('FMA7370', 'Left upper lobe', 4), ('FMA7371', 'Left lower lobe', 5)]
lobe_pts, lobe_lab = [], []
for i, n, L in LOBES:
    v, f = stl(i, 5000); items.append(dict(id=i, n=n, c='lung', v=v, f=f, lobe=L)); lobe_pts.append(v); lobe_lab += [L] * len(v)
lt = cKDTree(np.vstack(lobe_pts)); lobe_lab = np.array(lobe_lab)
for i, n, c, tgt in [('FMA66326', 'Pulmonary arteries', 'pa', 26000), ('FMA66643', 'Pulmonary veins', 'pv', 18000)]:
    v, f = stl(i, tgt); d, j = lt.query(v); lab = np.where(d > 1.2, 0, lobe_lab[j]).astype(np.uint8)
    items.append(dict(id=i, n=n, c=c, v=v, f=f, a=lab[:, None]))
# heart and coronary vessels
COR = [('FMA3802', 'Right coronary artery', 0), ('FMA3818', 'Acute marginal branch (RCA)', 0), ('FMA3840nsn', 'Posterior descending artery (RCA)', 0),
       ('FMA4685', 'Left main coronary artery', 1), ('FMA3862nsn', 'Left anterior descending artery', 1), ('FMA3895', 'Circumflex artery', 2)]
cp, cl = [], []
for i, n, L in COR:
    v, f = stl(i, 2500); items.append(dict(id=i, n=n, c='cor', v=v, f=f, cor=L)); cp.append(v); cl += [L] * len(v)
ct = cKDTree(np.vstack(cp)); cl = np.array(cl)
for i, n in [('FMA4706', 'Coronary sinus'), ('FMA4707', 'Great cardiac vein'), ('FMA4713', 'Middle cardiac vein')]:
    v, f = stl(i, 1800); items.append(dict(id=i, n=n, c='cv', v=v, f=f))
m = trimesh.load(BP3D + 'FMA7274.stl', process=True)
cc = sorted(m.split(only_watertight=False), key=lambda x: -len(x.faces)); m = cc[0]
v, f = simp(m.vertices, m.faces, 26000); v = cline.tr(v); _, j = ct.query(v)
items.append(dict(id='FMA7274', n='Heart', c='heart', v=v, f=f, a=cl[j].astype(np.uint8)[:, None]))
# brain: cortex, cerebellum, brainstem, labelled by the nearest cerebral artery
tb, lb = tree_of(lambda v: v.get('cereb') and v['kind'] == 'a' and v['k'] not in ('basilar', 'acom') and not v['k'].startswith('pcom'))
GYR = 'FMA72653 FMA72654 FMA72655 FMA72656 FMA72661 FMA72662 FMA72665 FMA72666 FMA72667 FMA72668 FMA72669 FMA72670 FMA72685 FMA72686 FMA72687 FMA72688 FMA72689 FMA72690 FMA72705 FMA72706 FMA72717 FMA72718 FMA72800 FMA72801 FMA72804 FMA72805 FMA72977 FMA72978 BP49 BP50 BP51'.split()
for i in GYR + ['FMA67944', 'FMA67943', 'FMA62004', 'FMA61993nsn']:
    tgt = 9000 if i == 'FMA67944' else 1400 if i in GYR else 1200
    v, f = stl(i, tgt); _, j = tb.query(v)
    items.append(dict(id=i, n='Cerebellum' if i == 'FMA67944' else 'Brainstem' if i in ('FMA67943', 'FMA62004', 'FMA61993nsn') else 'Cerebrum', c='brain', v=v, f=f, a=lb[j].astype(np.uint8)[:, None]))
# central vessel meshes (BodyParts3D), linked to their centre line
for i, v_ in enumerate(VJ):
    if v_.get('mesh'):
        tgt = {'FMA3784': 7000}.get(v_['mesh'], 2600)
        v, f = stl(v_['mesh'], tgt); items.append(dict(id=v_['mesh'], n=v_['n'], c='ves', v=v, f=f, ves=v_['k']))

meta = []; buf = bytearray()
for it in items:
    v = it['v']; f = np.asarray(it['f'])
    if len(v) > 65535: raise Exception('too many verts ' + it['n'])
    lo, hi = v.min(0), v.max(0); sc = np.where(hi - lo > 0, hi - lo, 1)
    q = np.round((v - lo) / sc * 65535).astype(np.uint16)
    buf += q.tobytes(); buf += f.astype(np.uint16).tobytes()
    e = dict(id=it['id'], n=it['n'], c=it['c'], v=len(v), t=len(f), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi])
    for k in ('art', 'lobe', 'cor', 'ves'):
        if k in it: e[k] = it[k]
    if 'a' in it:
        a = np.ascontiguousarray(it['a'], np.uint8); e['a'] = a.shape[1]; buf += a.tobytes()
        if len(buf) % 2: buf += b'\0'
    meta.append(e)
open(os.path.join(H, '..', 'vasc.bin'), 'wb').write(buf)
json.dump(dict(parts=meta), open(os.path.join(H, '..', 'meta.json'), 'w'), separators=(',', ':'))
print(len(meta), 'parts', round(len(buf) / 1e6, 2), 'MB', sum(m['t'] for m in meta), 'tris')
