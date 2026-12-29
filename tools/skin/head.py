"""What the skin of the simulators lacks on the head, taken from the original body scans (BodyParts3D, CC BY-SA 2.1 JP):
ears, the hair line, brows; and lashes, lips, the redder and the darker places of a face, set on the surface of the scan.
Run: python3 tools/skin/head.py <folder with the original .stl files>
Writes  fine/head.bin   ears, scalp (where hair grows, how long, which way), brow and lash hairs, nails, and where the skin of
                        the body is redder or browner (gzip; read by head3d.js)
        tex/face.webp   left half: the face seen from the front, 16 cm wide around (0, 149): red = lips, green = blood
                        (gray = as the rest of the skin, more = redder), blue = darker places (beard shadow, lid line, nostrils)
                        right half: the scalp laid flat from the crown (stereographic): red = hair
        tex/eye.webp    iris, pupil and the white of the eye, 60 degrees around the direction of gaze
Needs numpy, scipy, trimesh with embree, fast_simplification, Pillow. Units: centimeters, x to the left, y up, z to the front."""
import sys, os, gzip, json
import numpy as np, trimesh, fast_simplification as fs
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as blur, map_coordinates
from scipy.spatial import cKDTree
from trimesh.ray.ray_pyembree import RayMeshIntersector

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
rng = np.random.default_rng(7)
unit = lambda a: a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def stl(folder, name, ymin=None):
    b = open(os.path.join(folder, name + '.stl'), 'rb').read(); n = int.from_bytes(b[80:84], 'little')
    a = np.frombuffer(b[84:84 + 50 * n], dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]))['v'].astype(float)
    t = np.stack([a[..., 0], a[..., 2], -a[..., 1]], -1) * 0.1
    if ymin is not None: t = t[(t[..., 1] > ymin).all(1)]
    v, k = np.unique(np.round(t.reshape(-1, 3), 5), axis=0, return_inverse=True); f = k.reshape(-1, 3)
    return trimesh.Trimesh(v, f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])], process=False)

class Surface:
    def __init__(self, m): self.m = m; self.r = RayMeshIntersector(m); self.vn = m.vertex_normals
    def hit(self, o, d):
        """first hit along rays: place, normal (turned against the ray), and whether there was one"""
        o, d = np.asarray(o, float), np.broadcast_to(np.asarray(d, float), np.shape(o)); t = self.r.intersects_first(o, d); ok = t >= 0
        T = self.m.vertices[self.m.faces[t[ok]]]; fn = self.m.face_normals[t[ok]]; k = ((T[:, 0] - o[ok]) * fn).sum(1) / (fn * d[ok]).sum(1)
        P = np.full(o.shape, np.nan); N = P.copy(); P[ok] = o[ok] + d[ok] * k[:, None]
        bc = np.clip(trimesh.triangles.points_to_barycentric(T, P[ok]), 0, 1); n = unit((self.vn[self.m.faces[t[ok]]] * bc[..., None]).sum(1))
        N[ok] = n * -np.sign((n * d[ok]).sum(1))[:, None]; return P, N, ok
    def front(self, x, y):
        x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); return self.hit(np.stack([x.ravel(), y.ravel(), np.full(x.size, 60.0)], 1), [0, 0, -1.0])

def noise(shape, size, seed):
    """soft random clouds, about `size` points wide, mean 0, spread 1"""
    a = blur(np.random.default_rng(seed).standard_normal(shape), size, mode='wrap'); return a / a.std()

# ---------------------------------------------------------------- ears
def ears(E, S):
    v, f = fs.simplify(E.vertices.astype(np.float32), E.faces.astype(np.int32), target_count=9000, agg=3); v = v.astype(float)
    k = cKDTree(E.vertices).query(v)[1]; n = E.vertex_normals[k]
    m = trimesh.Trimesh(v, f, process=False)
    if (m.vertex_normals * n).sum(1).mean() < 0: f = f[:, ::-1]
    # how enclosed each point is: rays into the half space over it, against the ear and the head
    both = trimesh.util.concatenate([E, S.m]); R = RayMeshIntersector(both); q = 96; i = np.arange(q) + 0.5
    a, z = i * 2.399963, np.sqrt(1 - i / q); r = np.sqrt(1 - z * z); D = np.stack([r * np.cos(a), r * np.sin(a), z], 1)
    t = unit(np.cross(n, np.where(np.abs(n[:, :1]) < 0.8, [[1.0, 0, 0]], [[0, 1.0, 0]]))); b = np.cross(n, t)
    d = (D[None, :, :1] * t[:, None] + D[None, :, 1:2] * b[:, None] + D[None, :, 2:] * n[:, None]).reshape(-1, 3); o = np.repeat(v + n * 0.012, q, 0)
    open_ = 1 - R.intersects_any(o, d).reshape(-1, q).mean(1)
    depth = np.clip((0.62 - open_) / 0.42, -1, 1)
    c, w = v[f].mean(1), trimesh.Trimesh(v, f, process=False).face_normals; O = Surface(E); q = [np.nan_to_num(np.linalg.norm(O.hit(c - w * 0.2 * g, w * g)[0] - c, axis=1), nan=9) for g in (1, -1)]; dist = np.percentile(np.minimum(*q), 99.5)
    print('ears', len(v), 'points', len(f), 'triangles, off by', dist.round(4), 'cm at most')
    return v, n, f, depth

