"""Generic builder for real-structure 🧬 3D molecules scenes.  python3 tools/mol3d/build.py <pdb folder> mol/ [scene ...]

Each scene in SPECS (tools/mol3d/specs.py) lists parts built from Protein Data Bank entries (public domain). For each part
it writes a smooth molecular surface (gaussian density + marching cubes, decimated), colored per chain or per domain with
baked cavity shading, a per-vertex group id (for rigid motions such as a transporter rocking), CA traces for ribbons,
transmembrane helices, ligand atoms and ion positions. Membrane proteins are put in a membrane frame: y is the membrane
normal (from the helix directions), y = 0 the middle of the hydrophobic slab, +y the outside (glycans or a hint).
Output: mol/<scene>.bin (all parts' arrays) + mol/<scene>.json (metadata). Units Å.
"""
import sys, json, struct, math, os
import numpy as np
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import pyfqmr
sys.path.insert(0, os.path.dirname(__file__))
from specs import SPECS

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3:]
AA3 = dict(ALA='A', ARG='R', ASN='N', ASP='D', CYS='C', GLN='Q', GLU='E', GLY='G', HIS='H', ILE='I', LEU='L', LYS='K', MET='M', PHE='F', PRO='P', SER='S', THR='T', TRP='W', TYR='Y', VAL='V', MSE='M')
HYD = set('AVLIFMWC')
SUGAR = {'NAG', 'NDG', 'BMA', 'MAN', 'FUC', 'GAL', 'SIA'}
_cache = {}

def read(pid):
    if pid in _cache: return _cache[pid]
    atoms, helix = [], []
    for ln in open(f'{SRC}/{pid}.pdb'):
        if ln.startswith(('ATOM', 'HETATM')):
            if ln[16] not in ' A': continue
            atoms.append(dict(het=ln.startswith('HETATM'), name=ln[12:16].strip(), res=ln[17:20].strip(), ch=ln[21], seq=int(ln[22:26]), x=np.array([float(ln[30:38]), float(ln[38:46]), float(ln[46:54])]), el=(ln[76:78].strip() or ln[12:14].strip()).upper()))
        elif ln.startswith('HELIX'):
            helix.append((ln[19], int(ln[21:25]), int(ln[33:37])))
        elif ln.startswith('ENDMDL'): break
    _cache[pid] = (atoms, helix); return atoms, helix

def kabsch(P, Q):
    pc, qc = P.mean(0), Q.mean(0); H = (P - pc).T @ (Q - qc); U, S, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(Vt.T @ U.T))
    R = Vt.T @ np.diag([1, 1, d]) @ U.T; return R, qc - R @ pc

def ca_map(atoms, chains):
    return {(a['ch'], a['seq']): a['x'] for a in atoms if not a['het'] and a['name'] == 'CA' and a['ch'] in chains}

def cahx(P):
    """Helix flags from CA geometry alone (i to i+3 about 5.0-5.6 Å, i to i+4 about 6.2 Å), runs of 6+."""
    n = len(P); f = np.zeros(n, bool)
    for i in range(n - 4):
        d3 = np.linalg.norm(P[i + 3] - P[i]); d4 = np.linalg.norm(P[i + 4] - P[i])
        if 4.6 < d3 < 5.8 and 5.6 < d4 < 6.9: f[i:i + 5] = True
    out = f.copy(); i = 0
    while i < n:
        if f[i]:
            j = i
            while j < n and f[j]: j += 1
            if j - i < 6: out[i:j] = False
            i = j
        else: i += 1
    return out

def runs(ca, ch):
    ks = sorted(r for (c, r) in ca if c == ch); segs, seg = [], []
    for r in ks + [None]:
        if r is None or (seg and r - seg[-1] > 1):
            if len(seg) >= 4: segs.append(seg)
            seg = []
        if r is not None: seg.append(r)
    return segs

