# Packs the reproductive simulator's meshes into ../repro.bin + ../meta.json.
# Sources: the musculoskeletal simulator's BodyParts3D body (skin, skeleton, pelvic floor and abdominal wall muscles),
# BodyParts3D STLs (male genital organs, urinary tract, bowel, liver, central pelvic vessels; $BP3D clone) and the
# procedural organs in shapes.py (female tract, vulva, breasts, scrotum, cord, fetus).
# Each part: id, n (name), c (material class), g (layer), sex (F, M or B = both).
import json, os, sys, numpy as np, trimesh, fast_simplification as fs
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import body, cline, shapes
BP3D = os.environ.get('BP3D', '/tmp/claude-0/-home-user/f2e6f448-d85c-51cd-94f1-9b3302960bea/scratchpad/bp3d') + '/assets/BodyParts3D_data/stl/'
def simp(v, f, tgt):
    v = np.asarray(v, np.float32); f = np.asarray(f, np.int32)
    if len(f) > tgt * 1.05: v, f = fs.simplify(v, f, target_reduction=1 - tgt / len(f))
    return np.asarray(v, float), np.asarray(f)
CACHE = {}
def stl(i, tgt=None):
    if i not in CACHE:
        m = trimesh.load(BP3D + i + '.stl', process=True); CACHE[i] = (cline.tr(m.vertices), np.asarray(m.faces))
    v, f = CACHE[i]
    return simp(v, f, tgt) if tgt else (v, f)

items = []
P = body.load()
skin = [p for p in P if p.c == 'skin'][0]
items.append(dict(id='skin', n='Skin', c='skin', g='skin', sex='B', v=skin.v, f=skin.f))
KEEP_M = {'FMA45854', 'FMA45855', 'FMA45856', 'FMA45857', 'FMA45858', 'FMA45859', 'FMA46443', 'FMA46444', 'FMA21930', 'FMA22324', 'FMA22325', 'FMA22340', 'FMA22341'}
WALL = {'FMA13336', 'FMA13337', 'FMA13377', 'FMA13378', 'FMA13892', 'FMA13893', 'FMA22344', 'FMA22345', 'FMA22346', 'FMA22347', 'FMA22342', 'FMA22343', 'FMA22322', 'FMA22323'}
CHEST = {'FMA34690', 'FMA34691', 'FMA45874', 'FMA45875', 'FMA79979', 'FMA79980', 'FMA13375', 'FMA13376'}
for p in P:
    if p.c in ('bone', 'cartilage'):
        y0, y1 = p.v[:, 1].min(), p.v[:, 1].max()
        if y1 < 40 or y0 > 140: continue                      # lower legs and head: not needed
        pel = y1 > 70 and y0 < 100
        v, f = simp(p.v, p.f, max(60, int(len(p.f) * (0.6 if pel else 0.18))))
        items.append(dict(id=p.id, n=p.name, c='bone' if p.c == 'bone' else 'cart', g='skel', sex='B', v=v, f=f))
    elif p.id in KEEP_M:
        items.append(dict(id=p.id, n=p.name, c='muscle', g='floor', sex='B', v=p.v, f=p.f))
    elif p.id in WALL:
        items.append(dict(id=p.id, n=p.name, c='muscle', g='wall', sex='B', v=p.v, f=p.f))
    elif p.id in CHEST:
        items.append(dict(id=p.id, n=p.name, c='muscle', g='chest', sex='B', v=p.v, f=p.f))

def add(i, n, c, g, sex, tgt, **kw):
    v, f = stl(i, tgt); items.append(dict(id=i, n=n, c=c, g=g, sex=sex, v=v, f=f, **kw)); return v, f