# ---------------------------------------------------------------- scalp
C = np.array([0, 156.0, 8.0])                                               # middle of the head: from here the skull is seen as a globe
CROWN = np.array([0.9, 163.3, 3.4])
def flat(d): return d[..., [0, 2]] / (1 + d[..., 1:2] + 1e-6) / 2.5          # the globe laid flat from the crown, within -1 .. 1 down to 43 degrees below the ears

def near(P, d): return (np.nan_to_num(P - C) * d).sum(1) > 5                    # the ray met the near side of the head, not the far one from within (through the open neck)

def scalp(S, H):
    """how much of each direction carries hair: where the sculpted hair of the scan covers the skin, with a softened edge"""
    g = trimesh.creation.icosphere(subdivisions=6); d = np.asarray(g.vertices); P, N, ok = S.hit(C + d * 40, -d); Q, _, ok2 = H.hit(C + d * 40, -d)
    th = np.where(ok & ok2, (np.nan_to_num(Q - P) * d).sum(1), 0); m = ((th > 0.05) & near(P, d)).astype(float); x, y, z = np.nan_to_num(P).T
    m *= np.where(z < 6.5, y > 146.7 + 0.10 * np.abs(x) + 0.5 * np.exp(-(x / 0.9) ** 2) + 1.05 * np.maximum(0, z - 2.6), y > 150.4)      # the sculpted hair runs on down the neck: the hair ends at the nape, rises behind the ears, and stops before them at half their height
    e = g.edges_unique; deg = np.bincount(e.ravel(), minlength=len(d))
    def soft(x, n):
        for _ in range(n): s = np.bincount(e[:, 0], x[e[:, 1]], len(d)) + np.bincount(e[:, 1], x[e[:, 0]], len(d)); x = x * 0.5 + s / deg * 0.5
        return x
    return g, soft(m, 14)                                                    # about half a centimeter

def hairs_of(S, dens_dir, dens):
    """a light, even mesh of the hairy skin with the length of the hair and the way it is combed"""
    g = trimesh.creation.icosphere(subdivisions=4); d = np.asarray(g.vertices); P, N, ok = S.hit(C + d * 40, -d)
    D = dens[cKDTree(dens_dir).query(d)[1]]; keep = (D[g.faces].max(1) > 0.12) & (ok & near(P, d) & (np.nan_to_num(P[:, 1]) > 145.6))[g.faces].all(1); f = np.asarray(g.faces)[keep]
    k = np.unique(f); r = np.zeros(len(d), int); r[k] = np.arange(len(k)); P, N, D, f = P[k], N[k], D[k], r[f]
    a = P - CROWN; a -= (a * N).sum(1)[:, None] * N; far = np.linalg.norm(a, axis=1); a = unit(a)
    a = unit(a + np.cross(N, a) * (0.9 * np.exp(-(far / 2.2) ** 2) + 0.12)[:, None])                      # the whorl at the crown
    front = smooth(9.5, 14.5, P[:, 2]) * smooth(155, 160, P[:, 1]); s = np.array([-0.35, 0.05, 0.6]); s = s - (s * N).sum(1)[:, None] * N
    a = unit(a + s * front[:, None])                                                                      # the front is combed a little to the right side
    low = smooth(161.5, 154.0, P[:, 1]); L = 1.75 * (1 - low) + 0.62 * low; L *= 1 - 0.45 * smooth(151.5, 147.0, P[:, 1])
    L *= 0.35 + 0.65 * smooth(0.25, 0.85, D)
    return P, N, a, L, D, f

# ---------------------------------------------------------------- brows and lashes: every hair as four points
def curve(p, t, n, L, lift0, lift1, bend=None):
    """from the skin p, along t, rising by lift0 (radians) at the root and lift1 at the tip"""
    out = [p]; q = p.copy()
    for k in range(3):
        a = lift0 + (lift1 - lift0) * (k + 0.5) / 3; w = t * np.cos(a)[:, None] + n * np.sin(a)[:, None]
        if bend is not None: w = unit(w + bend * ((k + 0.5) / 3)); 
        q = q + w * (L / 3)[:, None]; out.append(q)
    return np.stack(out, 1)

