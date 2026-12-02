# Packs the body for the nervous system simulator into ../ns.bin + ../meta.json.
# Body: the MSK simulator's BodyParts3D parts (skin, bones, muscles, discs). Brain: BodyParts3D STLs (needs the clone at $BP3D).
# Skin carries two bytes per vertex: dermatome index and cutaneous nerve index (skin.py).
import json, os, numpy as np, trimesh, fast_simplification as fs, body, spine, skin
BP3D = os.environ.get('BP3D', '/tmp/claude-0/-home-user/7ed1772d-6271-5b77-95a8-bf507f07482a/scratchpad/bp3d') + '/assets/BodyParts3D_data/stl/'
P = body.load(); SP = spine.build(P); D, C, DS = skin.label(P, SP)
BRAIN = [('FMA61822', 'Cerebral white matter', 'wm', 22000), ('FMA67944', 'Cerebellum', 'cbl', 26000), ('FMA67943', 'Pons', 'bs', 5000), ('FMA62004', 'Medulla oblongata', 'bs', 4000),
         ('FMA61993nsn', 'Midbrain', 'bs', 4000), ('FMA62394', 'Cerebral peduncle', 'bs', 2500), ('FMA258714', 'Right thalamus', 'deep', 1500), ('FMA258716', 'Left thalamus', 'deep', 1500),
         ('FMA50875', 'Right optic nerve', 'cn2', 800), ('FMA50878', 'Left optic nerve', 'cn2', 800), ('FMA62045', 'Optic chiasm', 'cn2', 600), ('FMA62382', 'Right optic tract', 'cn2', 800), ('FMA67936', 'Left optic tract', 'cn2', 800),
         ('FMA72826', 'Right caudate nucleus', 'deep', 1500), ('FMA72827', 'Left caudate nucleus', 'deep', 1500), ('FMA72828', 'Right putamen', 'deep', 1500), ('FMA72829', 'Left putamen', 'deep', 1500),
         ('FMA78449', 'Right lateral ventricle', 'vent', 2500), ('FMA78450', 'Left lateral ventricle', 'vent', 2500), ('FMA86464', 'Corpus callosum', 'wm', 3000), ('FMA62008nsn', 'Hypothalamus', 'deep', 800)]
GYR = {'FMA72653': 'superior frontal gyrus', 'FMA72654': 'superior frontal gyrus', 'FMA72655': 'middle frontal gyrus', 'FMA72656': 'middle frontal gyrus', 'FMA72661': 'precentral gyrus (motor cortex)', 'FMA72662': 'precentral gyrus (motor cortex)',
       'FMA72665': 'postcentral gyrus (sensory cortex)', 'FMA72666': 'postcentral gyrus (sensory cortex)', 'FMA72667': 'supramarginal gyrus', 'FMA72668': 'supramarginal gyrus', 'FMA72669': 'angular gyrus', 'FMA72670': 'angular gyrus',
       'FMA72685': 'middle temporal gyrus', 'FMA72686': 'middle temporal gyrus', 'FMA72687': 'inferior temporal gyrus', 'FMA72688': 'inferior temporal gyrus', 'FMA72689': 'fusiform gyrus', 'FMA72690': 'fusiform gyrus',
       'FMA72705': 'parahippocampal gyrus', 'FMA72706': 'parahippocampal gyrus', 'FMA72717': 'cingulate gyrus', 'FMA72718': 'cingulate gyrus', 'FMA72800': 'superior temporal gyrus', 'FMA72801': 'superior temporal gyrus',
       'FMA72804': 'superior temporal gyrus', 'FMA72805': 'superior temporal gyrus', 'FMA72977': 'insula', 'FMA72978': 'insula', 'BP49': 'superior parietal lobule and precuneus', 'BP50': 'superior parietal lobule and precuneus', 'BP51': 'orbital and straight gyri'}
RIGHTS = {'FMA72653', 'FMA72655', 'FMA72661', 'FMA72665', 'FMA72667', 'FMA72669', 'FMA72685', 'FMA72687', 'FMA72689', 'FMA72705', 'FMA72717', 'FMA72800', 'FMA72804', 'FMA72977', 'BP50'}
for k, n in GYR.items():
    BRAIN.append((k, ('' if k == 'BP51' else ('Right ' if k in RIGHTS else 'Left ')) + n, 'gyr', 3500))
def tr(v): v = np.asarray(v, float); return np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1) * 0.1
items = []
for p in P:
    if p.c == 'organ' and 'eye' not in p.name.lower(): continue
    it = dict(id=p.id, n=p.name, c=p.c, v=p.v, f=p.f)
    if p.c == 'skin': it['a'] = np.stack([D, C, DS], 1).astype(np.uint8)
    items.append(it)
for i, n, c, tgt in BRAIN:
    m = trimesh.load(BP3D + i + '.stl', process=True); v = np.asarray(m.vertices, np.float32); f = np.asarray(m.faces, np.int32)
    if len(f) > tgt * 1.05: v, f = fs.simplify(v, f, target_reduction=1 - tgt / len(f))
    v = tr(v)
    if len(v) > 65000: raise Exception('too many verts ' + n)
    items.append(dict(id=i, n=n, c=c, v=v, f=np.asarray(f)))
meta = []; buf = bytearray()
for it in items:
    v = it['v']; lo, hi = v.min(0), v.max(0); sc = np.where(hi - lo > 0, hi - lo, 1)
    q = np.round((v - lo) / sc * 65535).astype(np.uint16)
    buf += q.tobytes(); buf += np.asarray(it['f'], np.uint16).tobytes()
    e = dict(id=it['id'], n=it['n'], c=it['c'], v=len(v), t=len(it['f']), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi])
    if 'a' in it:
        a = it['a']; e['a'] = a.shape[1]; buf += a.tobytes()
        if len(buf) % 2: buf += b'\0'
    meta.append(e)
open('../ns.bin', 'wb').write(buf); json.dump(dict(parts=meta, derm=skin.DERM, cut=skin.CUT), open('../meta.json', 'w'), separators=(',', ':'))
print(len(meta), 'parts', len(buf) / 1e6, 'MB')
