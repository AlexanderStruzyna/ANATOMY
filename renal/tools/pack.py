# Packs the kidney and urinary simulator's meshes into ../renal.bin + ../meta.json.
# Body: the musculoskeletal simulator's BodyParts3D skin, skeleton and the posterior abdominal wall muscles.
# Urinary organs, adrenals, context organs and the central vessels: BodyParts3D STLs ($BP3D clone).
# Smaller vessels (gonadal, adrenal, inferior phrenic, lumbar, vesical): tubes from the vascular simulator's centre lines.
# Close-ups (kidney.py, bladder.py): procedural, in their own local frames (meta 'kz').
# Per-vertex label bytes: kidney close-up medulla meshes carry the index of their pyramid (striation shader).
import json, os, sys, numpy as np, trimesh, fast_simplification as fs
from scipy import ndimage as ndi
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); sys.path.insert(0, os.path.join(H, '..', '..', 'vascular', 'tools'))
import body, cline, kidney, bladder
from vox import grid, mesh, tube_mesh, smooth_line
BP3D = os.environ.get('BP3D', '/tmp/claude-0/-home-user/101390bf-a7db-5947-bfc5-0b5657429cfa/scratchpad/bp3d') + '/assets/BodyParts3D_data/stl/'
def simp(v, f, tgt):
    v = np.asarray(v, np.float32); f = np.asarray(f, np.int32)
    if len(f) > tgt * 1.05: v, f = fs.simplify(v, f, target_reduction=1 - tgt / len(f))
    return np.asarray(v, float), np.asarray(f)
def stl(i, tgt):
    m = trimesh.load(BP3D + i + '.stl', process=True); v, f = simp(m.vertices, m.faces, tgt); return cline.tr(v), f
items = []
P = body.load()
skin = [p for p in P if p.c == 'skin'][0]
items.append(dict(id='skin', n='Skin', c='skin', v=skin.v, f=skin.f))
MUS = {'diaphragm', 'psoas major', 'quadratus lumborum', 'iliacus', 'transversus abdominis', 'obturator internus', 'rectus abdominis', 'internal oblique', 'external oblique', 'latissimus dorsi', 'multifidus'}
for p in P:
    if p.c in ('bone', 'cartilage'):
        v, f = simp(p.v, p.f, max(60, int(len(p.f) * (0.22 if p.c == 'bone' else 0.4))))
        items.append(dict(id=p.id, n=p.name, c='bone' if p.c == 'bone' else 'cart', v=v, f=f))
    elif p.c == 'muscle' and p.base in MUS:
        v, f = simp(p.v, p.f, max(200, int(len(p.f) * 0.35)))
        items.append(dict(id=p.id, n=p.name, c='muscle', v=v, f=f, k='mus_' + p.base.replace(' ', '_')))
URO = [('FMA7204', 'Right kidney', 'kidR', 12000), ('FMA7205', 'Left kidney', 'kidL', 12000), ('FMA15571', 'Right ureter', 'ureR', 2200), ('FMA15572', 'Left ureter', 'ureL', 2200),
       ('FMA15900', 'Urinary bladder', 'bladder', 4000), ('FMA19667', 'Urethra', 'urethra', 1200), ('FMA9600', 'Prostate', 'prostate', 1754),
       ('FMA19387', 'Right seminal vesicle', 'svR', 800), ('FMA19388', 'Left seminal vesicle', 'svL', 800), ('FMA15629', 'Right adrenal gland', 'adrR', 3000),
       ('FMA15630', 'Left adrenal gland', 'adrL', 3000), ('FMA7211', 'Right testis', 'tesR', 300), ('FMA7212', 'Left testis', 'tesL', 300)]
uro = {}
for i, n, k, tgt in URO:
    v, f = stl(i, tgt); items.append(dict(id=i, n=n, c='uro', v=v, f=f, k=k)); uro[k] = (v, f)