def brows(S, B):
    v = B.vertices; H = []
    for s in (-1, 1):
        w = v[v[:, 0] * s > 0]; x0, x1 = np.percentile(np.abs(w[:, 0]), [0.5, 99.5]); T = cKDTree(w[:, :2])
        n = 820; x = rng.uniform(x0 - 0.1, x1 + 0.1, n); y = rng.uniform(w[:, 1].min() - 0.1, w[:, 1].max() + 0.1, n)
        d = T.query(np.stack([x * s, y], 1))[0]; u = (x - x0) / (x1 - x0)                                  # u: 0 near the nose, 1 toward the temple
        ok = (d < 0.09 + 0.05 * rng.random(n)) & (rng.random(n) < 0.95 * smooth(-0.05, 0.16, u) * (1 - 0.35 * smooth(0.6, 1.0, u)) + 0.05); x, y, u = x[ok], y[ok], u[ok]
        # the middle line of the brow, to comb the upper hairs down and the lower ones up toward it
        bins = np.linspace(x0, x1, 14); mid = np.array([np.median(w[(np.abs(w[:, 0]) >= a - 0.25) & (np.abs(w[:, 0]) <= a + 0.25), 1]) for a in bins]); h = y - np.interp(x, bins, mid)
        P, N, hit = S.front(x * s, y); P, N, u, h = P[hit], N[hit], u[hit], h[hit]; m = len(P)
        up = np.interp(u, [0, 0.12, 0.35, 0.7, 1], [1.5, 0.95, 0.35, -0.05, -0.35]) - h * 1.5 + rng.normal(0, 0.16, m)      # rise of a hair: almost upright near the nose, flat along the arch, down at the end
        t = np.stack([np.full(m, 1.0 * s), up, np.zeros(m)], 1); t = unit(t - (t * N).sum(1)[:, None] * N)
        L = (0.62 + 0.30 * np.sin(np.pi * np.clip(u, 0, 1) * 0.8)) * rng.uniform(0.7, 1.15, m)
        H.append(curve(P - N * 0.02, t, N, L, rng.uniform(0.28, 0.5, m), rng.uniform(-0.05, 0.12, m)))
    return np.concatenate(H)

UPPER = [(-4.42, 152.82), (-4.1, 153.05), (-3.8, 153.15), (-3.4, 153.23), (-3.0, 153.24), (-2.6, 153.2), (-2.3, 153.1), (-2.0, 152.94), (-1.8, 152.78)]
LOWER = [(-4.3, 152.62), (-4.0, 152.33), (-3.6, 152.12), (-3.2, 152.03), (-2.8, 152.05), (-2.4, 152.16), (-2.05, 152.35)]
def along(poly, n, jitter):
    p = np.array(poly); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); s /= s[-1]; t = np.sort(np.clip((np.arange(n) + 0.5) / n + rng.normal(0, jitter, n), 0, 1))
    return np.stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])], 1), t

def lashes(S, mirror):
    H = []
    for s in (-1, 1):
        for poly, n, len0, up in ((UPPER, 128, 0.80, 1), (LOWER, 58, 0.34, -1)):
            q, t = along(poly, n, 0.004); q = q.copy()
            if s > 0: q[:, 0] = mirror - q[:, 0]
            q[:, 1] += rng.normal(0, 0.018, n) + (0.02 if up > 0 else 0.05); P, N, ok = S.front(q[:, 0], q[:, 1]); P, t = P[ok], t[ok]; n = len(P)
            mid = np.median(P, 0); side = (P[:, 0] - mid[0]) / 1.4                                          # they fan out from the middle of the lid
            d = unit(np.stack([side * 0.75 + rng.normal(0, 0.13, n), np.full(n, -0.12 if up > 0 else -0.30) + rng.normal(0, 0.09, n), np.ones(n)], 1))
            L = len0 * np.interp(t, [0, 0.12, 0.6, 1], [0.8, 1.05, 1.0, 0.62]) * rng.uniform(0.62, 1.1, n)
            bend = np.zeros((n, 3)); bend[:, 1] = (1.15 if up > 0 else -0.35)
            p = [P - d * 0.03]; w = p[0]
            for k in range(3): w = w + unit(d + bend * ((k + 0.4) / 3)) * (L / 3)[:, None]; p.append(w)
            H.append(np.stack(p, 1))
    return np.concatenate(H)

# ---------------------------------------------------------------- the map of the face
LIP_TOP = [(-2.98, 146.93), (-2.65, 147.2), (-2.1, 147.36), (-1.5, 147.5), (-1.05, 147.64), (-0.72, 147.69), (-0.42, 147.62), (-0.12, 147.5), (0.14, 147.55), (0.4, 147.66), (0.68, 147.67), (1.05, 147.58), (1.6, 147.46), (2.15, 147.36), (2.55, 147.2), (2.82, 146.9)]
LIP_LOW = [(2.82, 146.9), (2.5, 146.5), (2.05, 146.2), (1.5, 145.98), (1.0, 145.88), (0.4, 145.84), (-0.1, 145.84), (-0.6, 145.85), (-1.1, 145.89), (-1.6, 145.99), (-2.1, 146.18), (-2.55, 146.5), (-2.98, 146.93)]
PART = [(-2.98, 146.93), (-2.0, 146.86), (-1.0, 146.9), (-0.5, 146.86), (0, 146.87), (0.5, 146.89), (1.0, 146.88), (1.5, 146.77), (2.0, 146.7), (2.5, 146.83), (2.82, 146.9)]
def spline(poly, n=12):
    from scipy.interpolate import PchipInterpolator
    p = np.array(poly, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); t = np.linspace(0, s[-1], len(p) * n); return np.stack([PchipInterpolator(s, p[:, k])(t) for k in (0, 1)], 1)

