# Lays the fibers of every muscle along its real bundles, and measures for every shape how deep each point lies in a groove or hollow
# (called by build.mjs, which also packs the results into /fine).
#   python3 tools/fine/fibers.py <BodyParts3D folder> <work folder> [ids ...]          needs numpy and scipy, about 4 minutes on 4 cores
# The original scans carry the bundles as a fine relief on the surface. The relief changes across a bundle and hardly along it, so
# the direction in which the surface normals change least is the direction of the fibers. Where there is no relief (tendons, thin face
# muscles) the course that real3d.js knows for the muscle fills in. Then two numbers are laid over the surface, both in cm:
#   c  counts across the fibers: every fiber keeps its number from end to end (a muscle picture painted by c and s follows it exactly)
#   s  counts along them
# A muscle is a closed body, so a flat picture does not fit around it without a tear. Both numbers therefore may turn back like folded
# paper: c grows from one edge of the muscle to the other and shrinks again on the back; in a feathered muscle (rectus femoris) the
# fold lies exactly on the middle seam, where the real fibers meet in a V.
# In: <id>.fib from build.mjs (detailed shape, and for a muscle the known course on the light shape).
# Out: <id>.lay (c and s of every point) and <id>.dep (depth of every point, 0 ridge to 63 groove, and 256 times how close the fibers run).
import os, sys, json, time
for k in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS'): os.environ[k] = '1'
import numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import connected_components
FINE, WIDE = 0.35, 0.45                    # cm: what is finer than this is relief, and how far neighboring bundles agree on a direction
CLEAR = 0.6                                # relief (change of the normal per cm) from which on it is trusted
KNOWN = 0.02                               # weight of the known course against clear relief
HOLD, SPACE = 30.0, 0.15                   # how much more a fiber's course counts than even spacing; evenness of s across the fibers
VOTE, ROUNDS = 10, 6                       # triangles around that decide together which way a number counts (one clean fold instead of many small ones)
STEP_C, STEP_S = 0.01, 0.02                # cm per unit in the file
DEEP, GROOVE = 0.018, 0.25                 # cm: depth and width of a groove between bundles that is fully dark; what is wider than FINE is the shape of the muscle and no groove
HOLLOW, EDGE = 0.06, 0.15                  # the same for everything that is not muscle: hollows and edges of any width

def unit(a): return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)
def read_stl(path, seen=None):             # the original, corners joined, in the simulators' space (cm); of the skin only what can be seen
    b = np.fromfile(path, np.uint8); n = int(b[80:84].view(np.uint32)[0]); r = b[84:84 + n * 50].reshape(n, 50)[:, 12:48].copy().view(np.float32).reshape(-1, 3)
    if seen is not None: r = r.reshape(n, 9)[seen[:n] > 0].reshape(-1, 3)
    p, i = np.unique(r, axis=0, return_inverse=True); f = i.reshape(-1, 3); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; p = p.astype(float); return np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1) * 0.1, f
def read_fib(path):
    b = open(path, 'rb').read(); nv, nt, nl = np.frombuffer(b, np.uint32, 3); o = 12; v = np.frombuffer(b, np.float32, nv * 3, o).reshape(-1, 3).astype(float); o += nv * 12; f = np.frombuffer(b, np.uint32, nt * 3, o).reshape(-1, 3).astype(np.int64); o += nt * 12; return v, f, np.frombuffer(b, np.float32, nl * 6, o).reshape(-1, 6).astype(float)
def tris(v, f):                            # area, normal and the three gradients of every triangle
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; N = np.cross(b - a, c - a); A2 = np.linalg.norm(N, axis=1) + 1e-14; n = N / A2[:, None]; return A2 / 2, n, [np.cross(n, c - b) / A2[:, None], np.cross(n, a - c) / A2[:, None], np.cross(n, b - a) / A2[:, None]]
def normals(v, f):                         # every triangle counts by its angle at the point
    A, n, _ = tris(v, f); N = np.zeros_like(v)
    for k in range(3): e = unit(v[f[:, (k + 1) % 3]] - v[f[:, k]]); g = unit(v[f[:, (k + 2) % 3]] - v[f[:, k]]); w = np.arccos(np.clip((e * g).sum(1), -1, 1)); [np.add.at(N[:, j], f[:, k], n[:, j] * w) for j in range(3)]
    return unit(N)
def laplace(v, f):
    n = len(v); I = []; J = []; W = []; A2 = 2 * tris(v, f)[0]
    for i, j, k in ((0, 1, 2), (1, 2, 0), (2, 0, 1)): x = v[f[:, i]] - v[f[:, k]]; y = v[f[:, j]] - v[f[:, k]]; ct = np.clip((x * y).sum(1) / A2, 0.02, 20) * 0.5; I += [f[:, i], f[:, j]]; J += [f[:, j], f[:, i]]; W += [ct, ct]
    K = sp.csr_matrix((np.concatenate(W), (np.concatenate(I), np.concatenate(J))), (n, n)); return sp.diags(np.asarray(K.sum(1)).ravel()) - K, np.bincount(f.ravel(), np.repeat(A2 / 6, 3), n) + 1e-9