# perirenal fat and renal (Gerota's) fascia: offset shells around each kidney and its adrenal
for side, kk, ka in (('Right', 'kidR', 'adrR'), ('Left', 'kidL', 'adrL')):
    kv, kf = uro[kk]; av, af = uro[ka]; lo = np.minimum(kv.min(0), av.min(0)) - 2.2; hi = np.maximum(kv.max(0), av.max(0)) + 2.2
    h = 0.12; xs, X, Y, Z = grid(lo, hi, h)
    from scipy.spatial import cKDTree
    ins = np.zeros(X.shape, bool)
    for v, f in ((kv, kf), (av, af)):
        pts = trimesh.Trimesh(v, f, process=True).sample(60000)
        dd, _ = cKDTree(pts).query(np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)); shell = dd.reshape(X.shape) < h * 0.9
        ins |= ndi.binary_fill_holes(shell)
    d = ndi.distance_transform_edt(~ins) * h
    v, f = mesh(d < 0.75, xs, h, 1.6, None, 3000); items.append(dict(id='fat' + kk, n=side + ' perirenal fat', c='pfat', v=v, f=f, k='fat' + kk))
    v, f = mesh(d < 1.15, xs, h, 1.8, None, 3000); items.append(dict(id='ger' + kk, n=side + ' renal (Gerota\'s) fascia', c='gerota', v=v, f=f, k='ger' + kk))
ORG = [('FMA7197', 'Liver', 9000), ('FMA7196', 'Spleen', 3000), ('FMA7198nsn', 'Pancreas', 3000), ('FMA7206', 'Duodenum', 3500), ('FMA14543nsn', 'Colon', 10000),
       ('FMA7148', 'Stomach', 4000), ('FMA7202', 'Gallbladder', 1200), ('FMA14544', 'Rectum', 2500)]
for i, n, tgt in ORG:
    v, f = stl(i, tgt); items.append(dict(id=i, n=n, c='organ', v=v, f=f, k='org_' + n.lower()))
VES = [('FMA3784', 'Aorta', 'aorta', 'art', 7000), ('FMA50737', 'Celiac trunk', 'celiac', 'art', 1200), ('FMA14749', 'Superior mesenteric artery', 'sma', 'art', 2000),
       ('FMA14750', 'Inferior mesenteric artery', 'ima', 'art', 1500), ('FMA14752', 'Right renal artery', 'raR', 'art', 1800), ('FMA14753', 'Left renal artery', 'raL', 'art', 1800),
       ('FMA14765', 'Right common iliac artery', 'ciaR', 'art', 1500), ('FMA14766', 'Left common iliac artery', 'ciaL', 'art', 1500),
       ('FMA18806', 'Right external iliac artery', 'eiaR', 'art', 1200), ('FMA18807', 'Left external iliac artery', 'eiaL', 'art', 1200),
       ('FMA18809', 'Right internal iliac artery', 'iiaR', 'art', 1500), ('FMA18810', 'Left internal iliac artery', 'iiaL', 'art', 1500),
       ('FMA10951', 'Inferior vena cava', 'ivc', 'vein', 5000), ('FMA14335', 'Right renal vein', 'rvR', 'vein', 1500), ('FMA14336', 'Left renal vein', 'rvL', 'vein', 1800),
       ('FMA21387', 'Right common iliac vein', 'civR', 'vein', 1500), ('FMA21388', 'Left common iliac vein', 'civL', 'vein', 1500),
       ('FMA18885', 'Right external iliac vein', 'eivR', 'vein', 1200), ('FMA18886', 'Left external iliac vein', 'eivL', 'vein', 1200),
       ('FMA18887', 'Right internal iliac vein', 'iivR', 'vein', 1200), ('FMA18888', 'Left internal iliac vein', 'iivL', 'vein', 1200),
       ('FMA14332', 'Superior mesenteric vein', 'smv', 'vein', 1500), ('FMA14331', 'Splenic vein', 'splv', 'vein', 1500)]
for i, n, k, c, tgt in VES:
    v, f = stl(i, tgt); items.append(dict(id=i, n=n, c=c, v=v, f=f, k=k))
