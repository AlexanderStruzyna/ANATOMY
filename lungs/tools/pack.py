# Packs BodyParts3D thorax meshes into lungs.bin + meta.json + lmk.json for the lung simulator.
# Run from a scratch folder that has the BodyParts3D clone at ./bp3d and write into ./app
#   (git clone --filter=blob:none https://github.com/Kevin-Mattheus-Moerman/BodyParts3D bp3d, then check out the STLs below)
import trimesh, numpy as np, json, os, fast_simplification as fs
from scipy.spatial import cKDTree
from scipy import ndimage
from skimage import measure
D = 'bp3d/assets/BodyParts3D_data/stl/'
OUT = os.environ.get('OUT', 'app')
C = np.array([0., -106., 1240.])
def tr(v): v = np.asarray(v, dtype=np.float64) - C; return np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1) * 0.1
def load(i): return trimesh.load(D + i + '.stl', process=True)

LOBES = [('FMA7333', 'Right upper lobe', 22000), ('FMA7383', 'Right middle lobe', 14000), ('FMA7337', 'Right lower lobe', 26000),
         ('FMA7370', 'Left upper lobe', 26000), ('FMA7371', 'Left lower lobe', 26000)]
RIBN = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']
RIB = {('R', 1): 'FMA7857', ('R', 2): 'FMA7882', ('R', 3): 'FMA7909', ('R', 4): 'FMA7957', ('L', 1): 'FMA7987', ('L', 2): 'FMA8012', ('L', 3): 'FMA8039',
       ('R', 5): 'FMA8066', ('L', 5): 'FMA8093', ('L', 4): 'FMA8148', ('R', 6): 'FMA8175', ('L', 6): 'FMA8202', ('R', 7): 'FMA8229', ('L', 7): 'FMA8256',
       ('R', 8): 'FMA8283', ('L', 8): 'FMA8310', ('R', 9): 'FMA8364', ('L', 9): 'FMA8391', ('R', 10): 'FMA8445', ('L', 10): 'FMA8472',
       ('R', 11): 'FMA8531', ('L', 11): 'FMA8532', ('R', 12): 'FMA8533', ('L', 12): 'FMA8534'}
CART = {('R', 1): 'FMA7875', ('R', 2): 'FMA7886', ('R', 3): 'FMA7913', ('R', 4): 'FMA7976', ('L', 1): 'FMA8005', ('L', 2): 'FMA8031', ('L', 3): 'FMA8058',
        ('R', 5): 'FMA8070', ('L', 5): 'FMA8112', ('L', 4): 'FMA8167', ('R', 6): 'FMA8194', ('L', 6): 'FMA8221', ('R', 7): 'FMA8248', ('L', 7): 'FMA8275'}