def face(S, W=1024, size=16.0, mid=(0.0, 149.0)):
    x = mid[0] - size / 2 + (np.arange(W) + 0.5) * size / W; y = mid[1] + size / 2 - (np.arange(W) + 0.5) * size / W; X, Y = np.meshgrid(x, y); px = W / size
    P, N, ok = S.front(X, Y); nz = np.nan_to_num(N[:, 2]).reshape(W, W); Z = np.nan_to_num(P[:, 2]).reshape(W, W); on = ok.reshape(W, W) & (Z > 7)
    to = lambda q: [((a - x[0]) * px, (y[0] - b) * px) for a, b in q]
    def fill(poly, soft):
        im = Image.new('L', (W * 2, W * 2)); ImageDraw.Draw(im).polygon([(a * 2, b * 2) for a, b in to(poly)], fill=255); return blur(np.asarray(im.resize((W, W), Image.BOX), float) / 255, soft * px)
    spot = lambda a, b, r, q=1.0: np.exp(-(((X - a) / r) ** 2 + ((Y - b) / (r * q)) ** 2))
    # lips: a clear but not drawn-on edge, fine upright creases, paler toward the skin, darker in the line between them
    lips = fill(np.concatenate([spline(LIP_TOP), spline(LIP_LOW)]), 0.055); wob = noise((W, W), 7, 3) * 0.02
    part = np.interp(X, *np.array(PART).T); off = Y - part
    cre = 0.5 + 0.5 * np.sin((X * (1 - 0.1 * np.abs(off)) + wob) * 2 * np.pi * 5.2 + noise((1, W), 14, 5) * 2.4); cre = cre ** 3 * smooth(0.04, 0.3, np.abs(off)) * smooth(0.95, 0.45, np.abs(off))
    R = lips * (0.80 + 0.06 * noise((W, W), 9, 4) - 0.16 * cre + 0.16 * smooth(0.2, 0.0, np.abs(off)))
    # blood: cheeks, nose, ears' side, lids, chin, knuckles of the face; the forehead and the sides of the mouth are paler and yellower
    m = -0.08
    G = 0.46 * (spot(m - 4.4, 150.2, 1.9, 0.85) + spot(m + 4.4, 150.2, 1.9, 0.85)) + 0.56 * spot(m, 149.95, 0.95, 0.8) + 0.42 * (spot(m - 1.25, 149.6, 0.5, 1.0) + spot(m + 1.25, 149.6, 0.5, 1.0))
    G += 0.30 * spot(m, 144.7, 1.15, 0.7) + 0.55 * (spot(-1.72, 152.62, 0.22) + spot(1.56, 152.62, 0.22)) + 0.22 * (spot(-3.1, 153.6, 1.3, 0.35) + spot(2.95, 153.6, 1.3, 0.35)) + 0.16 * spot(m, 154.6, 0.9, 0.9)
    G += 0.38 * (np.exp(-((np.interp(X, *np.array(LOWER).T, left=0, right=0) - Y) / 0.1) ** 2) * ((X > -4.35) & (X < -1.95)) + np.exp(-((np.interp(-0.16 - X, *np.array(LOWER).T, left=0, right=0) - Y) / 0.1) ** 2) * ((X > 1.79) & (X < 4.19)))
    G -= 0.30 * spot(m, 157.0, 4.2, 0.55) + 0.16 * (spot(m - 3.2, 147.6, 1.0, 1.4) + spot(m + 3.0, 147.6, 1.0, 1.4))
    mott = noise((W, W), 26, 11) * 0.5 + noise((W, W), 11, 12) * 0.35 + noise((W, W), 4.5, 13) * 0.22; G += mott * (0.055 + 0.10 * np.clip(G, 0, 1))
    tiny = np.zeros((W, W)); r = np.random.default_rng(21); k = 90; tiny[r.integers(0, W, k), r.integers(0, W, k)] = r.uniform(0.4, 1, k); tiny = blur(tiny, 1.25) * 2 * np.pi * 1.25 ** 2                      # tiny red points and freckles
    # beard shadow: each hair of a shaved beard is a dark point; from farther off they run together to a cool gray
    jaw = smooth(-0.7, 0.4, np.interp(np.abs(X - m), [0, 1.6, 3.4, 5.0, 6.2, 6.9, 8.2], [146.2, 146.6, 147.0, 147.6, 149.2, 151.2, 152.5]) - Y); mus = smooth(0.0, 0.9, np.interp(np.abs(X - m), [0, 0.8, 1.6, 2.6, 3.6], [148.55, 148.6, 148.75, 148.1, 147.0]) - Y) * smooth(-0.1, 0.25, Y - np.interp(np.abs(X - m), [0, 0.75, 1.6, 2.9, 3.6], [147.45, 147.7, 147.55, 147.1, 145.8])) * smooth(3.7, 2.9, np.abs(X - m))
    beard = np.clip(jaw + mus, 0, 1) * (1 - np.clip(lips * 1.6, 0, 1)) * (1 - 0.75 * spot(m - 1.7, 145.75, 0.7, 0.5)) * (1 - 0.75 * spot(m + 1.6, 145.75, 0.7, 0.5)) * smooth(141.6, 144.2, Y); beard = blur(beard, 0.22 * px)
    dots = np.zeros((W, W)); k = int(46 * size * size); i, j = r.integers(0, W, k), r.integers(0, W, k); dots[i, j] = r.uniform(0.5, 1.0, k); dots = blur(dots, 0.8) * 2 * np.pi * 0.64; clear = smooth(0.35, 0.75, nz)
    B = beard * (0.30 + 0.45 * np.clip(dots, 0, 1) * clear + 0.07 * (1 - clear)) + tiny * 0.32
    # the lid line and the hollow of the eye
    for q in (np.array(UPPER), np.array(UPPER) * [-1, 1] + [-0.16, 0]):
        q = q[np.argsort(q[:, 0])]; l = np.interp(X, *q.T) - Y; B += 0.75 * np.exp(-((l + 0.02) / 0.055) ** 2) * smooth(q[0, 0] - 0.05, q[0, 0] + 0.2, X) * smooth(q[-1, 0] + 0.05, q[-1, 0] - 0.2, X)
    B += 0.14 * (spot(-3.0, 151.75, 1.25, 0.4) + spot(2.84, 151.75, 1.25, 0.4)) + 0.10 * (spot(-3.0, 153.95, 1.4, 0.25) + spot(2.84, 153.95, 1.4, 0.25))
    B += 0.55 * np.clip(spot(-0.95, 149.02, 0.34, 0.5) + spot(0.72, 149.02, 0.34, 0.5), 0, 1)
    edge = np.minimum.reduce([X - x[0], x[-1] - X, Y - y[-1], y[0] - Y]); fade = smooth(0.0, 0.9, edge) * on
    return np.stack([np.clip(R * fade, 0, 1), np.clip(0.5 + 0.5 * G * fade, 0, 1), np.clip(B * fade, 0, 1)], -1), S