def iron(L, M, r): return sl.factorized((sp.diags(M) + r ** 2 / 2 * L).tocsc())             # evens out what is finer than r cm
def hollow(v, f):                          # how deep every point lies: the surface is ironed flat, and what a point moves by outward is its depth
    L, M = laplace(v, f); S = iron(L, M, 0.3); h = ((np.stack([S(M * v[:, k]) for k in range(3)], 1) - v) * normals(v, f)).sum(1); return np.where(h > 0, h / HOLLOW, h / EDGE)
def direction(v, f, known):                # of the fibers at every point of the original, and how deep the point lies between its bundles
    A, fn, g = tris(v, f); L, M = laplace(v, f); n = normals(v, f); three = range(3)
    S = iron(L, M, FINE); S2 = iron(L, M, GROOVE); h = ((np.stack([S2(M * v[:, k]) for k in three], 1) - v) * n).sum(1); h = np.tanh(1.1 * (h - S(M * h)) / DEEP); ns = unit(np.stack([S(M * n[:, k]) for k in three], 1))
    grad = lambda q: [sum(g[i] * q[f[:, i], k][:, None] for i in three) for k in three]
    G = sum(np.einsum('ij,ik->ijk', x, x) for x in grad(n - ns)); E = np.trace(G, axis1=1, axis2=2); bend = sum((x * x).sum(1) for x in grad(ns))          # edges of the muscle are no bundles
    w = E / (E + CLEAR ** 2) * np.exp(-bend * 0.09) * A / 3; G = G / (E[:, None, None] + 1e-9); put = lambda x: np.bincount(f.ravel(), np.repeat(x, 3), len(v))
    d = unit(known); trust = KNOWN * M * (np.linalg.norm(known, axis=1) > 0.5); Y = {}; T = sl.factorized((sp.diags(put(w) + trust + 1e-6 * M) + WIDE ** 2 / 2 * L).tocsc())
    for i in three:
        for j in range(i, 3): Y[i, j] = Y[j, i] = T(put(G[:, i, j] * w) + trust * ((i == j) - d[:, i] * d[:, j]))
    Y = np.stack([np.stack([Y[i, j] for j in three], 1) for i in three], 1); t1 = unit(np.cross(ns, np.where(np.abs(ns[:, :1]) < 0.6, [[1., 0, 0]], [[0, 1., 0]]))); t2 = np.cross(ns, t1)
    a, b, c = (np.einsum('ij,ijk,ik->i', x, Y, y) for x, y in ((t1, t1), (t1, t2), (t2, t2))); th = 0.5 * np.arctan2(2 * b, a - c) + np.pi / 2
    return t1 * np.cos(th)[:, None] + t2 * np.sin(th)[:, None], np.sqrt((a - c) ** 2 + 4 * b * b) / (a + c + 1e-9), float((put(w)).sum() / M.sum()), h
