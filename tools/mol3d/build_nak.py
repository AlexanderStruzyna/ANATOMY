"""Build the real Na+/K+-ATPase model for the 🧬 3D molecules player (mol/nak.bin + mol/nak.json).

Sources (RCSB Protein Data Bank, public domain): 3WGU (pig kidney, Na+-bound E1 state, with ADP-AlF4 and 3 Na+),
2ZXE (shark rectal gland, E2·2K+·Pi state, 2 K+), 4HYT (pig, E2P with ouabain). Put the .pdb files in a folder and run
    python3 tools/mol3d/build_nak.py /path/to/pdb mol/
Needs numpy, scipy, scikit-image, biopython, pyfqmr.

What it makes: one smooth molecular surface of the alpha, beta and gamma chains (+ beta glycans) in the E1 shape, a
per-vertex displacement that morphs it into the E2 shape (residues matched by sequence alignment, structures superposed on
the membrane helices M7-M10), per-vertex domain colors with baked cavity shading, normals for both shapes, the ion sites,
the ADP and ouabain atoms, and the protein footprint in each membrane leaflet (so lipids are not drawn inside it).
Frame: y = membrane normal (up = outside the cell), origin at the middle of the membrane, units Å.
"""
import sys, json, struct, math
import numpy as np
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from Bio import Align
import pyfqmr

SRC, OUT = sys.argv[1], sys.argv[2]
AA3 = dict(ALA='A', ARG='R', ASN='N', ASP='D', CYS='C', GLN='Q', GLU='E', GLY='G', HIS='H', ILE='I', LEU='L', LYS='K', MET='M', PHE='F', PRO='P', SER='S', THR='T', TRP='W', TYR='Y', VAL='V', MSE='M')

def read(fn):
    atoms = []
    for ln in open(fn):
        if ln.startswith(('ATOM', 'HETATM')):
            alt = ln[16]
            if alt not in ' A': continue
            atoms.append(dict(het=ln.startswith('HETATM'), name=ln[12:16].strip(), res=ln[17:20].strip(), ch=ln[21], seq=int(ln[22:26]), x=np.array([float(ln[30:38]), float(ln[38:46]), float(ln[46:54])]), el=(ln[76:78].strip() or ln[12:14].strip())))
        if ln.startswith('ENDMDL'): break
    return atoms

def chain_ca(atoms, ch):
    d = {}
    for a in atoms:
        if a['ch'] == ch and not a['het'] and a['name'] == 'CA' and a['res'] in AA3: d[a['seq']] = (AA3[a['res']], a['x'])
    ks = sorted(d); return ks, ''.join(d[k][0] for k in ks), np.array([d[k][1] for k in ks])

def align_map(a_atoms, ach, b_atoms, bch):
    ka, sa, _ = chain_ca(a_atoms, ach); kb, sb, _ = chain_ca(b_atoms, bch)
    al = Align.PairwiseAligner(); al.mode = 'global'; al.open_gap_score = -10; al.extend_gap_score = -.5
    aln = al.align(sa, sb)[0]; m = {}
    for (a0, a1), (b0, b1) in zip(*aln.aligned):
        for i, j in zip(range(a0, a1), range(b0, b1)): m[ka[i]] = kb[j]
    return m

def kabsch(P, Q):  # find R,t minimizing |R P + t - Q|
    pc, qc = P.mean(0), Q.mean(0); H = (P - pc).T @ (Q - qc); U, S, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(Vt.T @ U.T))
    D = np.diag([1, 1, d]); R = Vt.T @ D @ U.T; return R, qc - R @ pc

E1 = read(f'{SRC}/3WGU.pdb'); E2 = read(f'{SRC}/2ZXE.pdb'); OU = read(f'{SRC}/4HYT.pdb')
CH = ['A', 'B', 'G']   # alpha, beta, gamma (first protomer of 3WGU and 4HYT; 2ZXE has one)
maps = {c: align_map(E1, c, E2, c) for c in CH}
mapsO = {c: align_map(E1, c, OU, c) for c in CH}
print('aligned residues', {c: len(maps[c]) for c in CH})

def ca_index(atoms):
    return {(a['ch'], a['seq']): a['x'] for a in atoms if not a['het'] and a['name'] == 'CA'}