def crown(g, dens, W=1024):
    """the scalp laid flat: hair density, broken up into single roots at its edge"""
    X, Z = np.meshgrid((np.arange(W) + 0.5) / W * 2 - 1, (np.arange(W) + 0.5) / W * 2 - 1); a, b = X * 3.0, Z * 3.0; q = a * a + b * b; d = np.stack([2 * a, (1 - q) * 0.64 + 2 * b * 0.7684, (1 - q) * -0.7684 + 2 * b * 0.64], -1) / (1 + q)[..., None]     # seen from above and behind, so that the nape is not at the edge
    T = cKDTree(np.asarray(g.vertices)); s, k = T.query(d.reshape(-1, 3), k=3); w = 1 / (s + 1e-4); m = ((dens[k] * w).sum(1) / w.sum(1)).reshape(W, W)
    r = noise((W, W), 1.4, 31) * 0.5 + noise((W, W), 5, 32) * 0.35; m = smooth(0.22, 0.80, m + r * 0.10); return np.stack([m, np.full((W, W), 0.5), np.zeros((W, W))], -1)

# ---------------------------------------------------------------- the eye
def eye(W=1024, span=60.0, iris=28.0):
    X, Y = np.meshgrid((np.arange(W) + 0.5) / W * 2 - 1, (np.arange(W) + 0.5) / W * 2 - 1); e = np.hypot(X, Y) * span; z = np.arctan2(Y, X)
    # clouds in ring coordinates: along the rays long, across them fine, closed around the circle
    def rays(n_around, long, seed, warp=0.0):
        H = 256; q = np.random.default_rng(seed).standard_normal((H, n_around * 4)); q = blur(q, (long, 1.1), mode=('nearest', 'wrap')); q /= q.std()
        zz = z + warp; return map_coordinates(q, [np.clip(e / iris, 0, 1.2) / 1.2 * (H - 1), (zz / (2 * np.pi) % 1) * n_around * 4], order=1, mode='grid-wrap')
    wind = blur(np.random.default_rng(5).standard_normal((W, W)), 46); wind = wind / wind.std() * 0.035; t = np.clip((e - 9) / (iris - 9), 0, 1)
    f = rays(46, 40, 1, wind) * 0.55 + rays(95, 26, 2, wind * 1.4) * 0.45 + rays(190, 16, 3, wind) * 0.3; thick = np.clip(f * 0.5 + 0.5, 0, 1.6)      # bundles of the stroma
    crypt = smooth(0.9, 1.7, noise((W, W), 9, 6) + 0.6 * rays(24, 18, 7)) * smooth(0.12, 0.3, t) * smooth(0.95, 0.6, t)                                                # small pits in it
    coll = np.exp(-((t - 0.27 - 0.035 * rays(20, 60, 8)) / 0.075) ** 2)                                                                                                # the frill around the pupil
    warm = np.array([0.36, 0.185, 0.075]); dark = np.array([0.155, 0.075, 0.034]); gold = np.array([0.50, 0.29, 0.115])
    c = dark[None, None] * (1 - t[..., None]) * 0.0 + (warm * (1 - 0.45 * t[..., None]) + dark * 0.45 * t[..., None]) * (0.45 + 0.62 * thick[..., None])
    c = c * (1 - 0.40 * blur(crypt, 1.6)[..., None]) + gold * (0.42 * coll * (0.5 + 0.5 * thick))[..., None]
    furrow = 0.5 + 0.5 * np.cos((t * 5.2 + 0.05 * rays(8, 80, 9)) * 2 * np.pi); c *= (1 - 0.10 * furrow * smooth(0.45, 0.8, t))[..., None]                                      # rings where it folds
    limb = smooth(0.80, 1.0, t + 0.012 * rays(30, 60, 10)); c *= (1 - 0.72 * limb)[..., None]; c = c * (1 - 0.35 * limb[..., None]) + np.array([0.07, 0.075, 0.09]) * (0.35 * limb)[..., None]      # the soft gray-blue rim
    pup = smooth(8.4, 9.3, e + 0.14 * rays(60, 60, 12)); c = c * pup[..., None] + np.array([0.004, 0.004, 0.005]) * (1 - pup[..., None])
    ruff = np.exp(-((e - 9.4) / 0.45) ** 2); c *= (1 - 0.6 * ruff)[..., None]
    # the white: a warm off-white, redder toward the corners, with fine winding vessels
    v = np.zeros((W, W)); r = np.random.default_rng(17)
    for k in range(150):
        a = r.choice([0, np.pi]) + r.normal(0, 0.7); q = r.uniform(52, 68); w = r.uniform(0.5, 1.15); s = r.uniform(0.3, 0.9); im = []; turn = 0
        while q > iris + 5 + 9 * s and len(im) < 240: im.append((q, a)); turn = turn * 0.90 + r.normal(0, 0.0032); q -= 0.2; a += turn
        if len(im) > 5:
            p = [((qq / span * np.cos(aa) + 1) * W / 2, (qq / span * np.sin(aa) + 1) * W / 2) for qq, aa in im]; I = Image.new('L', (W, W)); D = ImageDraw.Draw(I); m = len(p)
            for h in range(m - 1): D.line([p[h], p[h + 1]], fill=int(255 * s * (1 - 0.7 * h / m)), width=2 if w > 1 and h < m * 0.4 else 1)
            v = np.maximum(v, blur(np.asarray(I, float) / 255, 0.7 * w + 0.2))
    cor = smooth(34, 64, e) * (0.35 + 0.65 * np.abs(np.cos(z)) ** 1.5); white = np.array([0.74, 0.70, 0.655]) * (1 + 0.025 * noise((W, W), 30, 14)[..., None]) * (1 - cor[..., None] * [0.10, 0.36, 0.40])
    white = white * (1 - np.clip(v * 1.15, 0, 0.8)[..., None] * [0.24, 0.80, 0.82]); s = smooth(iris - 0.9, iris + 2.4, e)[..., None]; c = c * (1 - s) + white * s
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - 0.055)