def membrane_frame(atoms, chains, P):
    """Return (center, rotation rows) putting the membrane normal on y, outside up."""
    ca = ca_map(atoms, chains)
    if P.get('axis') == 'c2':       # homodimer: the two-fold axis (rotation axis taking chain 1 onto chain 2)
        c1, c2 = chains[:2]; ks = [r for (c, r) in ca if c == c1 and (c2, r) in ca]
        Rm, _ = kabsch(np.array([ca[(c1, r)] for r in ks]), np.array([ca[(c2, r)] for r in ks]))
        w, v = np.linalg.eig(Rm); n = np.real(v[:, np.argmin(np.abs(w - 1))])
    elif P.get('axis') == 'sym':      # symmetric oligomer: the axis through the chain centroids
        C = np.array([np.mean([v for (c, r), v in ca.items() if c == ch], 0) for ch in chains]); cc = C.mean(0)
        n = np.linalg.svd(C - cc)[2][2]
    else:
        dirs = []
        for ch in chains:
            for seg in runs(ca, ch):
                X = np.array([ca[(ch, r)] for r in seg]); f = cahx(X); i = 0
                while i < len(f):
                    if f[i]:
                        j = i
                        while j < len(f) and f[j]: j += 1
                        if j - i >= 18: v = X[j - 1] - X[i]; dirs.append(v / np.linalg.norm(v))
                        i = j
                    else: i += 1
        D = np.array(dirs); best, bn = None, -1
        for d in D:
            k = (np.abs(D @ d) > .8).sum()
            if k > bn: bn, best = k, d
        sel = D[np.abs(D @ best) > .8]; n = (sel * np.sign(sel @ best)[:, None]).sum(0)
    n = n / np.linalg.norm(n)
    X = np.array(list(ca.values())); keys = list(ca.keys())
    res = {(a['ch'], a['seq']): AA3.get(a['res'], 'X') for a in atoms if a['name'] == 'CA'}
    hyd = np.array([res.get(k, 'X') in HYD for k in keys]); proj = X @ n
    bestc, bs = 0, -1
    for c in np.arange(proj.min(), proj.max(), 1.0):
        m = np.abs(proj - c) < 15
        if m.sum() < 20: continue
        sc = hyd[m].mean() * math.sqrt(m.sum())
        if sc > bs: bs, bestc = sc, c
    if 'tm' in P:   # membrane-crossing stretches given: the slab centre is their middle
        caa = ca_map(atoms, {c for c, a, b in P['tm']}); bestc = np.mean([caa[(c, r)] @ n for c, a, b in P['tm'] for r in range(a, b + 1) if (c, r) in caa])
    if 'slab' in P: bestc += P['slab']
    cen = X.mean(0); cen = cen + n * (bestc - cen @ n)
    if 'outside' not in P and 'inside' not in P:   # no hint: sugars are always outside
        gl = np.array([a['x'] for a in atoms if a['het'] and a['res'] in SUGAR])
        if len(gl) and (gl.mean(0) - cen) @ n < 0: n = -n
    for key, sgn in (('outside', 1), ('inside', -1)):
        if key in P:
            caa = ca_map(atoms, {c for c, r in P[key]}); hp = np.array([caa[(c, r)] for c, r in P[key] if (c, r) in caa]); ref = hp.mean(0)
            if sgn * ((ref - cen) @ n) < 0: n = -n
    ax = np.cross(n, [0, 0, 1.0])
    if np.linalg.norm(ax) < .1: ax = np.cross(n, [1.0, 0, 0])
    ax /= np.linalg.norm(ax); az = np.cross(ax, n)
    return cen, np.stack([ax, n, az])

def soluble_frame(atoms, chains, P={}):
    X = np.array([a['x'] for a in atoms if a['ch'] in chains and not a['het']]); cen = X.mean(0)
    if 'up' in P:   # up: [bottom stretches, top stretches] as (chain, first, last): the y axis runs from the first group to the second
        g = [np.array([a['x'] for a in atoms if not a['het'] and any(a['ch'] == c and r0 <= a['seq'] <= r1 for c, r0, r1 in grp)]).mean(0) for grp in P['up']]
        n = g[1] - g[0]; n /= np.linalg.norm(n); Y = (X - cen) - np.outer((X - cen) @ n, n); w, v = np.linalg.eigh(np.cov(Y.T)); ax = v[:, 2]; ax -= n * (ax @ n); ax /= np.linalg.norm(ax)
        return cen, np.stack([ax, n, np.cross(ax, n)])
    w, v = np.linalg.eigh(np.cov((X - cen).T)); ax = v[:, 2]; ay = v[:, 1]; az = np.cross(ax, ay)
    return cen, np.stack([ax, ay, az])