c1, c2, cO = ca_index(E1), ca_index(E2), ca_index(OU)
TM = list(range(830, 1005))   # M7-M10 region of alpha (pig numbering)
P = np.array([c2[('A', maps['A'][r])] for r in TM if r in maps['A'] and ('A', r) in c1]); Q = np.array([c1[('A', r)] for r in TM if r in maps['A'] and ('A', r) in c1])
R2, t2 = kabsch(P, Q); print('E2 superposed on', len(P), 'CA, rmsd', np.sqrt(((P @ R2.T + t2 - Q) ** 2).sum(1).mean()))
P = np.array([cO[('A', mapsO['A'][r])] for r in TM if r in mapsO['A'] and ('A', r) in c1]); Q = np.array([c1[('A', r)] for r in TM if r in mapsO['A'] and ('A', r) in c1])
RO, tO = kabsch(P, Q)

# --- frame: membrane normal from transmembrane helix directions (alpha M1-M10, beta and gamma single helices)
HEL = [('A', 88, 110), ('A', 122, 148), ('A', 285, 306), ('A', 318, 343), ('A', 780, 800), ('A', 810, 830), ('A', 850, 870), ('A', 890, 910), ('A', 938, 958), ('A', 980, 1000)]
dirs = []
for ch, s, e in HEL:
    if (ch, s) in c1 and (ch, e) in c1: v = c1[(ch, e)] - c1[(ch, s)]; dirs.append(v / np.linalg.norm(v))
ref = dirs[0]; n = sum(d if d @ ref > 0 else -d for d in dirs); n /= np.linalg.norm(n)
# outside = the side the beta ectodomain is on
bec = np.array([c1[k] for k in c1 if k[0] == 'B' and k[1] > 80]).mean(0)
tmca = np.array([c1[(ch, r)] for ch, s, e in HEL for r in range(s, e + 1) if (ch, r) in c1]); cen = tmca.mean(0)
if (bec - cen) @ n < 0: n = -n
# membrane center: middle of the helix ends along n
proj = (tmca - cen) @ n; cen = cen + n * (proj.min() + proj.max()) / 2
up = n; ax = np.cross(up, [0, 0, 1.0]); ax /= np.linalg.norm(ax); az = np.cross(ax, up)
F = np.stack([ax, up, az])   # rows: new x, y, z
tf = lambda X: (np.asarray(X) - cen) @ F.T
# rotate around y so the N domain faces the camera (+z)
nd = tf(np.array([c1[('A', r)] for r in range(400, 560) if ('A', r) in c1]).mean(0)); ang = math.atan2(nd[0], nd[2])
Ry = np.array([[math.cos(ang), 0, -math.sin(ang)], [0, 1, 0], [math.sin(ang), 0, math.cos(ang)]])
tfin = lambda X: tf(X) @ Ry.T

# --- atoms for the surface (protein of A, B, G plus beta glycans)
SUR = [a for a in E1 if a['ch'] in CH and (not a['het'] or a['res'] in ('NAG', 'NDG', 'BMA', 'MAN', 'FUC'))]
X1 = tfin(np.array([a['x'] for a in SUR]))
# displacement of each atom to the E2 shape, from its residue's CA (glycans follow their nearest residue)
def disp_for(atoms, maps_, cOther, R, t):
    D = np.zeros((len(atoms), 3)); ok = np.zeros(len(atoms), bool)
    for i, a in enumerate(atoms):
        if a['het']: continue
        k = (a['ch'], a['seq']); j = maps_[a['ch']].get(a['seq'])
        if j is None or (a['ch'], j) not in cOther or k not in c1: continue
        D[i] = tfin(R @ cOther[(a['ch'], j)] + t) - tfin(c1[k]); ok[i] = True
    # fill unmatched atoms from the nearest matched one
    tree = cKDTree(X1[ok]); _, idx = tree.query(X1[~ok]); D[~ok] = D[ok][idx]
    return D
D1 = disp_for(SUR, maps, c2, R2, t2)
print('mean |displacement| E1->E2 (Å):', np.linalg.norm(D1, axis=1).mean().round(2), 'max', np.linalg.norm(D1, axis=1).max().round(1))
# smooth the displacement field a little so the surface moves as domains, not jittery residues
tree = cKDTree(X1); nb = tree.query(X1, k=24)[1]; D1 = D1[nb].mean(1)

# --- gaussian density and marching cubes
G = .85; pad = 8; lo = X1.min(0) - pad; hi = X1.max(0) + pad; dims = np.ceil((hi - lo) / G).astype(int) + 1
rad = {'C': 1.7, 'N': 1.55, 'O': 1.52, 'S': 1.8}
grid = np.zeros(dims, np.float32); gx = [lo[i] + np.arange(dims[i]) * G for i in range(3)]
for i, a in enumerate(SUR):
    r = rad.get(a['el'], 1.7) * 1.15; p = X1[i]; s = np.floor((p - lo - 3 * r) / G).astype(int).clip(0); e = np.ceil((p - lo + 3 * r) / G).astype(int).clip(max=dims - 1)
    xs, ys, zs = (gx[k][s[k]:e[k] + 1] - p[k] for k in range(3))
    d2 = xs[:, None, None] ** 2 + ys[None, :, None] ** 2 + zs[None, None, :] ** 2
    grid[s[0]:e[0] + 1, s[1]:e[1] + 1, s[2]:e[2] + 1] += np.exp(-d2 / (r * r))