# ---------------------------------------------------------------- fingers and toes: nails, and where the skin of the body is redder or browner
# bones of each finger and toe from the hand or foot outward (metacarpal, proximal, middle, distal), right and left
HAND = [[(24464, 24450, 24459), (24466, 24451, 24455, 24460), (24468, 24452, 24456, 24461), (24470, 24453, 24457, 24462), (24472, 24454, 24458, 24463)],
        [(24465, 65470, 23951), (24467, 71915, 23938, 23953), (24469, 71908, 23940, 23955), (24471, 71916, 23942, 23957), (24473, 66791, 23944, 23959)]]
FOOT = [[(24507, 43253, 32650), (24509, 32634, 32642, 32652), (24511, 32636, 32644, 32654), (24513, 32638, 32646, 32656), (24515, 32640, 230986, 32658)],
        [(24508, 43254, 32651), (24510, 32635, 32643, 32653), (24512, 32637, 32645, 32655), (24514, 32639, 32647, 32657), (24516, 32641, 230988, 32659)]]
def digit(B, foot):
    """direction of the last bone, the direction of its back (where the nail is), its middle"""
    c = [b.mean(0) for b in B]; d = B[-1]; w = np.linalg.svd(d - d.mean(0), full_matrices=False)[2]; ax = unit(w[0] * np.sign(w[0] @ (c[-1] - c[-2])) + unit(c[-1] - c[-2]))
    up = np.array([0, 1.0, 0]) if foot else np.mean(c[1:-1], 0) - (c[0] + c[-1]) / 2; up = unit(up - (up @ ax) * ax); thin = w[2] * np.sign(w[2] @ up); thin = unit(thin - (thin @ ax) * ax); back = unit(up * 0.85 + thin * 0.15) if foot and len(B) > 3 else unit(up * 0.4 + thin * 0.6); return ax, unit(back - (back @ ax) * ax), c[-1]

