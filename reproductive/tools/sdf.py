# Small signed-distance toolkit: organs are written as unions of ellipsoids and tubes along curves, blended smoothly,
# then meshed with marching cubes, smoothed and decimated. Units: cm, viewer frame (y up, +z anterior, subject's left = +x).
import numpy as np, trimesh, fast_simplification as fs
from skimage.measure import marching_cubes

def nrm(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)
def frame(axis, side=(1, 0, 0)):
    """Orthonormal frame: a = axis, x = side made perpendicular, n = a x x."""
    a = nrm(axis); x = np.asarray(side, float); x = nrm(x - (x @ a) * a); n = np.cross(a, x); return a, x, n

def ell(P, c, r, axes=None):
    """Ellipsoid SDF (good approximation). r = radii along axes (default world x, y, z)."""
    q = P - np.asarray(c, float)
    if axes is not None: q = np.stack([q @ np.asarray(ax, float) for ax in axes], -1)
    r = np.asarray(r, float); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1)
    return k0 * (k0 - 1) / (k1 + 1e-9)

def tube(P, pts, rad, flat=None, side=(1, 0, 0)):
    """Distance to a tube along a polyline with radius per point. flat = (wide, thin) multipliers of the radius along
    'side' and the third axis, for flattened tubes (vagina, ligaments)."""
    pts = np.asarray(pts, float); rad = np.broadcast_to(np.asarray(rad, float), (len(pts),))
    best = np.full(len(P), 1e9)
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]; ab = b - a; L2 = ab @ ab + 1e-12
        t = np.clip(((P - a) @ ab) / L2, 0, 1); proj = a + t[:, None] * ab; r = rad[i] + (rad[i + 1] - rad[i]) * t
        d = P - proj
        if flat is None: dist = np.linalg.norm(d, axis=1) - r
        else:
            _, x, n = frame(ab, side); dx = d @ x; dn = d @ n; w, th = flat
            A = r * w; B = r * th; k0 = np.sqrt((dx / A) ** 2 + (dn / B) ** 2); k1 = np.sqrt((dx / A ** 2) ** 2 + (dn / B ** 2) ** 2) + 1e-9
            e = k0 * (k0 - 1) / k1; da = np.abs(d @ nrm(ab))
            dist = np.where(da < 1e-5, e, np.where(e > 0, np.sqrt(e ** 2 + da ** 2), np.maximum(e, da)))
        best = np.minimum(best, dist)
    return best

def smin(a, b, k=0.3):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k=0.2): return -smin(-a, -b, k)
def sub(a, b, k=0.0): return np.maximum(a, -b) if k <= 0 else smax(a, -b, k)

def catmull(pts, n=8):
    """Smooth a control polyline (Catmull-Rom), n samples per span."""
    p = np.asarray(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(p[-2]); return np.array(out)
def interp_r(r, n_out):
    r = np.asarray(r, float); return np.interp(np.linspace(0, 1, n_out), np.linspace(0, 1, len(r)), r)

def noise(P, amp=0.05, f=2.3, seed=0):
    rng = np.random.RandomState(seed); s = np.zeros(len(P))
    for _ in range(4):
        k = rng.randn(3) * f; ph = rng.rand() * 6.28; s += np.sin(P @ k + ph)
    return s * amp / 4

def taubin(v, e, it, lam=0.5, mu=-0.53):
    import scipy.sparse as sp
    n = len(v); A = sp.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    deg = np.asarray(A.sum(1)).ravel(); deg[deg == 0] = 1
    for _ in range(it):
        for k in (lam, mu): v = v + k * (A @ v / deg[:, None] - v)
    return v

def mesh(fn, lo, hi, h=0.12, tgt=4000, smooth=8):
    lo = np.asarray(lo, float) - 2 * h; hi = np.asarray(hi, float) + 2 * h
    xs = [np.arange(lo[i], hi[i] + h, h) for i in range(3)]
    G = np.stack(np.meshgrid(*xs, indexing='ij'), -1).reshape(-1, 3)
    d = np.empty(len(G))
    for i in range(0, len(G), 400000): d[i:i + 400000] = fn(G[i:i + 400000])
    d = d.reshape(len(xs[0]), len(xs[1]), len(xs[2]))
    if d.min() >= 0: raise Exception('empty shape')
    v, f, _, _ = marching_cubes(d, 0, spacing=(h, h, h)); v += lo
    m = trimesh.Trimesh(v, f, process=True)
    if smooth: m.vertices = taubin(np.asarray(m.vertices), np.asarray(m.edges_unique), smooth)
    v, f = np.asarray(m.vertices, np.float32), np.asarray(m.faces, np.int32)
    if len(f) > tgt * 1.05:
        v2, f2 = fs.simplify(v, f, target_reduction=1 - tgt / len(f))
        lo0, hi0 = v.min(0), v.max(0)
        if (np.asarray(v2).min(0) >= lo0 - 0.3).all() and (np.asarray(v2).max(0) <= hi0 + 0.3).all(): v, f = v2, f2
    return np.asarray(v, float), np.asarray(f)

def bbox_pts(pts, pad):
    p = np.asarray(pts, float); return p.min(0) - pad, p.max(0) + pad

def sheet(T, B, nu=24, nv=10, bulge=(0, 0, 0), thick=0.06):
    """Thin double-layer sheet between a top curve T and bottom curve B (lists of points, resampled), bulging by
    'bulge' in the middle. Returns closed-ish mesh (two offset faces + rim)."""
    T = np.asarray(T, float); B = np.asarray(B, float)
    def rs(C):
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; t = np.linspace(0, d[-1], nu)
        return np.stack([np.interp(t, d, C[:, k]) for k in range(3)], 1)
    T, B = rs(T), rs(B); V = []
    for j in range(nv):
        s = j / (nv - 1); row = T * (1 - s) + B * s
        w = np.sin(np.pi * s) * np.sin(np.pi * np.linspace(0, 1, nu)); row = row + w[:, None] * np.asarray(bulge, float)
        V.append(row)
    V = np.array(V)   # nv x nu x 3
    du = np.gradient(V, axis=1); dv = np.gradient(V, axis=0); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9
    A = (V + N * thick / 2).reshape(-1, 3); Bv = (V - N * thick / 2).reshape(-1, 3); verts = np.vstack([A, Bv]); off = len(A)
    F = []
    for j in range(nv - 1):
        for i in range(nu - 1):
            a, b, c, d = j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i
            F += [[a, b, c], [a, c, d], [off + a, off + c, off + b], [off + a, off + d, off + c]]
    return verts, np.array(F)