VERT = ['FMA9165', 'FMA9187', 'FMA9209', 'FMA9248', 'FMA9922', 'FMA9945', 'FMA9968', 'FMA9991', 'FMA10014', 'FMA10037', 'FMA10059', 'FMA10081']
P = [('FMA7394', 'Trachea', 'trach', 7000), ('FMA7409', 'Bronchial tree', 'air', 60000),
     ('FMA66326', 'Pulmonary arteries', 'pa', 60000), ('FMA66643', 'Pulmonary veins', 'pv', 45000),
     ('FMA7274', 'Heart', 'heart', 36000), ('FMA7246', 'Pulmonary valve', 'heart', 1500),
     ('FMA3736', 'Ascending aorta', 'aorta', 2500), ('FMA3768', 'Aortic arch', 'aorta', 3300), ('FMA3784', 'Descending aorta', 'aorta', 7000),
     ('FMA3932nsn', 'Brachiocephalic artery', 'aorta', 1200), ('FMA3941', 'Right common carotid artery', 'aorta', 1500), ('FMA3953', 'Right subclavian artery', 'aorta', 1500),
     ('FMA4058', 'Left common carotid artery', 'aorta', 700), ('FMA4694', 'Left subclavian artery', 'aorta', 1500),
     ('FMA4720', 'Superior vena cava', 'cava', 1500), ('FMA10951', 'Inferior vena cava', 'cava', 3000), ('FMA4751', 'Right brachiocephalic vein', 'cava', 1400),
     ('FMA4761', 'Left brachiocephalic vein', 'cava', 1900), ('FMA4754', 'Right internal jugular vein', 'cava', 2000), ('FMA4762', 'Left internal jugular vein', 'cava', 2000),
     ('FMA4755', 'Right subclavian vein', 'cava', 950), ('FMA4763', 'Left subclavian vein', 'cava', 1100),
     ('FMA7131', 'Oesophagus', 'eso', 3000), ('FMA71194', 'Thymus (right lobe)', 'thymus', 3000), ('FMA71195', 'Thymus (left lobe)', 'thymus', 3000),
     ('FMA55099', 'Thyroid cartilage (larynx)', 'cart', 4000), ('FMA52749', 'Hyoid bone', 'bone', 1500),
     ('FMA7486', 'Manubrium of sternum', 'bone', 4000), ('FMA7487', 'Body of sternum', 'bone', 5000),
     ('FMA13322', 'Right clavicle', 'bone', 3000), ('FMA13323', 'Left clavicle', 'bone', 3000), ('FMA13395', 'Right scapula', 'bone', 6000), ('FMA13396', 'Left scapula', 'bone', 6000),
     ('BP28', 'Right costal cartilages 8 to 10', 'cart', 3000), ('BP24', 'Left costal cartilages 8 to 10', 'cart', 3000),
     ('FMA13295', 'Diaphragm', 'diaph', 26000), ('FMA9756', 'External intercostal muscles', 'icm', 36000), ('FMA9757', 'Internal intercostal muscles', 'icm', 30000),
     ('FMA13408', 'Right sternocleidomastoid', 'acc', 3000), ('FMA13409', 'Left sternocleidomastoid', 'acc', 3000),
     ('FMA13392', 'Right scalenus anterior', 'acc', 1500), ('FMA13393', 'Left scalenus anterior', 'acc', 1500), ('FMA13390', 'Right scalenus medius', 'acc', 1500),
     ('FMA13391', 'Left scalenus medius', 'acc', 1500), ('FMA13388', 'Right scalenus posterior', 'acc', 1200), ('FMA13389', 'Left scalenus posterior', 'acc', 1200),
     ('FMA13375', 'Right pectoralis minor', 'acc', 2000), ('FMA13376', 'Left pectoralis minor', 'acc', 2000),
     ('FMA13398', 'Right serratus anterior', 'acc', 5000), ('FMA13399', 'Left serratus anterior', 'acc', 5000),
     ('FMA13377', 'Right rectus abdominis', 'abd', 3000), ('FMA13378', 'Left rectus abdominis', 'abd', 3000),
     ('FMA13336', 'Right external oblique', 'abd', 4000), ('FMA13337', 'Left external oblique', 'abd', 4000)]
for (s, n), i in sorted(RIB.items(), key=lambda x: (x[0][1], x[0][0])): P.append((i, ('Right ' if s == 'R' else 'Left ') + RIBN[n - 1] + ' rib', 'rib', 2600))
for (s, n), i in sorted(CART.items(), key=lambda x: (x[0][1], x[0][0])): P.append((i, ('Right ' if s == 'R' else 'Left ') + RIBN[n - 1] + ' costal cartilage', 'cart', 900))
for k, i in enumerate(VERT): P.append((i, 'T%d vertebra' % (k + 1), 'vert', 2600))

items = []; LMK = {}
def simp(m, tgt):
    v = np.asarray(m.vertices, dtype=np.float32); f = np.asarray(m.faces, dtype=np.int32)
    if len(f) > tgt * 1.05: v, f = fs.simplify(v, f, target_reduction=1 - tgt / len(f))
    return tr(v), np.asarray(f)
# ---- lobes
lobeV = []
for k, (i, n, t) in enumerate(LOBES):
    m = load(i); cc = [c for c in m.split(only_watertight=False) if len(c.faces) > 300]; m = trimesh.util.concatenate(cc)
    v, f = simp(m, t); lobeV.append(v); items.append(dict(id=i, n=n, c='lobe', v=v, f=f, lobe=k))