RF = 1.0   # gaussian width per atom (smaller = crisper atom-level bumps)
def surface(X, els, grid=.7, tris=160000):
    rad = {'C': 1.7, 'N': 1.55, 'O': 1.52, 'S': 1.8, 'P': 1.8}
    G = grid; pad = 8; lo = X.min(0) - pad; hi = X.max(0) + pad; dims = np.ceil((hi - lo) / G).astype(int) + 1
    gr = np.zeros(dims, np.float32); gx = [lo[i] + np.arange(dims[i]) * G for i in range(3)]
    for i in range(len(X)):
        r = rad.get(els[i], 1.7) * RF; p = X[i]; s = np.floor((p - lo - 3 * r) / G).astype(int).clip(0); e = np.ceil((p - lo + 3 * r) / G).astype(int).clip(max=dims - 1)
        xs, ys, zs = (gx[k][s[k]:e[k] + 1] - p[k] for k in range(3))
        gr[s[0]:e[0] + 1, s[1]:e[1] + 1, s[2]:e[2] + 1] += np.exp(-(xs[:, None, None] ** 2 + ys[None, :, None] ** 2 + zs[None, None, :] ** 2) / (r * r))
    V, F, _, _ = marching_cubes(gr, level=.55, spacing=(G, G, G)); V = V + lo
    if len(F) > tris:
        sm = pyfqmr.Simplify(); sm.setMesh(V, F); sm.simplify_mesh(target_count=tris, aggressiveness=5, preserve_border=True, verbose=0); V, F, _ = sm.getMesh()
    return V.astype(np.float64), F.astype(np.int64)

def hexrgb(h): return ((h >> 16) & 255, (h >> 8) & 255, h & 255)

