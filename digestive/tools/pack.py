# Packs the digestive simulator's meshes into ../gi.bin + ../meta.json.
# Body (skin, bones, abdominal wall, pelvic floor, chewing muscles): the musculoskeletal simulator's packed BodyParts3D body.
# GI organs, liver, pancreas, spleen, vessels, kidneys, heart, lungs: BodyParts3D STLs ($BP3D clone, CC BY-SA 2.1 JP).
# Per-vertex label bytes on gut organs: [region index into meta.regions, gut position u (0 mouth .. 255 anus)].
# Landmarks (meta.lm) are measured on the meshes so the drawn ducts and vessels in core.js join the real organs.
import json, os, sys, numpy as np, trimesh, fast_simplification as fs
import scipy.sparse as sp, scipy.sparse.csgraph as cg
from scipy.spatial import cKDTree
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import body
BP3D = os.environ.get('BP3D', '/tmp/claude-0/-home-user/5abdf416-b8aa-530a-9c28-997c00c3dca4/scratchpad/bp3d') + '/assets/BodyParts3D_data/stl/'
def tr(v): v = np.asarray(v, float); return np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1) * 0.1
def simp(v, f, tgt):
    v = np.asarray(v, np.float32); f = np.asarray(f, np.int32)
    if len(f) > tgt * 1.05: v, f = fs.simplify(v, f, target_reduction=1 - tgt / len(f))
    return np.asarray(v, float), np.asarray(f)
def stl(i, tgt, keep=None):
    m = trimesh.load(BP3D + i + '.stl', process=True)
    if keep:
        cc = sorted(m.split(only_watertight=False), key=lambda x: -len(x.faces))[:keep]; m = trimesh.util.concatenate(cc)
    v, f = simp(m.vertices, m.faces, tgt); return tr(v), f
