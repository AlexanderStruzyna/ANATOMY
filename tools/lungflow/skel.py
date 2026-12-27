# Centerlines of the bronchial tree, pulmonary arteries and pulmonary veins of lungs/lungs.bin, for lungs/flow.js.
# Level sets of the along-the-surface distance from the root give one node per tube cross-section (a Reeb-graph skeleton).
# Run: python3 tools/lungflow/skel.py   (writes lungs/flowpaths.json)
import json, numpy as np, os
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
D = os.path.join(os.path.dirname(__file__), '..', '..', 'lungs')
meta = json.load(open(D + '/meta.json')); buf = open(D + '/lungs.bin', 'rb').read()
P = {}; o = 0
for m in meta:
    n = m['v']; q = np.frombuffer(buf, np.uint16, n * 3, o).reshape(n, 3); o += n * 6; o += (-o) % 4
    lo = np.array(m['lo']); hi = np.array(m['hi']); v = lo + q * (hi - lo) / 65535
    it = np.uint32 if m['w'] else np.uint16; f = np.frombuffer(buf, it, m['t'] * 3, o).reshape(-1, 3); o += f.nbytes; o += (-o) % 4
    a = np.frombuffer(buf, np.uint8, n * m['a'], o).reshape(n, m['a']); o += n * m['a']; o += (-o) % 4
    P[m['id']] = (v, f.astype(np.int64), a, m)