def build(name, spec):
    parts_out, blob, ligs, ions = [], bytearray(), {}, {}
    frames = []
    for P in spec['parts']:
        atoms, helix = read(P['pdb']); chains = list(P['chains'])
        if 'excl' in P: atoms = [x for x in atoms if not any(x['ch'] == c and r0 <= x['seq'] <= r1 for c, r0, r1 in P['excl'])]
        if 'seqoff' in P:   # fusion constructs: shift residue numbers back to the natural protein's numbering (after excl)
            so = P['seqoff']; atoms = [{**x, 'seq': x['seq'] + so.get(x['ch'], 0)} for x in atoms]; helix = [(c, a0 + so.get(c, 0), b0 + so.get(c, 0)) for c, a0, b0 in helix]
        if 'frame_of' in P: fr = frames[P['frame_of']]
        elif spec.get('membrane', True) and not P.get('soluble'): fr = membrane_frame(atoms, P.get('chains_frame', chains), P)
        else: fr = soluble_frame(atoms, chains, P)
        frames.append(fr)
        cen, Rm = fr; rot = P.get('roty', 0); Ry = np.array([[math.cos(rot), 0, -math.sin(rot)], [0, 1, 0], [math.sin(rot), 0, math.cos(rot)]])
        flip = np.diag([1, -1, -1]) if P.get('flip') else np.eye(3)
        tf = lambda X: ((np.asarray(X) - cen) @ Rm.T) @ Ry.T @ flip.T + np.array(P.get('shift', [0, 0, 0]))
        SUR = [a for a in atoms if a['ch'] in chains and a['ch'] not in P.get('nosurf', []) and (not a['het'] or a['res'] in SUGAR)]
        X = tf(np.array([a['x'] for a in SUR])); els = [a['el'] for a in SUR]
        V, F = surface(X, els, P.get('grid', .7), P.get('tris', 160000))
        tree = cKDTree(X); _, ii = tree.query(V); near = [SUR[k] for k in ii]
        # colors: per domain ranges, else per chain
        def col_of(a):
            if a['het']: return P.get('sugar', 0xc4eaff), 'sugar'
            for dn, ch, r0, r1, c in P.get('domains', []):
                if a['ch'] == ch and r0 <= a['seq'] <= r1: return c, dn
            return P['chains'][a['ch']][1], P['chains'][a['ch']][0]
        cd = [col_of(a) for a in near]; names = []
        for _, dn in cd:
            if dn not in names: names.append(dn)
        C = np.array([hexrgb(c) for c, _ in cd], float); did = np.array([names.index(dn) for _, dn in cd], np.uint8)
        el = np.array([a['el'] for a in near]); C[el == 'O'] *= [1.04, .97, .95]; C[el == 'N'] *= [.95, .98, 1.06]; C = C.clip(0, 255)
        cnt = np.array([len(x) for x in tree.query_ball_point(V, 10.0)]); ao = 1 - np.clip((cnt - np.percentile(cnt, 10)) / (np.percentile(cnt, 98) - np.percentile(cnt, 10) + 1e-6), 0, 1); ao = .45 + .55 * ao
        # rigid groups (e.g. the bundle that rocks): group id per vertex
        grp = np.zeros(len(V), np.uint8)
        for gi, sel in enumerate(P.get('groups', []), 1):
            for k, a in enumerate(near):
                if any(a['ch'] == ch and r0 <= a['seq'] <= r1 for ch, r0, r1 in sel): grp[k] = gi
        # anchors per domain/chain name (outermost vertex near each centroid)
        anchors = {}
        for k, dn in enumerate(names):
            m = did == k; cand = V[m]; cdom = cand.mean(0); out = cand - V.mean(0)
            sc = np.linalg.norm(out, axis=1) - .6 * np.linalg.norm(cand - cdom, axis=1); anchors[dn] = np.round(cand[np.argmax(sc)], 1).tolist()
        # CA traces with helix flags (from CA geometry)
        ca = ca_map(atoms, chains); traces = []
        for ch in chains:
            for seg in runs(ca, ch):
                X0 = np.array([ca[(ch, x)] for x in seg])
                traces.append({'ch': ch, 'r': [seg[0], seg[-1]], 'h': ''.join('1' if f else '0' for f in cahx(X0)), 'a': np.round(tf(X0), 2).tolist()})
        hel = []
        # pack
        off = len(blob); q = 100.0
        Vq = np.round(V * q).astype(np.int16); col = np.concatenate([C.astype(np.uint8), np.round(ao * 255).astype(np.uint8)[:, None]], 1)
        for arr in (Vq, col, did, grp, F.astype(np.uint32)): blob += arr.tobytes()
        while len(blob) % 4: blob += b'\0'
        # every heavy atom (for the ⚛ Atoms view): Int16 pos, element code, domain id
        EL = {'C': 0, 'N': 1, 'O': 2, 'S': 3}
        aoff = len(blob); Aq = np.round(X * q).astype(np.int16); ael = np.array([EL.get(e, 4) for e in els], np.uint8)
        adom = np.array([names.index(col_of(a)[1]) if col_of(a)[1] in names else 0 for a in SUR], np.uint8)
        for arr in (Aq, ael, adom): blob += arr.tobytes()
        while len(blob) % 4: blob += b'\0'
        chcol = {c: [v[0], v[1]] for c, v in P['chains'].items()}
        parts_out.append({'aoff': aoff, 'na': len(SUR), 'name': P['name'], 'off': off, 'nv': len(V), 'nt': len(F), 'q': q, 'doms': names, 'anchors': anchors, 'traces': traces, 'helices': hel, 'chains': chcol,
                          'domains': [[d[0], d[1], d[2], d[3], d[4]] for d in P.get('domains', [])], 'groups': len(P.get('groups', [])), 'bounds': [np.round(V.min(0), 1).tolist(), np.round(V.max(0), 1).tolist()]})
        # ligands and ions of this entry
        for key, lg in P.get('ligands', {}).items():   # (residue name or '*', chain[, residue number])
            res, ch = lg[0], lg[1]; sq = lg[2] if len(lg) > 2 else None
            ligs[key] = [[*np.round(tf(a['x']), 2).tolist(), a['el']] for a in atoms if (a['het'] or res == '*') and (res == '*' or a['res'] == res) and a['ch'] == ch and (sq is None or a['seq'] == sq)]
        for key, (res, ch, nms) in P.get('ligsub', {}).items():
            ligs[key] = [[*np.round(tf(a['x']), 2).tolist(), a['el']] for a in atoms if a['het'] and a['res'] == res and a['ch'] == ch and a['name'] in nms]
        for key, (res, ch) in P.get('ions', {}).items():
            ions[key] = [np.round(tf(a['x']), 2).tolist() for a in atoms if a['het'] and a['res'] == res and (ch is None or a['ch'] == ch)]
        for key, (ch, rr) in P.get('residues', {}).items():
            ligs[key] = [[*np.round(tf(a['x']), 2).tolist(), a['el']] for a in atoms if not a['het'] and a['ch'] == ch and a['seq'] in rr]
        for key, lst in P.get('sites', {}).items():   # an ion site = centroid of the atoms that grip it
            pa = {(a['ch'], a['seq'], a['name']): a['x'] for a in atoms if a['ch'] in {x[0] for x in lst}}
            ions[key] = [np.round(tf(np.mean([pa[x] for x in lst], 0)), 2).tolist()]
        kr = {}
        for key, (ch, r) in P.get('keyres', {}).items():   # side chain atoms (plus CA) of named residues
            kr[key] = [[*np.round(tf(a['x']), 2).tolist(), a['el']] for a in atoms if not a['het'] and a['ch'] == ch and a['seq'] == r and a['name'] not in ('N', 'C', 'O')]
        if 'autokey' in P:   # the residues closest to a ligand become labeled key residues
            L = np.array([x[:3] for x in ligs[P['autokey']]]); tl = cKDTree(L); best = {}
            for a in atoms:
                if a['het'] or a['ch'] not in chains or a['ch'] in P.get('nosurf', []) or a['name'] in ('N', 'C', 'O', 'CA'): continue
                d = tl.query(tf(a['x']))[0]
                if d < 4.0: k = (a['ch'], a['seq'], a['res']); best[k] = min(best.get(k, 9), d)
            for (ch, r, res), d in sorted(best.items(), key=lambda kv: kv[1])[:P.get('nkey', 6)]:
                kr[res.capitalize() + str(r)] = [[*np.round(tf(a['x']), 2).tolist(), a['el']] for a in atoms if not a['het'] and a['ch'] == ch and a['seq'] == r and a['name'] not in ('N', 'C', 'O')]
        parts_out[-1]['keyres'] = kr
        # pocket: side chains (with CA) of every residue within 6.5 Å of this part's ligands and ion sites
        cpts = [np.array(a[:3]) for k in list(P.get('ligands', {})) + list(P.get('ligsub', {})) for a in ligs.get(k, [])]
        cpts += [np.array(v[0]) for k, v in ions.items() if k in P.get('sites', {}) or (k in P.get('ions', {}) and P['ions'][k][0] != 'HOH')]
        pk = []
        if cpts:
            C = np.array(cpts); tr = cKDTree(C); near_res = set()
            prot = [a for a in atoms if not a['het'] and a['ch'] in chains and a['ch'] not in P.get('nosurf', [])]
            for a in prot:
                if tr.query(tf(a['x']))[0] < 6.5: near_res.add((a['ch'], a['seq']))
            pk = [[*np.round(tf(a['x']), 2).tolist(), a['el'], a['ch'] + str(a['seq'])] for a in prot if (a['ch'], a['seq']) in near_res and a['name'] not in ('N', 'C', 'O')]
        parts_out[-1]['pocket'] = pk
        print(f'  {name}/{P["name"]}: {len(V)} verts {len(F)} tris, domains {names}')
    # membrane footprint of the membrane parts
    foot = {'out': [], 'in': []}
    if spec.get('membrane', True):
        cells = {'out': set(), 'in': set()}
        for p in parts_out:
            if p.get('skipfoot'): continue
        for P, p in zip(spec['parts'], parts_out):
            if P.get('soluble') or P.get('nofoot'): continue
            n = p['nv']; Vq = np.frombuffer(bytes(blob[p['off']:p['off'] + n * 6]), np.int16).reshape(-1, 3) / p['q']
            for side, (y0, y1) in {'out': (4, 26), 'in': (-26, -4)}.items():
                m = (Vq[:, 1] > y0) & (Vq[:, 1] < y1)
                for x, z in np.round(Vq[m][:, [0, 2]] / 3).astype(int).tolist(): cells[side].add((x, z))
        foot = {k: sorted(v) for k, v in cells.items()}
    with open(f'{OUT}/{name}.bin', 'wb') as f: f.write(bytes(blob))
    json.dump({'id': name, 'source': spec['source'], 'parts': parts_out, 'ligands': ligs, 'ions': ions, 'foot': foot, 'cell': 3, 'membrane': spec.get('membrane', True)}, open(f'{OUT}/{name}.json', 'w'), separators=(',', ':'))
    print(name, 'bin', os.path.getsize(f'{OUT}/{name}.bin'), 'json', os.path.getsize(f'{OUT}/{name}.json'))

for name, spec in SPECS.items():
    if ONLY and name not in ONLY: continue
    build(name, spec)