def lay(v, f, d):
    nv = len(v); A, n, g = tris(v, f); d0 = d[f[:, 0]]; q = d0.copy()
    for k in (1, 2): e = d[f[:, k]]; q += e * np.where((e * d0).sum(1) < 0, -1, 1)[:, None]
    a = unit(q - (q * n).sum(1)[:, None] * n); t = np.cross(n, a); W = sp.diags(A); r = np.repeat(np.arange(len(f)), 3)
    D = lambda x: sp.csr_matrix((np.stack([(g[k] * x).sum(1) for k in range(3)], 1).ravel(), (r, f.ravel())), (len(f), nv))
    Da, Dt = D(a), D(t); Ka = (Da.T @ W @ Da).tocsr(); Kt = (Dt.T @ W @ Dt).tocsr(); M = np.bincount(f.ravel(), np.repeat(A / 3, 3), nv) + 1e-12
    down = sp.csr_matrix((np.full(len(f) * 3, 1 / 3.), (r, f.ravel())), (len(f), nv)); up = sp.diags(1 / M) @ (down.T @ W)          # from the points to the triangles, and back
    nc, lab = connected_components(sp.csr_matrix((np.ones(len(f) * 3), (f.ravel(), np.roll(f, 1, axis=1).ravel())), (nv, nv)), directed=False); out = np.zeros((nv, 2)); close = np.zeros(nv); info = []
    for p in np.unique(lab[f[:, 0]]):                       # every loose piece by itself
        ix = np.where(lab == p)[0]
        if len(ix) < 12: continue
        T = np.where(lab[f[:, 0]] == p)[0]; ka, kt = (K[ix][:, ix].tocsc() for K in (Ka, Kt)); da, dt = Da[T][:, ix], Dt[T][:, ix]; m = M[ix]; mm = sp.diags(m); At = A[T]; around = (down[T][:, ix] @ up[ix][:, T]).tocsr()
        def smoothest(K): w, x = sl.eigsh(K, k=2, M=mm, sigma=-1e-3 * np.pi ** 2 / m.sum(), which='LM', tol=1e-4, v0=np.ones(len(ix)) + 0.1 * np.sin(np.arange(len(ix)))); return x[:, np.argmax(w)]        # that is not the same everywhere
        def even(K, G, x, to):                              # the same with steps of 1 per cm, whichever way it counts
            lu = sl.splu((K + 1e-8 * mm).tocsc())
            for r in range(ROUNDS):
                h = G @ x; h = h / np.sqrt(h * h + (0.25 * np.median(np.abs(h)) * 0.3 ** r + 1e-9) ** 2); X = h[:, None] * to
                for _ in range(VOTE): X = around @ X
                x = lu.solve(np.asarray(G.T @ (At * np.sign((X * to).sum(1)))).ravel()); x = x - (x * m).sum() / m.sum()
            return x
        c = even(ka * HOLD + kt, dt, smoothest(ka * 300 + kt), t[T]); s = even(kt * SPACE + ka, da, smoothest(kt * 30 + ka), a[T])
        ct = np.abs(dt @ c); ca = np.abs(da @ c); mid = lambda x, q: float(np.interp(q, np.cumsum(At[np.argsort(x)]) / At.sum(), np.sort(x))); k = 1 / max(mid(ct, 0.5), 0.2); out[ix, 0] = c * k; out[ix, 1] = s
        e = np.clip(np.log2(np.sqrt(ct * ct + ca * ca) * k + 1e-3), -3, 2)       # how fast c grows: in a fan or toward a tendon the fibers draw together
        for _ in range(8): e = around @ e
        close[ix] = up[ix][:, T] @ e
        info.append((float(At.sum()), mid(np.degrees(np.arctan2(ca, ct + 1e-9)), 0.5), mid(np.degrees(np.arctan2(ca, ct + 1e-9)), 0.9), mid(ct * k, 0.05), mid(ct * k, 0.95)))
    return out, close, max(info) if info else None
def one(job):
    src, tmp, i = job; t0 = time.time(); stl = os.path.join(src, 'assets/BodyParts3D_data/stl', i + '.stl'); at = lambda e: os.path.join(tmp, i + e); fam = json.load(open(at('.json')))['fam']; v, f, L = read_fib(at('.fib'))
    v0, f0 = read_stl(stl, np.fromfile(os.path.join(tmp, 'outer.bin'), np.uint8) if fam == 'skin' else None); close = np.zeros(len(v)); r = None; far, j = cKDTree(v0).query(v)
    if fam != 'muscle': h = np.where(far < 0.01, hollow(v0, f0)[j], 0)
    else:
        known = L[cKDTree(L[:, :3]).query(v0)[1], 3:] if len(L) else np.zeros_like(v0); d, clear, relief, h = direction(v0, f0, known); h = h[j] * np.clip(1 - far / 0.01, 0, 1)
        used = np.linalg.norm(known, axis=1) > 0.5; turn = np.degrees(np.arccos(np.clip(np.abs((d * unit(known)).sum(1)), 0, 1)))[used] if used.any() else np.zeros(1); q, close, info = lay(v, f, d[j])
        np.clip(np.round(q / [STEP_C, STEP_S]), -32767, 32767).astype(np.int16).tofile(at('.lay'))
        r = dict(id=i, points=len(v), relief=round(relief, 2), clear=round(float(np.mean(clear)), 2), off_known=round(float(np.median(turn)), 1), area=info and round(info[0]), off=info and [round(x, 1) for x in info[1:3]], step=info and [round(x, 2) for x in info[3:]], s=round(time.time() - t0, 1))
    (np.round(np.clip(h, -1, 1) * 31.5 + 31.5).astype(np.uint16) + 256 * np.round((np.clip(close, -3, 2) + 3) * 6.2).astype(np.uint16)).tofile(at('.dep')); return r
if __name__ == '__main__':
    from multiprocessing import Pool
    src, tmp = sys.argv[1:3]; ids = sys.argv[3:] or [x[:-4] for x in os.listdir(tmp) if x.endswith('.fib')]; ids.sort(key=lambda i: -os.path.getsize(os.path.join(src, 'assets/BodyParts3D_data/stl', i + '.stl'))); R = []
    with Pool(int(os.environ.get('JOBS', 4))) as P:
        for r in P.imap_unordered(one, [(src, tmp, i) for i in ids]): r and R.append(r)
    json.dump(R, open(os.path.join(tmp, 'fibers.json'), 'w'), indent=0); print('fibers of', len(R), 'muscles; off their bundles by (degrees, typical and worst tenth)', round(float(np.median([r['off'][0] for r in R if r['off']])), 1), round(float(np.median([r['off'][1] for r in R if r['off']])), 1))