def skel(v, f, lob, roots, h, bridge, clus=0.45, rootr=0.5):
    n = len(v); e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    pr = np.array(sorted(cKDTree(v).query_pairs(bridge)))
    if len(pr): e = np.vstack([e, pr])
    w = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1) + 1e-6
    G = coo_matrix((np.r_[w, w], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    nc, lab = connected_components(G, directed=False)
    src = []
    for c in range(nc):
        ix = np.where(lab == c)[0]
        r = roots(v[ix]); src += list(ix[np.linalg.norm(v[ix] - v[ix[r]], axis=1) < rootr])
    d = dijkstra(G, indices=src, min_only=True); ok = np.isfinite(d); lev = np.where(ok, (d / h).astype(int), -1)
    nodes = []; vnode = np.full(n, -1)
    for L in range(lev.max() + 1):
        ix = np.where(lev == L)[0]
        if not len(ix): continue
        pp = np.array(sorted(cKDTree(v[ix]).query_pairs(clus))).reshape(-1, 2); m_ = len(ix)
        sub = G[ix][:, ix] + coo_matrix((np.ones(len(pp)), (pp[:, 0], pp[:, 1])), shape=(m_, m_)).tocsr(); k, lb = connected_components(sub, directed=False)
        for c in range(k):
            jj = ix[lb == c]; cen = v[jj].mean(0); r = float(np.linalg.norm(v[jj] - cen, axis=1).mean())
            vnode[jj] = len(nodes); nodes.append(dict(p=cen, r=r, lob=int(np.bincount(lob[jj]).argmax()), L=L, par=-1, n=len(jj)))
    # parent = the node one level up that shares a mesh edge
    a, b = e[:, 0], e[:, 1]; na, nb = vnode[a], vnode[b]; good = (na >= 0) & (nb >= 0) & (na != nb)
    for x, y in zip(np.r_[na[good], nb[good]], np.r_[nb[good], na[good]]):
        if nodes[y]['L'] < nodes[x]['L']:
            c = nodes[x]['par']
            if c < 0 or (nodes[y]['L'], nodes[y]['n']) > (nodes[c]['L'], nodes[c]['n']): nodes[x]['par'] = int(y)
    # the model's small outer branches are loose pieces: hang each on the nearest node nearer the root
    P_ = np.array([nd['p'] for nd in nodes]); big = set(c for c in range(nc) if (lab == c).sum() >= 0.06 * n); comp = np.array([lab[np.where(vnode == i)[0][0]] for i in range(len(nodes))])
    depth = np.full(len(nodes), 1e9); kids = {}
    for i, nd in enumerate(nodes): kids.setdefault(nd['par'], []).append(i)
    def setd(i, d0):
        st = [(i, d0)]
        while st:
            j, dd = st.pop(); depth[j] = dd
            for c in kids.get(j, []): st.append((c, dd + float(np.linalg.norm(P_[c] - P_[j]))))
    for i in kids.get(-1, []):
        if comp[i] in big: setd(i, 0.0)
    orph = [i for i in kids.get(-1, []) if comp[i] not in big]; rootp = P_[[i for i in kids[-1] if comp[i] in big][0]]
    orph.sort(key=lambda i: np.linalg.norm(P_[i] - rootp))
    for i in orph:
        done = np.where(depth < 1e8)[0]; dd = np.linalg.norm(P_[done] - P_[i], axis=1); j = done[dd.argmin()]
        if dd.min() > 2.5: continue
        nodes[i]['par'] = int(j); kids.setdefault(int(j), []).append(i); setd(i, depth[j] + float(dd.min()))
    keep = [i for i in range(len(nodes)) if depth[i] < 1e8]; re_ = {o_: k_ for k_, o_ in enumerate(keep)}; re_[-1] = -1
    out_ = []
    for i in keep: nd = nodes[i]; nd['par'] = re_[nd['par']]; out_.append(nd)
    # drop one-node twigs beside a real branch, then smooth along the tree
    for _ in range(2):
        ch = {}
        for i, nd in enumerate(out_): ch.setdefault(nd['par'], []).append(i)
        drop = set(i for i, nd in enumerate(out_) if i not in ch and nd['par'] >= 0 and len(ch[nd['par']]) > 1 and nd['n'] < 0.5 * max(out_[c]['n'] for c in ch[nd['par']]))
        keep = [i for i in range(len(out_)) if i not in drop]; re_ = {o_: k_ for k_, o_ in enumerate(keep)}; re_[-1] = -1
        out_ = [dict(out_[i], par=re_[out_[i]['par']]) for i in keep]
    ch = {}
    for i, nd in enumerate(out_): ch.setdefault(nd['par'], []).append(i)
    for _ in range(4):
        newp = []
        for i, nd in enumerate(out_):
            nb = [out_[c]['p'] for c in ch.get(i, [])] + ([out_[nd['par']]['p']] if nd['par'] >= 0 else [])
            newp.append(nd['p'] if nd['par'] < 0 or i not in ch else 0.5 * nd['p'] + 0.5 * np.mean(nb, 0))
        for nd, p in zip(out_, newp): nd['p'] = p
    return out_
def pack(nodes):
    return dict(p=[round(float(c), 2) for nd in nodes for c in nd['p']], r=[round(nd['r'], 2) for nd in nodes], l=[nd['lob'] for nd in nodes], par=[nd['par'] for nd in nodes])
out = {}
tv, tf, ta, _ = P['FMA7394']; av, af, aa, _ = P['FMA7409']
v = np.vstack([tv, av]); f = np.vstack([tf, af + len(tv)]); lob = np.r_[ta[:, 0], aa[:, 0]]
out['air'] = pack(skel(v, f, lob, lambda x: int(x[:, 1].argmax()), 0.5, 0.3, 0.45, 2.6))
pv_, pf, pa, _ = P['FMA66326']; val = P['FMA7246'][0].mean(0)
out['pa'] = pack(skel(pv_, pf, pa[:, 0], lambda x: int(np.linalg.norm(x - val, axis=1).argmin()), 0.5, 0.25, 0.45, 1.6))
vv, vf, va, _ = P['FMA66643']; la = np.array([1.2, 2.0, -2.2])
out['pv'] = pack(skel(vv, vf, va[:, 0], lambda x: int(np.linalg.norm(x - la, axis=1).argmin()), 0.5, 0.25))
for k in out:
    par = np.array(out[k]['par']); print(k, len(par), 'nodes', int((par < 0).sum()), 'roots', len(set(range(len(par))) - set(par.tolist())), 'tips')
json.dump(out, open(D + '/flowpaths.json', 'w'), separators=(',', ':'))
print(os.path.getsize(D + '/flowpaths.json'))