NU, NV = 13, 16
def nail(S, B, foot, big, moon, most):
    ax, back, c = digit(B, foot); side = np.cross(ax, back); tip = c + ax * ((S.hit([c + ax * 6], -ax)[0][0] - c) @ ax)
    def skin(u, v): q = tip - ax * v[..., None] + side * u[..., None]; P, _, ok = S.hit((q + back * 2.2).reshape(-1, 3), -back); return np.where(ok, (np.nan_to_num(P) - tip) @ back, np.nan).reshape(u.shape)
    v = np.full(161, 0.75 if not foot or big else 0.45); u = np.linspace(-1.6, 1.6, 161); z = skin(u, v); top = np.nanmax(z[60:101]); on = np.nan_to_num(z, nan=-9) > top - (0.55 if not foot or big else 0.35); a = 80
    while a > 0 and on[a - 1]: a -= 1
    b = 80
    while b < 160 and on[b + 1]: b += 1
    mid, wide = (u[a] + u[b]) / 2, min(u[b] - u[a], most); mid = np.clip(mid, -0.08, 0.08) if foot else mid; W = wide * (0.86 if not foot else 0.80); L = W * (1.12 if not foot and not big else 1.0 if not foot else 0.88 if big else 0.74); e = 0.15 if not foot or big else 0.07      # (toes touch each other)
    # the plate is a smooth arch laid over the skin, a little above it in the middle, its sides and root sunk into the skin
    s, t = np.meshgrid(np.linspace(-1, 1, NU), np.linspace(0, 1, NV) ** 0.8); w = np.where(t < 0.34, 0.66 + 0.34 * np.sqrt(np.clip(1 - (1 - t / 0.34) ** 2, 0, 1)), 1.0) * (1 - 0.10 * smooth(0.6, 1.0, t))
    U = mid + s * w * W / 2; V = e + L * (1 - t) + (0.17 if not foot else 0.13) * L * s * s * t * t - 0.10 * L * s * s * (1 - t)
    z = skin(U, V); m = np.isfinite(z) & (t < 0.86); A = lambda u, v: np.stack([np.ones_like(u), u, u * u, u ** 4, v, v * v, u * u * v], -1); q, *_ = np.linalg.lstsq(A((U - mid)[m] / W * 2, V[m] / L), z[m], rcond=None); Z = A((U - mid) / W * 2, V / L) @ q
    k = (np.abs(s) < 0.7) & (t > 0.2) & (t < 0.85) & np.isfinite(z); Z += np.percentile((z - Z)[k], 85) + 0.018 * (W / 0.9) - 0.06 * W * np.exp(-t / 0.05)
    g = Z[:, NU // 2] - z[:, NU // 2]; g = np.where(np.isfinite(g), g, np.nanmax(g)); Z -= (0.6 * np.maximum(0, g - 0.06) * smooth(0.6, 1.0, t[:, 0]))[:, None]      # its end bends down with the tip of the finger
    side_ = smooth(0.74, 1.0, np.abs(s)); under = np.where(np.isfinite(z), z, Z - 0.3) - 0.035 * (W / 1.1); Z = Z * (1 - side_) + np.minimum(Z, under) * side_
    P = tip - ax * V[..., None] + side * U[..., None] + back * Z[..., None]
    r2 = (t / (0.27 * moon + 1e-3)) ** 2 + (s / 0.62) ** 2; lun = smooth(1.15, 0.85, r2) * (moon > 0); free = smooth(0.92, 0.96, t + 0.006 * np.sin(s * 9)) * (0.8 if not foot else 0.62); rim = np.clip(smooth(0.70, 0.97, np.abs(s)) + smooth(0.08, 0.0, t), 0, 1) * (1 - free)
    i = np.arange(NU * NV).reshape(NV, NU); f = np.concatenate([np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, :-1]], -1).reshape(-1, 3), np.stack([i[1:, :-1], i[:-1, 1:], i[1:, 1:]], -1).reshape(-1, 3)]); p = P.reshape(-1, 3)
    if (np.cross(p[f[0, 1]] - p[f[0, 0]], p[f[0, 2]] - p[f[0, 0]]) @ back) < 0: f = f[:, ::-1]
    return p, np.stack([lun, free, rim], -1).reshape(-1, 3), f, W, L

