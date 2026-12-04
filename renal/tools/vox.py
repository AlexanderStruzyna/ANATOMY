# Shared helpers for the voxel close-ups: signed distance pieces, smoothing, marching cubes, decimation.
import numpy as np
from scipy import ndimage as ndi
from skimage import measure
import fast_simplification as fs
def grid(lo, hi, h):
    xs = [np.arange(lo[k], hi[k] + h / 2, h, dtype=np.float32) for k in range(3)]
    X, Y, Z = np.meshgrid(*xs, indexing='ij'); return xs, X, Y, Z
def seg_dist(X, Y, Z, a, b):
    a = np.asarray(a, np.float32); b = np.asarray(b, np.float32); ab = b - a; L2 = float(ab @ ab) or 1e-9
    t = ((X - a[0]) * ab[0] + (Y - a[1]) * ab[1] + (Z - a[2]) * ab[2]) / L2; t = np.clip(t, 0, 1)
    return np.sqrt((X - a[0] - t * ab[0]) ** 2 + (Y - a[1] - t * ab[1]) ** 2 + (Z - a[2] - t * ab[2]) ** 2), t
def poly_tube(X, Y, Z, pts, r0, r1=None, sub=None):
    """inside mask of a tube along a polyline, radius tapering r0 -> r1"""
    r1 = r0 if r1 is None else r1; pts = np.asarray(pts, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; tot = L[-1] or 1
    m = np.zeros(X.shape, bool)
    for i in range(len(pts) - 1):
        lo = np.minimum(pts[i], pts[i + 1]) - max(r0, r1) - 0.1; hi = np.maximum(pts[i], pts[i + 1]) + max(r0, r1) + 0.1
        sl = sub(lo, hi) if sub else (slice(None),) * 3
        d, t = seg_dist(X[sl], Y[sl], Z[sl], pts[i], pts[i + 1]); u = (L[i] + t * (L[i + 1] - L[i])) / tot
        m[sl] |= d < r0 + (r1 - r0) * u
    return m
def mesh(mask, xs, h, sigma=1.0, clip=None, target=6000, level=0.5):
    """mask -> smoothed marching-cubes surface in world units. clip: function(X,Y,Z)->bool keeps where True (sharp cut)."""
    f = ndi.gaussian_filter(mask.astype(np.float32), sigma) if sigma else mask.astype(np.float32)
    if clip is not None: f = np.where(clip, f, 0)
    f = np.pad(f, 1)
    if f.max() < level: return None, None
    v, fc, _, _ = measure.marching_cubes(f, level)
    v = (v - 1) * h + np.array([xs[0][0], xs[1][0], xs[2][0]])
    fc = fc[:, ::-1]   # outward winding
    if len(fc) > target * 1.05:
        v, fc = fs.simplify(v.astype(np.float32), fc.astype(np.int32), target_reduction=1 - target / len(fc))
    return np.asarray(v, float), np.asarray(fc)
def tube_mesh(pts, r, seg=10, cap=True):
    """polyline (n,3) with radii (n,) -> tube vertices/faces (parallel transport frames)"""
    P = np.asarray(pts, float); R = np.broadcast_to(np.asarray(r, float), (len(P),))
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    n0 = np.cross(T[0], [0, 0, 1]); n0 = n0 if np.linalg.norm(n0) > 0.1 else np.cross(T[0], [1, 0, 0]); n0 /= np.linalg.norm(n0)
    V, F = [], []; nn = n0
    for i in range(len(P)):
        nn = nn - T[i] * (nn @ T[i]); nn /= np.linalg.norm(nn) + 1e-9; b = np.cross(T[i], nn)
        for j in range(seg):
            a = 2 * np.pi * j / seg; V.append(P[i] + R[i] * (np.cos(a) * nn + np.sin(a) * b))
    for i in range(len(P) - 1):
        for j in range(seg):
            a = i * seg + j; b2 = i * seg + (j + 1) % seg; c = a + seg; d = b2 + seg; F += [(a, c, b2), (b2, c, d)]
    if cap:
        for i, s in ((0, -1), (len(P) - 1, 1)):
            k = len(V); V.append(P[i] + T[i] * s * R[i] * 0.5)
            for j in range(seg):
                a = i * seg + j; b2 = i * seg + (j + 1) % seg; F.append((k, b2, a) if s < 0 else (k, a, b2))
    return np.array(V), np.array(F)
def smooth_line(p, n=40):
    from scipy.interpolate import splprep, splev
    p = np.asarray(p, float)
    keep = [0] + [i for i in range(1, len(p)) if np.linalg.norm(p[i] - p[i - 1]) > 1e-3]; p = p[keep]
    if len(p) == 1: p = np.vstack([p, p + 1e-3])
    if len(p) < 3: t = np.linspace(0, 1, n)[:, None]; return p[0] * (1 - t) + p[-1] * t
    k = min(3, len(p) - 1); tck, _ = splprep(p.T, s=0, k=k); return np.array(splev(np.linspace(0, 1, n), tck)).T