V, Fc, _, _ = marching_cubes(grid, level=.55, spacing=(G, G, G)); V = V + lo
print('raw surface', len(V), 'verts', len(Fc), 'tris')
sm = pyfqmr.Simplify(); sm.setMesh(V, Fc); sm.simplify_mesh(target_count=150000, aggressiveness=5, preserve_border=True, verbose=0)
V, Fc, _ = sm.getMesh(); print('simplified', len(V), 'verts', len(Fc), 'tris')

# --- per-vertex: nearest atom -> chain/residue -> domain color; displacement; cavity shading
tree = cKDTree(X1); dd, ii = tree.query(V, k=6); w = 1 / (dd + .3); w /= w.sum(1, keepdims=True)
VD = (D1[ii] * w[..., None]).sum(1)
def dom(a):
    if a['het']: return 'sugar'
    c, r = a['ch'], a['seq']
    if c == 'B': return 'beta'
    if c == 'G': return 'gamma'
    if r < 85 or 155 <= r <= 280: return 'A'
    if 376 <= r <= 585: return 'N'
    if 350 <= r < 376 or 586 <= r <= 770: return 'P'
    return 'TM'
COLD = {'A': (236, 178, 74), 'N': (226, 96, 92), 'P': (86, 128, 230), 'TM': (64, 186, 184), 'beta': (164, 120, 226), 'gamma': (238, 136, 186), 'sugar': (196, 234, 255)}
near = ii[:, 0]; doms = [dom(SUR[k]) for k in near]
C = np.array([COLD[d] for d in doms], float)
# subtle variation by element (oxygen/nitrogen-rich patches look slightly different, like real surfaces)
el = np.array([SUR[k]['el'] for k in near]); C[el == 'O'] *= [1.04, .97, .95]; C[el == 'N'] *= [.95, .98, 1.06]
# cavity shading: how buried the point is (atoms within 10 Å)
cnt = np.array([len(x) for x in tree.query_ball_point(V, 10.0)]); ao = 1 - np.clip((cnt - np.percentile(cnt, 10)) / (np.percentile(cnt, 98) - np.percentile(cnt, 10)), 0, 1)
ao = .45 + .55 * ao
C = np.clip(C, 0, 255)

def normals(V, Fc):
    N = np.zeros_like(V); t = V[Fc]; fn = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    for k in range(3): np.add.at(N, Fc[:, k], fn)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
N1, N2 = normals(V, Fc), normals(V + VD, Fc)

# --- ligands and ions (E1 frame unless noted)
def het(atoms, res, ch='A', R=None, t=None):
    out = []
    for a in atoms:
        if a['het'] and a['res'] == res and a['ch'] == ch:
            x = a['x'] if R is None else R @ a['x'] + t; out.append([*np.round(tfin(x), 2).tolist(), a['el']])
    return out
na = het(E1, 'NA'); k_ = het(E2, 'K', R=R2, t=t2); adp = het(E1, 'ADP'); alf = het(E1, 'ALF'); mg = het(E1, 'MG')
oub = het(OU, 'OBN', R=RO, t=tO)
# Asp369, the phosphorylated residue, and the cytoplasmic and extracellular pathway mouths
d369 = [a for a in E1 if a['ch'] == 'A' and a['seq'] == 369 and a['name'] == 'CG']
# sites: 3 Na from 3WGU are within the membrane; the 4th NA in the file is elsewhere, keep the 3 closest to the membrane center
na = sorted(na, key=lambda a: abs(a[1]))[:3]
k_ = sorted(k_, key=lambda a: abs(a[1]))[:2]
print('Na sites', na, '\nK sites', k_, '\nADP atoms', len(adp), 'ouabain atoms', len(oub))

# protein footprint in each leaflet (2 Å cells), from E1 and E2 atoms in the head-group and tail regions
foot = {}
X2 = X1 + D1
for name, (y0, y1) in {'out': (4, 26), 'in': (-26, -4)}.items():
    cells = set()
    for XX in (X1, X2):
        m = (XX[:, 1] > y0) & (XX[:, 1] < y1)
        for x, z in np.round(XX[m][:, [0, 2]] / 3).astype(int).tolist(): cells.add((x, z))
    foot[name] = sorted(cells)