def body(folder, S):
    """nails of all fingers and toes, and spots of the body: place, size, blood, brown. Both sides are alike, so the spots are those of the left side"""
    bone = lambda k: stl(folder, 'FMA%d' % k).vertices; out = []; spot = []; add = lambda p, r, blood, brown: spot.append([abs(p[0]), p[1], p[2], r, blood, brown])
    for foot, T in ((False, HAND), (True, FOOT)):
        for side in (0, 1):
            for i, ids in enumerate(T[side]):
                B = [bone(k) for k in ids]; big = i == 0; out.append(nail(S, B, foot, big, ([1.1, 0.8, 0.85, 0.6, 0] if not foot else [0.9, 0, 0, 0, 0])[i], ([9] * 5 if not foot else [1.95, 1.08, 1.04, 0.98, 0.90])[i])); print('toe ' if foot else 'nail', 'RL'[side], i, 'wide %.2f long %.2f' % out[-1][3:])
                if side == 0: continue
                ax, back, c = digit(B, foot); tip = c + ax * ((S.hit([c + ax * 6], -ax)[0][0] - c) @ ax); ends = lambda b, a: b[np.argsort(b @ a)[-len(b) // 12:]].mean(0); a1 = unit(B[1].mean(0) - B[0].mean(0)); a2 = unit(B[2].mean(0) - B[1].mean(0))
                add(tip - ax * 0.5 - back * 0.3, 0.95 if not foot else 1.1, 0.42, 0.0); mcp, pip = ends(B[0], a1), ends(B[1], a2)
                if not foot: add(mcp + back * 1.0, 0.95, 0.24, 0.16); add(pip + back * 0.7, 0.6, 0.20, 0.26)
                elif i in (0, 4): add(mcp - [0, 1.5, 0], 2.3, 0.30, 0.0)
                if not foot and i in (0, 2, 4): add(B[0].mean(0) - back * (1.7 if i == 2 else 1.2), 3.0 if i == 2 else 2.1, 0.22, -0.12)      # the palm
    u, p, h = bone(23468), bone(24487), bone(24498); e = u[u[:, 1] > u[:, 1].max() - 1.5]; add(e[np.argmin(e[:, 2])], 2.6, 0.26, 0.34); add(p.mean(0) + [0, 0, 1.5], 4.0, 0.22, 0.20); add([h[:, 0].mean(), h[:, 1].min() + 1.2, h[:, 2].min() + 1], 3.2, 0.34, 0.0)
    add([0.0, 97.7, 20.3], 0.9, 0.25, 0.25); add([0, 74.5, 13], 7.0, 0.18, 0.30); add([17.5, 121, 3], 4.5, 0.12, 0.22)                      # navel, groin, armpits
    add([25, 92, 5], 9.0, 0.05, 0.10); add([22, 80, 11], 6.0, 0.06, 0.10)                                                               # forearms have seen the sun
    m = [bone(k) for k in (24467, 24469, 24471, 24473)]; q = unit(np.cross(m[3].mean(0) - m[0].mean(0), unit(sum(ends(b, unit(b.mean(0) - bone(23468).mean(0))) - b.mean(0) for b in m)))); print('palm looks to', q.round(2))
    P, C, F_, k = [], [], [], 0
    for p, c, f, *_ in out: P.append(p); C.append(c); F_.append(f + k); k += len(p)
    print('nails', k, 'points', sum(map(len, F_)), 'triangles; spots', len(spot)); P = np.array(P); M = np.round(P.mean(1), 2); return (P - M[:, None]).reshape(-1, 3), M, np.concatenate(C), np.concatenate(F_), np.array(spot)

# ---------------------------------------------------------------- packing
def pack(path, parts):
    head, blob = {}, b''
    for name, (a, kind, scale) in parts.items():
        a = np.asarray(a); q = a
        if kind.startswith('i') or kind.startswith('u'):
            if scale == 'box': lo, hi = a.reshape(-1, 3).min(0), a.reshape(-1, 3).max(0); q = np.round((a - lo) / (hi - lo) * 65535); s = [lo.round(5).tolist(), ((hi - lo) / 65535).tolist()]
            else: q = np.round(a * scale); s = 1 / scale if scale != 1 else 1
        q = q.astype(kind); blob += b'\0' * (-len(blob) % 4); head[name] = [kind, len(blob), q.size, s]; blob += q.tobytes()
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); raw = len(h).to_bytes(4, 'little') + h + blob
    with open(path, 'wb') as f: f.write(gzip.compress(raw, 9, mtime=0))
    print(os.path.basename(path), len(raw), 'bytes,', os.path.getsize(path), 'packed')

def main(folder):
    S = Surface(stl(folder, 'FMA7163', 139)); E = stl(folder, 'FMA52780'); H = Surface(stl(folder, 'FMA70751')); B = stl(folder, 'FMA71098')
    if len(sys.argv) < 3 or 'tex' in sys.argv[2]:
        g, dens = scalp(S, H); f, _ = face(S); im = np.concatenate([f, crown(g, dens)], 1)
        Image.fromarray((im * 255 + 0.5).astype(np.uint8)).save(os.path.join(ROOT, 'tex', 'face.webp'), quality=88, method=6); Image.fromarray((np.clip(eye(), 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(ROOT, 'tex', 'eye.webp'), quality=90, method=6)
        for k in ('face', 'eye'): print(k, os.path.getsize(os.path.join(ROOT, 'tex', k + '.webp')), 'bytes')
    if len(sys.argv) < 3 or 'bin' in sys.argv[2]:
        g, dens = scalp(S, H); ev, en, ef, ed = ears(E, S); P, N, T, L, D, F = hairs_of(S, np.asarray(g.vertices), dens); br, la = brows(S, B), lashes(S, -0.16); np_, nm, nc, nf, sp = body(folder, Surface(stl(folder, 'FMA7163'))); print('scalp', len(P), 'points', len(F), 'triangles; brow hairs', len(br), 'lashes', len(la))
        pack(os.path.join(ROOT, 'fine', 'head.bin'), {'earP': (ev, 'uint16', 'box'), 'earN': (en, 'int8', 127), 'earD': (ed, 'int8', 127), 'earI': (ef, 'uint16', 1),
            'scP': (P, 'uint16', 'box'), 'scN': (N, 'int8', 127), 'scT': (T, 'int8', 127), 'scL': (L, 'uint8', 100), 'scD': (np.clip(D, 0, 1), 'uint8', 255), 'scI': (F, 'uint16', 1), 'brow': (br, 'uint16', 'box'), 'lash': (la, 'uint16', 'box'),
            'nlP': (np_, 'int16', 10000), 'nlM': (nm * 100, 'int16', 1), 'nlC': (nc, 'uint8', 255), 'nlI': (nf, 'uint16', 1), 'spot': (sp * 100, 'int16', 1)})

if __name__ == '__main__': main(sys.argv[1])