def geod(v, f, src):
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); w = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1) + 1e-6; n = len(v)
    G = sp.coo_matrix((np.r_[w, w], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    d = cg.dijkstra(G, indices=src, min_only=True)
    if np.isinf(d).any(): d[np.isinf(d)] = d[~np.isinf(d)].max()
    return d
def nearest(v, p): return int(np.argmin(((v - np.asarray(p)) ** 2).sum(1)))
R = []   # region names
PATH = {}
def bins(v, t, n):
    out = []
    for k in range(n):
        m = (t >= k / n) & (t < (k + 1) / n + (1e-9 if k == n - 1 else 0))
        if m.sum() > 3: out.append(v[m].mean(0))
    return out
def rid(n):
    if n not in R: R.append(n)
    return R.index(n)
items = []
def add(id, n, c, v, f, a=None, **kw):
    it = dict(id=id, n=n, c=c, v=v, f=f, **kw)
    if a is not None: it['a'] = a
    items.append(it); return it

# ---------- body from the MSK simulator ----------
P = body.load()
WALL = ('rectus abdominis', 'external oblique', 'internal oblique', 'transversus abdominis', 'pyramidalis', 'quadratus lumborum', 'psoas major', 'iliacus')
FLOOR = ('puborectalis', 'pubococcygeus', 'iliococcygeus', 'coccygeus', 'external anal sphincter')
MOUTH = ('masseter', 'temporalis', 'pterygoid', 'buccinator', 'orbicularis oris', 'mylohyoid', 'geniohyoid', 'digastric', 'stylohyoid')
for p in P:
    b = p.base
    if p.c == 'skin': add('skin', 'Skin', 'skin', *simp(p.v, p.f, 60000))
    elif p.c == 'bone': add(p.id, p.name, 'bone', *simp(p.v, p.f, max(60, int(len(p.f) * 0.2))))
    elif p.c == 'cartilage' and ('costal' in b or 'thyroid' in b): add(p.id, p.name, 'cart', *simp(p.v, p.f, max(60, int(len(p.f) * 0.4))))
    elif p.c == 'connective' and ('linea alba' in b or 'inguinal' in b): add(p.id, p.name, 'wall', p.v, p.f)
    elif p.c == 'muscle':
        if any(k in b for k in WALL): add(p.id, p.name, 'wall', *simp(p.v, p.f, max(60, int(len(p.f) * 0.5))))
        elif any(k in b for k in FLOOR): add(p.id, p.name, 'floor', p.v, p.f)
        elif any(k in b for k in MOUTH): add(p.id, p.name, 'mouthm', p.v, p.f)
        elif b == 'diaphragm': add(p.id, 'Diaphragm', 'diaph', p.v, p.f)
    elif p.c == 'organ' and 'eye' in b: add(p.id, p.name, 'eye', p.v, p.f)
mand = [p for p in P if p.name == 'Mandible'][0].v; hyoid = [p for p in P if p.name == 'Hyoid bone'][0].v
lm = {}
lm['mand_lo'] = mand.min(0).round(2).tolist(); lm['mand_hi'] = mand.max(0).round(2).tolist(); lm['hyoid'] = hyoid.mean(0).round(2).tolist()
mx = [p for p in P if p.name in ('Right maxilla', 'Left maxilla')]; mxv = np.vstack([p.v for p in mx]); lm['max_lo'] = mxv.min(0).round(2).tolist(); lm['max_hi'] = mxv.max(0).round(2).tolist()
st = [p for p in P if p.name == 'Xiphoid process'][0].v; lm['xiph'] = st.mean(0).round(2).tolist()
um = [p for p in P if p.c == 'skin'][0].v

# ---------- gut ----------
G = {}
for k, i, tgt, keep in [('eso', 'FMA7131', 2600, None), ('sto', 'FMA7148', 9000, None), ('duo', 'FMA7206', 7000, None), ('jej', 'FMA7207', 16000, None), ('ile', 'FMA7208', 16000, None),
                        ('col', 'FMA14543nsn', 22000, None), ('rec', 'FMA14544', 5000, None), ('app', 'FMA14542', 690, None)]:
    G[k] = stl(i, tgt, keep)
def junction(a, b):
    t = cKDTree(G[b][0]); d, j = t.query(G[a][0]); k = int(np.argmin(d)); return G[a][0][k]
GEJ = junction('eso', 'sto'); PYL = junction('sto', 'duo'); REC = junction('col', 'rec'); APPB = junction('app', 'col')
# esophagus: cervical (above the sternal notch), thoracic, abdominal (below the hiatus)
manub = [p for p in P if p.name == 'Manubrium'] or [p for p in P if 'manubrium' in p.base]
notch = manub[0].v[:, 1].max() if manub else 136.0
v, f = G['eso']; HIAT = GEJ[1] + 1.6
reg = np.where(v[:, 1] > notch, rid('Cervical esophagus'), np.where(v[:, 1] > HIAT, rid('Thoracic esophagus'), rid('Abdominal esophagus')))
u = (v[:, 1].max() - v[:, 1]) / (v[:, 1].max() - v[:, 1].min()) * 0.07 + 0.03
add('FMA7131', 'Esophagus', 'gut', v, f, np.stack([reg, u * 255], 1), org='eso')
lm['ues'] = v[np.argmax(v[:, 1])].round(2).tolist(); lm['gej'] = GEJ.round(2).tolist(); lm['hiatus'] = [float(GEJ[0]), float(HIAT), float(GEJ[2])]
# stomach
v, f = G['sto']; dG = geod(v, f, [nearest(v, GEJ)]); dP = geod(v, f, [nearest(v, PYL)])
reg = np.full(len(v), rid('Body of stomach'))
reg[(v[:, 1] > GEJ[1] + 0.2) & (v[:, 0] > GEJ[0])] = rid('Fundus')
reg[dP < 6.5] = rid('Antrum'); reg[dP < 1.6] = rid('Pylorus'); reg[dG < 2.2] = rid('Cardia')
u = 0.10 + 0.08 * dG / (dG + dP)
add('FMA7148', 'Stomach', 'gut', v, f, np.stack([reg, u * 255], 1), org='sto'); PATH['sto'] = bins(v, dG / (dG + dP), 10)
# lesser / greater curvature reference points for ulcers and lesions
lm['sto_c'] = v.mean(0).round(2).tolist(); lm['pylorus'] = PYL.round(2).tolist()
mid = (dG > 0.4 * (dG + dP)) & (dG < 0.6 * (dG + dP)); w = v[mid]; c = w.mean(0)
lm['lesser'] = w[np.argmin(w[:, 1] - 0.4 * w[:, 0])].round(2).tolist(); lm['greater'] = w[np.argmax(-w[:, 1] + 0.6 * w[:, 0] + 0.3 * w[:, 2])].round(2).tolist()
lm['antrum'] = v[(reg == rid('Antrum'))].mean(0).round(2).tolist(); lm['fundus'] = v[reg == rid('Fundus')].mean(0).round(2).tolist()
lm['sto_body'] = v[reg == rid('Body of stomach')].mean(0).round(2).tolist()
# duodenum D1-D4 by geodesic distance from the pylorus
v, f = G['duo']; d = geod(v, f, [nearest(v, PYL)]); t = d / d.max()
DJ = v[np.argmax(d)]; PATH['duo'] = bins(v, t, 9)
reg = np.select([t < 0.17, t < 0.5, t < 0.8], [rid('Duodenum D1 (bulb)'), rid('Duodenum D2 (descending)'), rid('Duodenum D3 (horizontal)')], rid('Duodenum D4 (ascending)'))
add('FMA7206', 'Duodenum', 'gut', v, f, np.stack([reg, (0.18 + 0.07 * t) * 255], 1), org='duo')
for nm, a, b in [('d1', 0.0, 0.17), ('d2', 0.17, 0.5), ('d3', 0.5, 0.8), ('d4', 0.8, 1.01)]: lm[nm] = v[(t >= a) & (t < b)].mean(0).round(2).tolist()
lm['dj'] = DJ.round(2).tolist()
# small bowel loops: chain the many components from the DJ flexure to the ileocaecal junction
cv, cf = G['col']; colk = cKDTree(cv)
iv, iff = G['ile']; dd, _ = colk.query(iv); cand = (iv[:, 0] < -3) & (iv[:, 1] < 97); k = np.where(cand)[0][np.argmin(dd[cand])]; ICV = iv[k]
lm['icv'] = ICV.round(2).tolist()
def chain(v, f, start, end, u0, u1, name, regname, tail=None):
    m = trimesh.Trimesh(v, f, process=False); lab = trimesh.graph.connected_component_labels(m.face_adjacency, len(f))
    vl = np.full(len(v), -1)
    for fi in range(len(f)): vl[f[fi]] = lab[fi]
    comps = np.unique(vl[vl >= 0]); cents = {c: v[vl == c].mean(0) for c in comps}
    cur = min(comps, key=lambda c: np.linalg.norm(cents[c] - start)); last = min(comps, key=lambda c: np.linalg.norm(cents[c] - end))
    order = [cur]; left = set(comps) - {cur, last}
    while left:
        nx = min(left, key=lambda c: np.linalg.norm(cents[c] - cents[order[-1]]) + 0.35 * np.linalg.norm(cents[c] - end)); order.append(nx); left.remove(nx)
    if last != cur: order.append(last)
    N = len(order); uu = np.zeros(len(v)); PATH[name] = [cents[c] for c in order]
    for r, c in enumerate(order):
        sel = vl == c; nxt = cents[order[r + 1]] if r + 1 < N else end; prv = cents[order[r - 1]] if r else start
        dirv = nxt - prv; dirv /= np.linalg.norm(dirv) + 1e-9; pr = (v[sel] - cents[c]) @ dirv
        tt = (pr - pr.min()) / (np.ptp(pr) + 1e-9); uu[sel] = (r + tt) / N
    reg = np.full(len(v), rid(regname))
    if tail: reg[uu > 0.88] = rid(tail)
    return reg, u0 + (u1 - u0) * uu
v, f = G['jej']; reg, u = chain(v, f, DJ, v[np.argmin(v[:, 1])], 0.25, 0.45, 'jej', 'Jejunum')
add('FMA7207', 'Jejunum', 'gut', v, f, np.stack([reg, u * 255], 1), org='jej'); lm['jej'] = v.mean(0).round(2).tolist()
v, f = G['ile']; reg, u = chain(v, f, G['jej'][0].mean(0) + np.array([0, -6, 0]), ICV, 0.45, 0.65, 'ile', 'Ileum', 'Terminal ileum')
add('FMA7208', 'Ileum', 'gut', v, f, np.stack([reg, u * 255], 1), org='ile'); lm['ile'] = v.mean(0).round(2).tolist(); lm['ti'] = v[reg == rid('Terminal ileum')].mean(0).round(2).tolist()
# colon segments by geodesic distance from the caecal pole
v, f = cv, cf
cae = nearest(v, APPB + np.array([0, -0.6, 0])); d = geod(v, f, [cae])
right = v[:, 0] < -1; HF = v[right][np.argmax(v[right][:, 1] - 0.15 * v[right][:, 2])]; SF = v[np.argmax(v[:, 1] + 0.2 * v[:, 0])]
dH = d[nearest(v, HF)]; dS = d[nearest(v, SF)]; dIC = d[nearest(v, ICV)]; dR = d[nearest(v, REC)]
reg = np.full(len(v), rid('Transverse colon'))
reg[d < dH - 3] = rid('Ascending colon'); reg[d < dIC + 0.8] = rid('Caecum')
reg[np.abs(d - dH) <= 3] = rid('Hepatic flexure'); reg[np.abs(d - dS) <= 3] = rid('Splenic flexure')
reg[(d > dS + 3)] = rid('Descending colon'); reg[(d > dS + 3) & (v[:, 1] < 95.5)] = rid('Sigmoid colon')
u = 0.66 + 0.29 * np.clip(d / dR, 0, 1); PATH['col'] = bins(v, np.clip(d / dR, 0, 1), 26)
add('FMA14543nsn', 'Colon', 'gut', v, f, np.stack([reg, u * 255], 1), org='col')
for nm, rn in [('caecum', 'Caecum'), ('asc', 'Ascending colon'), ('hf', 'Hepatic flexure'), ('tc', 'Transverse colon'), ('sf', 'Splenic flexure'), ('desc', 'Descending colon'), ('sig', 'Sigmoid colon')]:
    lm[nm] = v[reg == rid(rn)].mean(0).round(2).tolist()
lm['rs'] = REC.round(2).tolist()
v, f = G['rec']; t = (v[:, 1].max() - v[:, 1]) / np.ptp(v[:, 1])
reg = np.where(t > 0.84, rid('Anal canal'), rid('Rectum'))
add('FMA14544', 'Rectum and anal canal', 'gut', v, f, np.stack([reg, (0.95 + 0.05 * t) * 255], 1), org='rec')
PATH['rec'] = bins(v, t, 5); lm['rec'] = v[t < 0.7].mean(0).round(2).tolist(); lm['anus'] = v[np.argmin(v[:, 1])].round(2).tolist()
v, f = G['app']; add('FMA14542', 'Appendix', 'gut', v, f, np.stack([np.full(len(v), rid('Appendix')), np.full(len(v), 0.66 * 255)], 1), org='app')
lm['app'] = v.mean(0).round(2).tolist(); lm['app_tip'] = v[np.argmax(((v - APPB) ** 2).sum(1))].round(2).tolist()

# ---------- liver (Couinaud segments, approximate), gallbladder, pancreas, spleen ----------
ivc_v, ivc_f = stl('FMA10951', 2600); gb_v, gb_f = stl('FMA7202', 2400)
v, f = stl('FMA7197', 14000)
IVCH = np.array([-2.4, 119.0, 11.4]); GBC = gb_v.mean(0); GBN = gb_v[np.argmax(gb_v[:, 1])]
lm['ivc_top'] = ivc_v[np.argmax(ivc_v[:, 1])].round(2).tolist(); lm['gb'] = GBC.round(2).tolist(); lm['gb_neck'] = GBN.round(2).tolist(); lm['gb_fundus'] = gb_v[np.argmin(gb_v[:, 1] - 0.5 * gb_v[:, 2])].round(2).tolist()
HIL = np.array([GBN[0] + 0.6, GBN[1] + 0.3, GBN[2] - 1.2]); lm['hilum'] = HIL.round(2).tolist()
def side(p, a, b):   # >0 when p lies to the subject's left of the vertical plane through a and b
    d = np.array([b[0] - a[0], 0, b[2] - a[2]]); n = np.array([d[2], 0, -d[0]]); n /= np.linalg.norm(n)
    if n[0] < 0: n = -n
    return (p - a) @ n
cant = side(v, IVCH, GBC)                              # Cantlie line: middle hepatic vein plane
rhv = side(v, IVCH, IVCH + np.array([-6, 0, 3.2]))     # right hepatic vein plane (right lobe: anterior vs posterior)
falc = side(v, IVCH + np.array([0.8, 0, 0]), IVCH + np.array([2.6, 0, 6]))   # umbilical fissure / falciform ligament
py = HIL[1] + 0.6                                        # portal plane
lhv = (v[:, 1] - (HIL[1] + 2.4)) + 0.5 * (IVCH[2] - v[:, 2])
seg = np.zeros(len(v), int)
R_ = cant < 0; Lm = (cant >= 0) & (falc < 0); Ll = falc >= 0
ant = rhv >= 0
seg[R_ & ant & (v[:, 1] >= py)] = 8; seg[R_ & ant & (v[:, 1] < py)] = 5; seg[R_ & ~ant & (v[:, 1] >= py)] = 7; seg[R_ & ~ant & (v[:, 1] < py)] = 6
seg[Lm & (v[:, 1] >= py)] = 4; seg[Lm & (v[:, 1] < py)] = 4; seg[Ll & (lhv >= 0)] = 2; seg[Ll & (lhv < 0)] = 3
cau = (v[:, 2] < IVCH[2] + 1.0) & (v[:, 0] > IVCH[0] - 0.6) & (v[:, 0] < IVCH[0] + 3.4) & (v[:, 1] < IVCH[1] - 0.5) & (v[:, 1] > HIL[1] - 0.5) & (v[:, 2] < HIL[2] - 0.4)
seg[cau] = 1
names = {1: 'Segment I (caudate lobe)', 2: 'Segment II', 3: 'Segment III', 4: 'Segment IV (quadrate)', 5: 'Segment V', 6: 'Segment VI', 7: 'Segment VII', 8: 'Segment VIII'}
reg = np.array([rid(names[s]) for s in seg])
add('FMA7197', 'Liver', 'liver', v, f, np.stack([reg, seg], 1), org='liv')
for s in range(1, 9): lm['seg%d' % s] = v[seg == s].mean(0).round(2).tolist() if (seg == s).any() else HIL.tolist()
lm['liv'] = v.mean(0).round(2).tolist(); lm['liv_r'] = v[np.argmin(v[:, 0])].round(2).tolist(); lm['liv_ant'] = v[np.argmax(v[:, 2])].round(2).tolist(); lm['liv_top'] = v[np.argmax(v[:, 1])].round(2).tolist()
add('FMA7202', 'Gallbladder', 'gb', gb_v, gb_f, np.stack([np.full(len(gb_v), rid('Gallbladder')), np.zeros(len(gb_v))], 1), org='gb')
v, f = stl('FMA7198nsn', 6000)
smvx = -0.3
reg = np.full(len(v), rid('Body of pancreas'))
reg[v[:, 0] > 4.0] = rid('Tail of pancreas'); reg[(v[:, 0] >= -1.4) & (v[:, 0] <= 0.9)] = rid('Neck of pancreas'); reg[v[:, 0] < -1.4] = rid('Head of pancreas')
reg[(v[:, 0] < 0.6) & (v[:, 1] < 104.6) & (v[:, 2] < 13.4)] = rid('Uncinate process')
add('FMA7198nsn', 'Pancreas', 'panc', v, f, np.stack([reg, np.zeros(len(v))], 1), org='pan')
for nm, rn in [('ph', 'Head of pancreas'), ('pn', 'Neck of pancreas'), ('pb', 'Body of pancreas'), ('pt', 'Tail of pancreas'), ('pu', 'Uncinate process')]: lm[nm] = v[reg == rid(rn)].mean(0).round(2).tolist()
v, f = stl('FMA10419', 1600); add('FMA10419', 'Main pancreatic duct', 'pduct', v, f, org='pd')
lm['amp'] = junction_pt = None
pdv = v; dv = G['duo'][0]; t_ = cKDTree(dv); dd, _ = t_.query(pdv); lm['amp'] = pdv[np.argmin(dd)].round(2).tolist()
v, f = stl('FMA7196', 4000); add('FMA7196', 'Spleen', 'spleen', v, f, org='spl'); lm['spl'] = v.mean(0).round(2).tolist(); lm['spl_hilum'] = v[np.argmin(v[:, 0] - 0.3 * v[:, 2])].round(2).tolist()
add('FMA10951', 'Inferior vena cava', 'vein', ivc_v, ivc_f, org='ivc')

# ---------- vessels (BodyParts3D) ----------
for i, n, c, tgt in [('FMA3784', 'Abdominal and thoracic aorta', 'art', 6000), ('FMA50737', 'Coeliac trunk', 'art', 454), ('FMA14771', 'Common hepatic artery', 'art', 700), ('FMA14768', 'Left gastric artery', 'art', 500),
                     ('FMA14773', 'Splenic artery', 'art', 1400), ('FMA14749', 'Superior mesenteric artery', 'art', 350), ('FMA14750', 'Inferior mesenteric artery', 'art', 400),
                     ('FMA14765', 'Right common iliac artery', 'art', 600), ('FMA14766', 'Left common iliac artery', 'art', 600), ('FMA21387', 'Right common iliac vein', 'vein', 600), ('FMA21388', 'Left common iliac vein', 'vein', 600),
                     ('FMA14331', 'Splenic vein', 'portal', 1352), ('FMA14332', 'Superior mesenteric vein', 'portal', 202)]:
    v, f = stl(i, tgt); add(i, n, c, v, f)
    key = {'FMA50737': 'cel', 'FMA14771': 'cha', 'FMA14768': 'lga', 'FMA14773': 'spa', 'FMA14749': 'sma', 'FMA14750': 'ima', 'FMA14331': 'spv', 'FMA14332': 'smv'}.get(i)
    if key:
        lm[key + '_a'] = v[np.argmin(v[:, 1])].round(2).tolist() if key in ('sma', 'ima', 'smv') else None
        lm[key + '_top'] = v[np.argmax(v[:, 1])].round(2).tolist(); lm[key + '_bot'] = v[np.argmin(v[:, 1])].round(2).tolist()
        lm[key + '_l'] = v[np.argmax(v[:, 0])].round(2).tolist(); lm[key + '_r'] = v[np.argmin(v[:, 0])].round(2).tolist(); lm[key + '_ant'] = v[np.argmax(v[:, 2])].round(2).tolist()
lm = {k: x for k, x in lm.items() if x is not None}
for k in PATH: lm['path_' + k] = [np.round(np.asarray(p), 2).tolist() for p in PATH[k]]
# teeth (BodyParts3D permanent teeth)
TEETH = [l.split('\t') for l in open(BP3D + '../parts_list_e.txt').read().splitlines() if 'secondary' in l and 'tooth' in l]
for i, n in TEETH:
    if os.path.exists(BP3D + i + '.stl'): v, f = stl(i, 300); add(i, n[0].upper() + n[1:], 'tooth', v, f)
# ---------- neighbours ----------
for i, n, c, tgt in [('FMA7204', 'Right kidney', 'kid', 3000), ('FMA7205', 'Left kidney', 'kid', 3000), ('FMA15629', 'Right adrenal gland', 'adr', 600), ('FMA15630', 'Left adrenal gland', 'adr', 600),
                     ('FMA15900', 'Urinary bladder', 'blad', 1500), ('FMA7274', 'Heart', 'heart', 5000)]:
    v, f = stl(i, tgt, keep=1 if i == 'FMA7274' else None); add(i, n, c, v, f)
for i, n in [('FMA7333', 'Right upper lobe'), ('FMA7383', 'Right middle lobe'), ('FMA7337', 'Right lower lobe'), ('FMA7370', 'Left upper lobe'), ('FMA7371', 'Left lower lobe')]:
    v, f = stl(i, 2200); add(i, n, 'lung', v, f)
# peritoneal cavity (for ascites): hull of the bowel and the under-surface of the liver, slightly shrunk
pts = np.vstack([G['jej'][0], G['ile'][0], G['col'][0], G['sto'][0][::2], items[[x['id'] for x in items].index('FMA7197')]['v'][::3]])
pts = pts[pts[:, 1] < 116]
hull = trimesh.convex.convex_hull(pts); hv = np.asarray(hull.vertices); hc = hv.mean(0); hv = hc + (hv - hc) * np.array([1.02, 1.0, 1.04])
hm = trimesh.Trimesh(hv, hull.faces).subdivide().subdivide(); add('perit', 'Peritoneal cavity', 'perit', np.asarray(hm.vertices), np.asarray(hm.faces))
lm['umb'] = [0.0, 0.0, 0.0]
sk = [it for it in items if it['id'] == 'skin'][0]['v']; band = sk[(np.abs(sk[:, 0]) < 1.2) & (sk[:, 1] > 96) & (sk[:, 1] < 102)]
if len(band): lm['umb'] = band[np.argmax(band[:, 2])].round(2).tolist(); lm['umb'][2] -= 0.6

meta = []; buf = bytearray()
for it in items:
    v = np.asarray(it['v'], float); f = np.asarray(it['f'])
    if len(v) > 65535: raise Exception('too many verts ' + it['n'])
    lo, hi = v.min(0), v.max(0); sc = np.where(hi - lo > 0, hi - lo, 1)
    q = np.round((v - lo) / sc * 65535).astype(np.uint16)
    buf += q.tobytes(); buf += f.astype(np.uint16).tobytes()
    e = dict(id=it['id'], n=it['n'], c=it['c'], v=len(v), t=len(f), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi])
    if 'org' in it: e['org'] = it['org']
    if 'a' in it:
        a = np.ascontiguousarray(np.clip(np.round(it['a']), 0, 255), np.uint8); e['a'] = a.shape[1]; buf += a.tobytes()
        if len(buf) % 2: buf += b'\0'
    meta.append(e)
open(os.path.join(H, '..', 'gi.bin'), 'wb').write(buf)
json.dump(dict(parts=meta, regions=R, lm=lm), open(os.path.join(H, '..', 'meta.json'), 'w'), separators=(',', ':'))
print(len(meta), 'parts', round(len(buf) / 1e6, 2), 'MB', sum(m['t'] for m in meta), 'tris'); print(R)
for k in ('gej', 'pylorus', 'dj', 'icv', 'hilum', 'amp', 'umb', 'hiatus', 'ues', 'hyoid'): print(k, lm.get(k))
for s in range(1, 9): print('seg', s, lm['seg%d' % s])