# label anchors: the outermost-facing vertex near each domain's centroid
anchors = {}
for d in COLD:
    m = np.array([x == d for x in doms]) & ((np.abs(V[:, 1]) < 12) if d in ('TM', 'gamma') else True)
    if not m.any(): continue
    cdom = V[m].mean(0); cand = V[m]; outward = cand - V.mean(0); sc_ = np.linalg.norm(outward, axis=1) - .6 * np.linalg.norm(cand - cdom, axis=1)
    anchors[d] = np.round(cand[np.argmax(sc_)], 1).tolist()
# --- backbone traces (CA) per chain in both shapes, transmembrane helices, key residues
trace = {}
for c in CH:
    ks = sorted(r for (ch, r) in c1 if ch == c); segs = []; cur = []
    for r in ks:
        if cur and r - cur[-1] > 1: segs.append(cur); cur = []
        cur.append(r)
    if cur: segs.append(cur)
    out = []
    for sg in segs:
        if len(sg) < 4: continue
        a = [np.round(tfin(c1[(c, r)]), 2).tolist() for r in sg]
        b = []
        for r in sg:
            j = maps[c].get(r)
            b.append(np.round(tfin(R2 @ c2[(c, j)] + t2), 2).tolist() if j is not None and (c, j) in c2 else None)
        # fill gaps in the E2 trace by carrying the E1 shape with the nearest known offset
        off = None
        for k in range(len(b)):
            if b[k] is not None: off = np.array(b[k]) - np.array(a[k])
        for k in range(len(b)):
            if b[k] is None: b[k] = (np.array(a[k]) + (off if off is not None else 0)).round(2).tolist()
            else: off = np.array(b[k]) - np.array(a[k])
        out.append({'r': [sg[0], sg[-1]], 'a': a, 'b': b})
    trace[c] = out
# the ten membrane helices of alpha (from the 3WGU HELIX records, broken pieces joined): M1..M10
helices = [[86, 115], [120, 151], [275, 306], [309, 346], [749, 789], [796, 815], [839, 869], [900, 930], [944, 964], [977, 1005]]
print('TM helices', helices)
keyres = {}
for name, (c, r) in {'Asp369': ('A', 369), 'TGES': ('A', 214), 'Phe475': ('A', 475), 'Lys501': ('A', 501), 'Glu327': ('A', 327), 'Glu779': ('A', 779), 'Asp804': ('A', 804), 'Asp808': ('A', 808)}.items():
    rr = range(r, r + 4) if name == 'TGES' else [r]
    at = [a for a in E1 if a['ch'] == c and a['seq'] in rr and not a['het']]
    keyres[name] = {'res': [a['res'] for a in at][:1], 'atoms': [[*np.round(tfin(a['x']), 2).tolist(), a['el']] for a in at]}
# --- write
q = 100.0
Vq = np.round(V * q).astype(np.int16); Dq = np.round(VD * q).astype(np.int16)
n1 = np.round(N1 * 127).astype(np.int8); n2 = np.round(N2 * 127).astype(np.int8)
col = np.concatenate([C.astype(np.uint8), np.round(ao * 255).astype(np.uint8)[:, None]], 1)
with open(f'{OUT}/nak.bin', 'wb') as f:
    f.write(struct.pack('<4sII', b'NAK2', len(V), len(Fc)))
    DN = ['A', 'N', 'P', 'TM', 'beta', 'gamma', 'sugar']; did = np.array([DN.index(d) for d in doms], np.uint8)
    for arr in (Vq, Dq, col, did, Fc.astype(np.uint32)): f.write(arr.tobytes())   # normals are computed in the browser
json.dump({'source': 'RCSB PDB 3WGU (E1·3Na⁺), 2ZXE (E2·2K⁺·Pi), 4HYT (ouabain)', 'q': q, 'na': na, 'k': k_, 'adp': adp, 'alf': alf, 'mg': mg, 'ouabain': oub,
           'asp369': np.round(tfin(d369[0]['x']), 2).tolist() if d369 else None, 'foot': foot, 'cell': 3,
           'trace': trace, 'helices': helices, 'keyres': keyres, 'domains': ['A', 'N', 'P', 'TM', 'beta', 'gamma', 'sugar'], 'anchors': anchors, 'bounds': [np.round(V.min(0), 1).tolist(), np.round(V.max(0), 1).tolist()]}, open(f'{OUT}/nak.json', 'w'), separators=(',', ':'))
import os; print('bin', os.path.getsize(f'{OUT}/nak.bin'), 'json', os.path.getsize(f'{OUT}/nak.json'))