# male genital organs (BodyParts3D)
for i, n, c, t in [('FMA19387', 'Right seminal vesicle', 'sv', 1500), ('FMA19388', 'Left seminal vesicle', 'sv', 1500),
                   ('FMA9600', 'Prostate', 'prostate', 3000), ('FMA18247', 'Glans penis', 'glans', 3000), ('FMA19618', 'Corpora cavernosa', 'erectile', 4000),
                   ('FMA19617nsn', 'Corpus spongiosum', 'spong', 2500), ('FMA19667', 'Urethra (male)', 'urethra', 1500),
                   ('FMA19235', 'Right ductus (vas) deferens', 'vas', 1500), ('FMA19236', 'Left ductus (vas) deferens', 'vas', 1500)]:
    v, f = add(i, n, c, 'repro', 'M', t)
    if i == 'FMA9600':   # prostate zones per vertex: 0 peripheral (posterior and apex), 1 transition (around the upper urethra), 2 central (around the ejaculatory ducts at the base)
        c0 = v.mean(0); z = np.zeros(len(v), np.uint8)
        rel = v - c0
        z[(rel[:, 2] > -0.2) & (np.abs(rel[:, 0]) < 1.1) & (rel[:, 1] > -0.6)] = 1
        z[(rel[:, 2] < -0.3) & (rel[:, 1] > 0.5) & (np.abs(rel[:, 0]) < 1.0)] = 2
        items[-1]['a'] = z[:, None]
# urinary tract, bowel, liver, vessels
BV, BF = stl('FMA15900', 2500)
items.append(dict(id='FMA15900', n='Urinary bladder', c='bladder', g='urinary', sex='M', v=BV, f=BF))
fb = BV.copy(); a = np.array([0, 78.0, 13.9]); fb = a + (fb - a) * [0.95, 0.8, 0.78]; fb[:, 2] += 0.35
items.append(dict(id='bladder_f', n='Urinary bladder', c='bladder', g='urinary', sex='F', v=fb, f=BF))
RV, RF = stl('FMA14544', 3000)
items.append(dict(id='FMA14544', n='Rectum', c='bowel', g='bowel', sex='M', v=RV, f=RF))
fr = RV.copy(); fr[:, 2] = 2.5 + (fr[:, 2] - 2.5) * 0.85 - 0.35
items.append(dict(id='rectum_f', n='Rectum', c='bowel', g='bowel', sex='F', v=fr, f=RF))
for i, n, c, g, t in [('FMA15571', 'Right ureter', 'ureter', 'urinary', 1200), ('FMA15572', 'Left ureter', 'ureter', 'urinary', 1200),
                      ('FMA7204', 'Right kidney', 'kidney', 'urinary', 4000), ('FMA7205', 'Left kidney', 'kidney', 'urinary', 4000),
                      ('FMA15629', 'Right adrenal gland', 'adrenal', 'urinary', 1200), ('FMA15630', 'Left adrenal gland', 'adrenal', 'urinary', 1200),
                      ('FMA14543nsn', 'Colon', 'bowel', 'bowel', 9000), ('FMA7208', 'Ileum', 'bowel', 'bowel', 7000), ('FMA7207', 'Jejunum', 'bowel', 'bowel', 7000),
                      ('FMA14542', 'Appendix', 'bowel', 'bowel', 400), ('FMA7197', 'Liver', 'liver', 'bowel', 6000), ('FMA7196', 'Spleen', 'spleen', 'bowel', 2000),
                      ('FMA3784', 'Descending aorta', 'art', 'vessels', 4000), ('FMA10951', 'Inferior vena cava', 'vein', 'vessels', 3000),
                      ('FMA14765', 'Right common iliac artery', 'art', 'vessels', 800), ('FMA14766', 'Left common iliac artery', 'art', 'vessels', 800),
                      ('FMA18806', 'Right external iliac artery', 'art', 'vessels', 900), ('FMA18807', 'Left external iliac artery', 'art', 'vessels', 900),
                      ('FMA18809', 'Right internal iliac artery', 'art', 'vessels', 500), ('FMA18810', 'Left internal iliac artery', 'art', 'vessels', 500),
                      ('FMA21387', 'Right common iliac vein', 'vein', 'vessels', 800), ('FMA21388', 'Left common iliac vein', 'vein', 'vessels', 800),
                      ('FMA18885', 'Right external iliac vein', 'vein', 'vessels', 900), ('FMA18886', 'Left external iliac vein', 'vein', 'vessels', 900),
                      ('FMA18887', 'Right internal iliac vein', 'vein', 'vessels', 500), ('FMA18888', 'Left internal iliac vein', 'vein', 'vessels', 500),
                      ('FMA21964', 'Right inguinal ligament', 'lig', 'floor', 800), ('FMA21965', 'Left inguinal ligament', 'lig', 'floor', 800)]:
    add(i, n, c, g, 'B', t)
