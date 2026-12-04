# Centre lines of BodyParts3D vessel meshes: geodesic path between the two farthest points, then pulled to the
# middle of the tube by repeated slicing. Returns points (proximal end first if a hint point is given) and radii.
import numpy as np, trimesh, scipy.sparse as sp, scipy.sparse.csgraph as cg
from scipy.spatial import cKDTree
def tr(v): v = np.asarray(v, float); return np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1) * 0.1
def far_pair(v):
    c = v.mean(0); a = np.argmax(((v - c) ** 2).sum(1)); b = np.argmax(((v - v[a]) ** 2).sum(1)); a = np.argmax(((v - v[b]) ** 2).sum(1)); return a, b
def geo(m, v, a, b):
    e = m.edges_unique; w = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1); n = len(v)
    G = sp.coo_matrix((np.r_[w, w], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    d, pr = cg.dijkstra(G, indices=a, return_predecessors=True); path = [b]
    while path[-1] != a and pr[path[-1]] >= 0: path.append(pr[path[-1]])
    return v[path[::-1]]
def resample(p, step):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; n = max(3, int(d[-1] / step) + 1)
    t = np.linspace(0, d[-1], n); return np.stack([np.interp(t, d, p[:, k]) for k in range(3)], 1)
def smooth(p, k=2):
    q = p.copy()
    for _ in range(k): q[1:-1] = 0.25 * q[:-2] + 0.5 * q[1:-1] + 0.25 * q[2:]
    return q
def centre(v, p, it=8, step=0.6):
    kd = cKDTree(v); p = resample(p, step)
    for _ in range(it):
        T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
        q = p.copy()
        for i in range(len(p)):
            idx = kd.query_ball_point(p[i], 3.5)
            if not idx: continue
            w = v[idx]; dd = (w - p[i]) @ T[i]; s = w[np.abs(dd) < step * 0.75]
            if len(s) >= 6: q[i] = s.mean(0) - ((s.mean(0) - p[i]) @ T[i]) * T[i]
        q[0], q[-1] = p[0], p[-1]
        p = resample(smooth(q, 2), step)
    # radius: median distance from slice vertices to the line
    T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; r = []
    for i in range(len(p)):
        idx = kd.query_ball_point(p[i], 3.5); w = v[idx] if idx else v[:1]
        dd = (w - p[i]) @ T[i]; s = w[np.abs(dd) < step]
        r.append(np.median(np.linalg.norm(s - p[i], axis=1)) if len(s) >= 4 else np.nan)
    r = np.array(r); ok = ~np.isnan(r); r = np.interp(np.arange(len(r)), np.where(ok)[0], r[ok]) if ok.any() else np.full(len(r), 0.3)
    # the ends are open stumps: pull the end points inward to the end slice centroid
    return p, smooth(r[:, None], 3)[:, 0]
def line(path, hint=None, it=8, step=0.6):
    m = trimesh.load(path, process=True); v = tr(m.vertices); a, b = far_pair(v)
    if hint is not None and np.linalg.norm(v[b] - hint) < np.linalg.norm(v[a] - hint): a, b = b, a
    p, r = centre(v, geo(m, v, a, b), it, step)
    return p, r, m, v