allL = np.vstack(lobeV); lobeLab = np.concatenate([[k] * len(v) for k, v in enumerate(lobeV)]); tL = cKDTree(allL)
# ---- airway and vessels: carina, side and nearest lobe per vertex
tv = tr(load('FMA7394').vertices); LMK['trTop'] = tv[tv[:, 1].argmax()]
low = tv[tv[:, 1] < tv[:, 1].min() + 0.6]; carina = low.mean(0); LMK['carina'] = carina
for pid, name, cat, tgt in P:
    m = load(pid)
    if cat in ('heart',):
        cc = [c for c in m.split(only_watertight=False) if len(c.faces) >= 200]; m = trimesh.util.concatenate(cc)
    v, f = simp(m, tgt); it = dict(id=pid, n=name, c=cat, v=v, f=f)
    if cat in ('air', 'pa', 'pv', 'trach'):
        d, ix = tL.query(v); lob = lobeLab[ix]
        dc = np.linalg.norm(v - carina, axis=1)
        side = np.where(v[:, 0] < 0, 1, 2)
        # central (hilar) parts get lobe code 5 (right main) / 6 (left main) so a mainstem block can be shown
        hil = (dc < (2.6 if cat == 'air' else 3.4)) & (d > 0.25)
        lob = np.where(hil, np.where(side == 1, 5, 6), lob)
        if cat == 'trach': lob[:] = 7
        it['attr'] = np.stack([lob, np.clip(dc / 14 * 255, 0, 255)], 1).astype(np.uint8)
    if cat in ('diaph', 'icm', 'acc', 'abd'):
        it['attr'] = np.stack([np.where(v[:, 0] < 0, 1, 2), np.zeros(len(v))], 1).astype(np.uint8)
    items.append(it)
# lobe hilum landmarks: the bronchus points belonging to each lobe that are nearest the carina
air = [x for x in items if x['c'] == 'air'][0]
for k in range(5):
    pts = air['v'][air['attr'][:, 0] == k]; dc = np.linalg.norm(pts - carina, axis=1)
    LMK['hil%d' % k] = pts[dc < np.quantile(dc, 0.04)].mean(0); LMK['cen%d' % k] = lobeV[k].mean(0)
for s, ks in (('R', [0, 1, 2]), ('L', [3, 4])):
    vv = np.vstack([lobeV[k] for k in ks]); LMK['apex' + s] = vv[vv[:, 1].argmax()]; LMK['lo' + s] = vv.min(0); LMK['hi' + s] = vv.max(0)
    pts = air['v'][air['attr'][:, 0] == (5 if s == 'R' else 6)]; LMK['hilum' + s] = pts.mean(0)
# ---- pleural cavities: each side's lobes voxelised, closed (fills the fissures), dilated a little, re-surfaced
def cavity(vs, fsx):
    m = trimesh.util.concatenate([trimesh.Trimesh(v, f, process=False) for v, f in zip(vs, fsx)])
    pitch = 0.25; lo = m.bounds[0] - 1.0
    vox = m.voxelized(pitch).fill(); M = vox.matrix; off = vox.transform[:3, 3]
    M = np.pad(M, 6); off = off - 6 * pitch
    M = ndimage.binary_closing(M, iterations=3); M = ndimage.binary_dilation(M, iterations=1)
    M = ndimage.gaussian_filter(M.astype(float), 1.0)
    vv, ff, _, _ = measure.marching_cubes(M, 0.5); vv = vv * pitch + off
    cm = trimesh.Trimesh(vv, ff[:, ::-1]); trimesh.smoothing.filter_taubin(cm, iterations=10)
    v2, f2 = fs.simplify(np.asarray(cm.vertices, dtype=np.float32), np.asarray(cm.faces, dtype=np.int32), target_reduction=1 - 14000 / len(cm.faces))
    return np.asarray(v2), np.asarray(f2)
for s, ks in (('R', [0, 1, 2]), ('L', [3, 4])):
    v, f = cavity([items[k]['v'] for k in ks], [items[k]['f'] for k in ks])
    if trimesh.Trimesh(v, f).volume < 0: f = f[:, ::-1]
    items.append(dict(id='PL' + s, n=('Right' if s == 'R' else 'Left') + ' pleural space', c='pleura', v=v, f=f,
                      attr=np.stack([np.full(len(v), 1 if s == 'R' else 2), np.zeros(len(v))], 1).astype(np.uint8)))