# the aorta mesh runs up into the chest: keep it below the diaphragm
for it in items:
    if it['id'] == 'FMA3784':
        v, f = it['v'], it['f']; keep = v[f].max(1)[:, 1] < 118; it['f'] = f[keep]

for it in shapes.female(): it['g'] = 'floor' if it['id'] in ('ias', 'eus_f') else 'ext' if it['c'] in ('vulva', 'vulva2', 'erectile', 'gland', 'fat') or it['id'] in ('perineal_m_f',) else 'repro'; items.append(it)
for it in items:
    if it['id'] in ('perineal_m_f', 'perineal_body'): it['g'] = 'floor'
for it in shapes.breasts(skin.v): it['g'] = 'breast'; items.append(it)
for it in shapes.male(lambda i: stl(i)): it['g'] = 'ext' if it['c'] in ('scrotum',) else 'floor' if it['c'] == 'muscle' else 'repro'; items.append(it)
for it in shapes.fetus(): it['g'] = 'preg'; items.append(it)
# ---- fascial layers built as offset shells of real organ surfaces ----
def shell(ids, off, tgt):
    vs, fs_ = [], []; n0 = 0
    for it in items:
        if it['id'] in ids:
            m = trimesh.Trimesh(np.asarray(it['v'], float), np.asarray(it['f']), process=True)
            v2 = m.vertices + m.vertex_normals * off
            vs.append(v2); fs_.append(m.faces + n0); n0 += len(v2)
    v, f = np.vstack(vs), np.vstack(fs_)
    return simp(v, f, tgt)
v, f = shell(['FMA19618', 'FMA19617nsn'], 0.14, 6000)
items.append(dict(id='buck', n="Buck fascia (deep penile fascia) over the tunica albuginea", c='fascia', g='fascia', sex='M', v=v, f=f))
v, f = shell(['FMA19618'], 0.06, 4000)
items.append(dict(id='tunalb', n='Tunica albuginea of the corpora cavernosa', c='tunalb', g='fascia', sex='M', v=v, f=f))
for it in shapes.fascia(): items.append(it)


meta = []; buf = bytearray()
for it in items:
    v = np.asarray(it['v'], float); f = np.asarray(it['f'])
    # drop unused vertices
    used = np.unique(f); remap = np.full(len(v), -1); remap[used] = np.arange(len(used)); v = v[used]; f = remap[f]
    if 'a' in it: it['a'] = np.asarray(it['a'])[used]
    if len(v) > 65535: raise Exception('too many verts ' + it['n'])
    lo, hi = v.min(0), v.max(0); sc = np.where(hi - lo > 0, hi - lo, 1)
    q = np.round((v - lo) / sc * 65535).astype(np.uint16)
    buf += q.tobytes(); buf += f.astype(np.uint16).tobytes()
    e = dict(id=it['id'], n=it['n'], c=it['c'], g=it['g'], sex=it['sex'], v=len(v), t=len(f), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi])
    for k in ('side', 'path', 'preg'):
        if k in it: e[k] = it[k]
    if 'a' in it:
        a = np.ascontiguousarray(it['a'], np.uint8); e['a'] = a.shape[1]; buf += a.tobytes()
        if len(buf) % 2: buf += b'\0'
    meta.append(e)
open(os.path.join(H, '..', 'repro.bin'), 'wb').write(buf)
json.dump(dict(parts=meta), open(os.path.join(H, '..', 'meta.json'), 'w'), separators=(',', ':'))
print(len(meta), 'parts', round(len(buf) / 1e6, 2), 'MB', sum(m['t'] for m in meta), 'tris')