VJ = {v['k']: v for v in json.load(open(os.path.join(H, '..', '..', 'vascular', 'vessels.json')))['v']}
TUB = ['iphr_R', 'iphr_L', 'msra_R', 'msra_L', 'adrv_R', 'adrv_L', 'gona_R', 'gona_L', 'gonv_R', 'gonv_L', 'luma1_R', 'luma2_R', 'luma3_R', 'luma4_R', 'luma1_L', 'luma2_L', 'luma3_L', 'luma4_L',
       'lumv2_R', 'lumv3_R', 'lumv2_L', 'lumv3_L', 'msa', 'svesa_R', 'svesa_L', 'ut_R', 'ut_L', 'cfa_R', 'cfa_L', 'cfv_R', 'cfv_L', 'portal']
NAMES = {'ut_R': 'Right inferior vesical artery', 'ut_L': 'Left inferior vesical artery', 'gona_R': 'Right testicular (gonadal) artery', 'gona_L': 'Left testicular (gonadal) artery',
         'gonv_R': 'Right testicular (gonadal) vein, drains to the IVC', 'gonv_L': 'Left testicular (gonadal) vein, drains to the left renal vein'}
for k in TUB:
    d = VJ[k]; p = smooth_line(d['pts'], max(8, len(d['pts']) * 6)); r = np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, len(d['r'])), d['r'])
    v, f = tube_mesh(p, np.maximum(r, 0.06), seg=8)
    items.append(dict(id='t_' + k, n=NAMES.get(k, d['n']), c='art' if d['kind'] == 'a' else 'vein' if d['kind'] == 'v' else 'pvein', v=v, f=f, k=k))
# inferior suprarenal arteries (from each renal artery) drawn short
for s, k in ((-1, 'raR'), (1, 'raL')):
    v0 = [x for x in items if x.get('k') == k][0]['v']; a = v0[np.argmax(np.abs(v0[:, 0]))]
    ad = [x for x in items if x.get('k') == ('adrR' if s < 0 else 'adrL')][0]['v']; b = ad.mean(0) + [0, -0.6, 0]
    p = smooth_line([a, (a + b) / 2 + [0, 0.4, 0.2], b], 16); v, f = tube_mesh(p, np.full(len(p), 0.07), seg=8)
    items.append(dict(id='t_isra' + k, n=('Right' if s < 0 else 'Left') + ' inferior suprarenal artery', c='art', v=v, f=f, k='isra_' + ('R' if s < 0 else 'L')))
# close-ups
kmeta = {}
for var in ('normal', 'hydro'):
    it, m = kidney.build(var); items += it; kmeta[var] = m
bit, bmeta = bladder.build(); items += bit
meta = []; buf = bytearray()
for it in items:
    v = np.asarray(it['v'], float); f = np.asarray(it['f'])
    if len(v) > 65535: raise Exception('too many verts ' + it['n'])
    lo, hi = v.min(0), v.max(0); sc = np.where(hi - lo > 0, hi - lo, 1)
    q = np.round((v - lo) / sc * 65535).astype(np.uint16)
    buf += q.tobytes(); buf += f.astype(np.uint16).tobytes()
    e = dict(id=it['id'], n=it['n'], c=it['c'], v=len(v), t=len(f), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi])
    for k in ('k', 'kz', 'grp'):
        if k in it: e[k] = it[k]
    if 'a' in it:
        a = np.ascontiguousarray(it['a'], np.uint8); e['a'] = a.shape[1]; buf += a.tobytes()
        if len(buf) % 2: buf += b'\0'
    meta.append(e)
open(os.path.join(H, '..', 'renal.bin'), 'wb').write(buf)
json.dump(dict(parts=meta, kid=kmeta['normal'], kidh=kmeta['hydro'], bl=bmeta), open(os.path.join(H, '..', 'meta.json'), 'w'), separators=(',', ':'))
print(len(meta), 'parts', round(len(buf) / 1e6, 2), 'MB', sum(m['t'] for m in meta), 'tris')