# ---- procedure landmarks from the ribs: 2nd ICS midclavicular, 4th/5th ICS anterior-to-mid axillary line
def rv(s, n): return [x for x in items if x['id'] == RIB[(s, n)]][0]['v']
for s, sg in (('R', -1), ('L', 1)):
    cl = [x for x in items if x['n'] == ('Right' if s == 'R' else 'Left') + ' clavicle'][0]['v']; xm = cl[:, 0].mean()
    def at(n, sel):
        r = rv(s, n); return r[sel(r)]
    a = at(2, lambda r: np.abs(r[:, 0] - xm) < 0.5); b = at(3, lambda r: np.abs(r[:, 0] - xm) < 0.5)
    pa_ = a[a[:, 2].argmax()]; pb = b[b[:, 2].argmax()]; LMK['ics2' + s] = (pa_ + pb) / 2
    cav = [x for x in items if x['id'] == 'PL' + s][0]['v']; cc = cav.mean(0)
    def lat(n):
        r = rv(s, n); ang = np.arctan2(r[:, 2] - cc[2], (r[:, 0] - cc[0]) * sg); sel = np.abs(ang - 0.15) < 0.12
        q = r[sel]; return q[np.linalg.norm((q - cc)[:, [0, 2]], axis=1).argmax()]
    LMK['ics5' + s] = (lat(5) + lat(6)) / 2
    LMK['dome' + s] = [x for x in items if x['c'] == 'diaph'][0]['v'][[x for x in items if x['c'] == 'diaph'][0]['v'][:, 0] * sg > 2].max(0) * 0 + \
        (lambda d: d[d[:, 1].argmax()])([x for x in items if x['c'] == 'diaph'][0]['v'][[x for x in items if x['c'] == 'diaph'][0]['v'][:, 0] * sg > 2])
# ---- baked ambient occlusion
cloud = []
for it in items:
    if it['c'] in ('pleura',): continue
    m = trimesh.Trimesh(it['v'], it['f'], process=False); n = max(800, int(m.area * 25)); cloud.append(trimesh.sample.sample_surface(m, n)[0])
cloud = np.vstack(cloud); tc = cKDTree(cloud); print('cloud', len(cloud))
R = 1.0
bufs = []; meta = []
for it in items:
    v = it['v']; f = it['f']
    if it['c'] == 'pleura': ao = np.full(len(v), 255, np.uint8)
    else:
        m = trimesh.Trimesh(v, f, process=False); vn = m.vertex_normals; occ = np.zeros(len(v))
        for j, lst in enumerate(tc.query_ball_point(v + vn * 0.06, R)):
            if not lst: continue
            q = cloud[lst] - v[j]; d = np.linalg.norm(q, axis=1) + 1e-6; c = (q @ vn[j]) / d
            occ[j] = np.sum((c > 0.25) * (1 - d / R))
        k = np.quantile(occ, 0.97) + 1e-6; ao = np.round(255 * (1 - 0.8 * np.clip(occ / k, 0, 1) ** 0.8)).astype(np.uint8)
    if 'lobe' in it: attr = np.stack([np.full(len(v), it['lobe']), ao], 1).astype(np.uint8)
    elif 'attr' in it: attr = np.concatenate([it['attr'], ao[:, None]], 1).astype(np.uint8)
    else: attr = ao[:, None]
    lo = v.min(0); hi = v.max(0); s = (hi - lo) / 65535
    q = np.round((v - lo) / np.where(s > 0, s, 1)).astype(np.uint16); wide = len(v) > 65535
    b = q.tobytes(); b += b'\0' * ((-len(b)) % 4); bufs.append(b)
    idx = np.asarray(f).astype(np.uint32 if wide else np.uint16).tobytes(); idx += b'\0' * ((-len(idx)) % 4); bufs.append(idx)
    a = attr.tobytes(); a += b'\0' * ((-len(a)) % 4); bufs.append(a)
    meta.append(dict(id=it['id'], n=it['n'], c=it['c'], v=len(v), t=len(f), w=int(wide), a=int(attr.shape[1]),
                     lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi]))
    print(it['id'], it['n'], it['c'], len(f))
os.makedirs(OUT, exist_ok=True)
open(OUT + '/lungs.bin', 'wb').write(b''.join(bufs))
json.dump(meta, open(OUT + '/meta.json', 'w'))
json.dump({k: [round(float(x), 3) for x in v] for k, v in LMK.items()}, open(OUT + '/lmk.json', 'w'))
print('bytes', sum(len(b) for b in bufs), 'tris', sum(m['t'] for m in meta))
