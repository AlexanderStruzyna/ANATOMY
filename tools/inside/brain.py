# Arteries and veins of the brain at their true place, measured against the original scan (BodyParts3D):
#   BODYPARTS3D=<folder with the stl files> python3 tools/inside/brain.py            writes vascular/vessels.json, about 2 minutes on 4 cores
#   ... brain.py R ica_R mca_R     only looks: one side, a few vessels, and prints how they lie
# 1. The head as cubes of 0.8 mm: brain, brainstem and cerebellum, bone, optic nerves and pituitary, each with the distance to its surface.
# 2. Every vessel has a few landmarks (LIST). Between them it looks for the easiest way: through the space between brain and skull, close to
#    the surface, along the grooves; tissue is dear, bone dearer (route). Vessels that exist already make their place dear for the next one.
# 3. The way is smoothed; what touches brain, bone, the optic nerve or another vessel is moved off, and it lies down on the surface (relax).
# 4. As few points as possible are kept (thin), and branches are tied to the nearest place of their parent.
# The two halves of the brain differ, so each side is fitted on its own. x below 0 = right.
import os, sys, json, numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; REPO = os.path.abspath(HERE + '../..') + '/'; STL = os.environ.get('BODYPARTS3D', '').rstrip('/') + '/'; TMP = '/tmp/anatomy-inside/'
LO = np.array([-8.2, 147.5, -3.5]); HI = np.array([8.2, 168.5, 18.5]); H = 0.08; N = np.ceil((HI - LO) / H).astype(int)

# ---------------- the head as cubes ----------------
def stl(f):
    b = np.fromfile(STL + f + '.stl', np.uint8); n = int(b[80:84].view('<u4')[0]); t = b[84:84 + n * 50].reshape(n, 50)[:, 12:48].copy().view('<f4').reshape(-1, 3, 3).astype(float); return np.stack([t[..., 0], t[..., 2], -t[..., 1]], -1) * 0.1
def names():
    d = {}
    for l in open(STL + '../parts_list_e.txt', encoding='utf8'):
        a = l.rstrip('\n').split('\t')
        if len(a) > 1: d[a[0]] = a[1].lower()
    return d
def kind(n):
    if any(k in n for k in ('sphenoid bone', 'occipital bone', 'temporal bone', 'frontal bone', 'ethmoid', 'parietal bone', 'atlas', 'axis (', 'zygomatic', 'maxilla', 'palatine')): return 'bone'
    if 'pituit' in n or 'optic' in n: return 'optic'
    if any(k in n for k in ('pons', 'midbrain', 'medulla obl', 'cerebell', 'peduncle')): return 'stem'
    if any(k in n for k in ('gyrus', 'gyri', 'occipital lobe', 'white matter', 'thalam', 'putamen', 'pallid', 'caudate', 'callosum', 'insula', 'lamina term', 'hippocamp', 'amygd', 'fornix', 'septum pell', 'internal capsule', 'ventric', 'choroid')) and 'heart' not in n and 'papill' not in n and 'right ventricle' not in n and 'left ventricle' not in n: return 'brain'
def fill(t):                                             # which cubes lie inside a closed shape: the walls crossed on the way up
    G = np.zeros(N, bool); lo, hi = t.min((0, 1)), t.max((0, 1))
    if (hi < LO).any() or (lo > HI).any(): return G
    X = LO[0] + H * (np.arange(N[0]) + .5) + 1.3e-5; Z = LO[2] + H * (np.arange(N[2]) + .5) + 0.9e-5; flip = np.zeros((N[0], N[2], N[1] + 1), np.int16); a, b, c = t[:, 0], t[:, 1], t[:, 2]
    D = (b[:, 0] - a[:, 0]) * (c[:, 2] - a[:, 2]) - (b[:, 2] - a[:, 2]) * (c[:, 0] - a[:, 0]); lo, hi = t.min(1), t.max(1); i0, i1, j0, j1 = np.searchsorted(X, lo[:, 0]), np.searchsorted(X, hi[:, 0]), np.searchsorted(Z, lo[:, 2]), np.searchsorted(Z, hi[:, 2])
    for k in np.flatnonzero((np.abs(D) > 1e-14) & (i1 > i0) & (j1 > j0)):
        A, B, C = a[k], b[k], c[k]; px, pz = np.meshgrid(X[i0[k]:i1[k]], Z[j0[k]:j1[k]], indexing='ij'); u = ((px - A[0]) * (C[2] - A[2]) - (pz - A[2]) * (C[0] - A[0])) / D[k]; v = ((B[0] - A[0]) * (pz - A[2]) - (B[2] - A[2]) * (px - A[0])) / D[k]; ok = (u >= 0) & (v >= 0) & (u + v < 1)
        if ok.any(): y = A[1] + u * (B[1] - A[1]) + v * (C[1] - A[1]); q = np.clip(np.ceil((y - LO[1]) / H - .5).astype(int), 0, N[1]); ii, jj = np.nonzero(ok); np.add.at(flip, (ii + i0[k], jj + j0[k], q[ok]), 1)
    return (np.cumsum(flip[..., :-1], 2) % 2 == 1).transpose(0, 2, 1)
def sd(g): return ((nd.distance_transform_edt(~g) - nd.distance_transform_edt(g) + np.where(g, .5, -.5)) * H).astype('f4')        # distance to the surface, below 0 inside
def group(k):
    nm = names(); g = np.zeros(N, bool)
    for f in sorted(os.listdir(STL)):
        if kind(nm.get(f[:-4], '')) == k: g |= fill(stl(f[:-4]))
    return g
def fields():
    f = TMP + 'brain_fields.npz'
    if not os.path.exists(f):
        from multiprocessing import Pool
        with Pool(4) as p: bone, optic, stem, brain = p.map(group, ['bone', 'optic', 'stem', 'brain'])
        # the hull: the brain with its grooves closed over; below 0 = down in a groove
        all_ = brain | stem; b = sd(all_); r = 0.7; hull = sd(sd(b < r) < -r + H)
        np.savez(f, b=b, n=sd(bone), o=sd(optic), s=sd(stem), h=hull)
    return np.load(f)
F = None
def init():
    global F, B, NB, O, ST, E
    if F is None: F = fields(); B, NB, O, ST, E = [F[k] for k in 'bnosh']
def at(f, p): return nd.map_coordinates(f, ((np.atleast_2d(p) - LO) / H - .5).T, order=1, mode='nearest')
def grad(f, p, e=0.08):
    g = np.stack([at(f, p + np.eye(3)[k] * e) - at(f, p - np.eye(3)[k] * e) for k in range(3)], 1); return g / np.maximum(np.linalg.norm(g, axis=1), 1e-6)[:, None]
def dense(P, step=0.05):                                 # the line of the simulator: centripetal Catmull-Rom
    P = np.array(P, float)
    if len(P) < 3: n = max(2, int(np.linalg.norm(P[-1] - P[0]) / step)); return P[0] + np.linspace(0, 1, n)[:, None] * (P[-1] - P[0])
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(1, len(Q) - 2):
        p0, p1, p2, p3 = Q[i - 1:i + 3]; d0, d1, d2 = [max(np.linalg.norm(b - a) ** .5, 1e-4) for a, b in ((p0, p1), (p1, p2), (p2, p3))]
        t1 = ((p1 - p0) / d0 - (p2 - p0) / (d0 + d1) + (p2 - p1) / d1) * d1; t2 = ((p2 - p1) / d1 - (p3 - p1) / (d1 + d2) + (p3 - p2) / d2) * d1; n = max(2, int(np.linalg.norm(p2 - p1) / step)); t = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append(p1 + t * (t1 + t * ((3 * (p2 - p1) - 2 * t1 - t2) + t * (2 * (p1 - p2) + t1 + t2))))
    return np.vstack(out + [P[-1:]])
def even(P, h): P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(3, int(round(d[-1] / h)) + 1); t = np.linspace(0, d[-1], n); return np.stack([np.interp(t, d, P[:, k]) for k in range(3)], 1)
def length(P): return float(np.linalg.norm(np.diff(np.asarray(P, float), axis=0), axis=1).sum())

# ---------------- the easiest way ----------------
TAKEN = []                                               # (points, radius) of what lies there already
def cost(a, b, how, r):                                  # price of every cube of a box; a, b: its corners in cubes
    s = tuple(slice(i, j) for i, j in zip(a, b)); B_, N_, O_, E_ = B[s], NB[s], O[s], E[s]; free = np.clip(B_, 0, None)
    if how == 'bone': c = 1 + 7 * np.clip((N_ - r - 0.05) / 0.35, 0, 1) + 14 * np.clip(-B_ / 0.12, 0, 1)            # a sinus: in its groove on the inside of the skull
    elif how == 'free': c = 1 + 14 * np.clip((r - B_) / 0.12, 0, 2)                                             # in the open space
    elif how == 'in': c = np.ones(B_.shape, 'f4')                                                                # through the tissue (perforating arteries)
    else: c = 1 + 2.5 * np.clip((free - 0.18) / 0.3, 0, 1) - 0.35 * np.clip(-E_ / 0.3, 0, 1) * (B_ > 0) + 26 * np.clip(-B_ / 0.12, 0, 1)      # on the surface, rather in a groove
    c = c + 160 * np.clip((r * 0.6 - N_) / 0.1, 0, 1) + 60 * np.clip((r * 0.6 - O_) / 0.1, 0, 1)
    for P, q in TAKEN:
        g = np.round((P - LO) / H - .5).astype(int) - a; w = int(np.ceil((q + r) / H)); m = ((g > -w) & (g < np.array(c.shape) + w)).all(1)
        if m.any():
            t = np.zeros(c.shape, bool); k = g[m]; k = k[((k >= 0) & (k < c.shape)).all(1)]
            if len(k): t[tuple(k.T)] = 1; c = c + 9 * (nd.distance_transform_edt(~t) * H < (q + r) * 0.9)
    return c
def route(P, how, r, margin=1.3):
    from skimage.graph import MCP_Geometric
    out = [np.asarray(P[0], float)[None]]
    for p, q in zip(P[:-1], P[1:]):
        p, q = np.asarray(p, float), np.asarray(q, float)
        if np.linalg.norm(q - p) < 0.35: out.append(q[None]); continue
        a = np.maximum(np.floor((np.minimum(p, q) - margin - LO) / H).astype(int), 0); b = np.minimum(np.ceil((np.maximum(p, q) + margin - LO) / H).astype(int), N); c = cost(a, b, how, r)
        s, e = [tuple(np.clip(np.round((x - LO) / H - .5).astype(int) - a, 0, b - a - 1)) for x in (p, q)]; m = MCP_Geometric(c); m.find_costs([s], [e]); w = np.array(m.traceback(e)); out += [LO + (w[1:-1] + a + .5) * H, q[None]]
    return np.vstack(out)
# ---------------- smooth, and off everything it touches ----------------
def relax(P, r, how='surf', ends=(1, 1), rounds=260, h=0.07, near=None, hold=None, sink=0.8, stiff=0.5):
    P = even(P, h); n = len(P); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r)); T = cKDTree(np.vstack([p for p, _ in TAKEN])) if TAKEN else None; R = np.concatenate([np.full(len(p), q) for p, q in TAKEN]) if TAKEN else None
    P0 = P.copy(); W = np.ones(n); W[0] = 0 if ends[0] else 1; W[-1] = 0 if ends[1] else 1
    for k in range(rounds):
        L = np.zeros_like(P); L[1:-1] = (P[:-2] + P[2:]) / 2 - P[1:-1]; S = np.zeros_like(P); S[1:-1] = L[1:-1] - (np.vstack([L[:1] * 0, L[1:-2]]) + np.vstack([L[2:-1], L[:1] * 0])) / 2 * 0.92; M = stiff * S
        if how in ('surf', 'free'):
            b = at(B, P); g = grad(B, P); d = r * sink - b; push = np.where(d > 0, np.minimum(d, 0.05) * 0.5, np.maximum(d, -0.03) * 0.12 if how == 'surf' else 0); M += g * push[:, None]
        if how == 'bone':
            q = at(NB, P); g = grad(NB, P); d = r * 0.9 - q; M += g * np.where(d > 0, np.minimum(d, 0.05) * 0.5, np.maximum(d, -0.04) * 0.2)[:, None]; b = at(B, P); d = r * 0.7 - b; M += grad(B, P) * (np.clip(d, 0, 0.05) * 0.25)[:, None]
        else: q = at(NB, P); d = r + 0.01 - q; M += grad(NB, P) * (np.clip(d, 0, 0.06) * 0.6)[:, None]
        o = at(O, P); d = r * 0.9 - o; M += grad(O, P) * (np.clip(d, 0, 0.05) * 0.5)[:, None]
        if T is not None and k % 2 == 0:
            dd, i = T.query(P, k=1, workers=4); need = R[i] + r + 0.005; f = np.clip(need - dd, 0, 0.06) * 0.5; f *= np.clip(np.linalg.norm(P - P[0], axis=1) / 0.35 - 0.6, 0, 1) if ends[0] else 1; f *= np.clip(np.linalg.norm(P - P[-1], axis=1) / 0.35 - 0.6, 0, 1) if ends[1] == 2 else 1; M += (P - T.data[i]) / np.maximum(dd, 1e-6)[:, None] * f[:, None]
        if hold is not None: M += (P0 - P) * hold
        P = P + M * W[:, None]
        if k % 40 == 39: P = np.vstack([P[:1], even(P, h)[1:-1], P[-1:]]) if len(even(P, h)) == n else P
    return P
def thin(P, tol=0.022):                                  # the fewest points through which the simulator's line stays within tol
    P = np.asarray(P, float); keep = [0, len(P) - 1]
    while True:
        D = dense(P[keep], 0.03); d, _ = cKDTree(D).query(P); i = int(d.argmax())
        if d[i] < tol or len(keep) > 60: return P[keep]
        keep = sorted(set(keep + [i])) if i not in keep else sorted(set(keep + [int(np.argsort(-d)[k]) for k in range(1, 6)]))

# ---------------- landmarks (right side; x is turned round for the left) ----------------
# key: (parent, how it lies, radius at the start, radius at the end, [landmarks], {more})
# keep: so many of the first landmarks are taken as they are (they lie below the skull); 'top z y' style targets are places on the outside of the brain: ('out', z, y)
def out(z, y): return ('out', z, y)                      # the outermost place of the half at this height and depth
def mid(z, y): return ('mid', z, y)                      # the same on its inner surface, at the middle
def top(z, x): return ('top', z, x)
def low(z, x): return ('low', z, x)
ARTERIES = {
  'ica':  ('cca', 'surf', .24, .2, [(-2.6, 143.4, 11), (-2.89, 145.31, 9.96), (-2.87, 147.46, 9.54), (-2.95, 149.2, 9.25), (-2.9, 150.3, 9.3), (-2.8, 151, 9.55), (-2.45, 151.35, 10.15), (-1.95, 151.6, 10.6), (-1.6, 152.25, 10.75), (-1.35, 152.85, 11.15), (-1.3, 153.2, 11.75), (-1.2, 153.75, 12.15), (-1.2, 154.15, 12), (-1.35, 154.42, 11.65)], {'keep': 3}),
  'mca':  ('ica', 'surf', .135, .12, [(-1.35, 154.42, 11.65), (-1.8, 154.35, 11.95), (-2.3, 154.32, 12.15), (-2.8, 154.35, 12.15), (-3.15, 154.65, 12.1), (-3.3, 154.95, 12)], {}),
  'aca':  ('ica', 'surf', .11, .05, [(-1.35, 154.42, 11.65), (-.95, 154.55, 11.9), (-.5, 154.6, 12.12), (-.2, 154.8, 12.35), (-.17, 155.4, 12.9), (-.17, 156.3, 13.75), (-.17, 157.5, 13.95), (-.17, 158.6, 12.9), (-.17, 158.95, 11), (-.17, 158.85, 9.4), (-.17, 158.4, 7.6), (-.17, 157.5, 6)], {}),
  'mcas': ('mca', 'surf', .1, .085, [(-3.3, 154.95, 12), (-3.65, 155.6, 12.1), (-4.05, 156.2, 12.1), (-4.3, 156.8, 11.6), (-4.35, 156.8, 10.9), (-4.4, 156.85, 10.1)], {}),
  'mcai': ('mca', 'surf', .1, .085, [(-3.3, 154.95, 12), (-3.75, 155.5, 11.7), (-4.15, 155.8, 11), (-4.3, 155.75, 10.3), (-4.4, 155.7, 9.5), (-4.5, 155.8, 8.7)], {}),
  'basilar': ('vert', 'surf', .16, .15, [(-.05, 151.25, 9.65), (0, 152.1, 10.05), (0, 153, 10.35), (0, 153.95, 10.62)], {'one': 1, 'sink': .15}),
  'pca':  ('basilar', 'surf', .11, .06, [(0, 153.95, 10.62), (-.5, 154.05, 10.7), (-.95, 154.25, 10.68), (-1.6, 154.25, 10.3), (-2, 154.25, 9.5), (-1.95, 154.3, 8.6), (-1.6, 154.45, 7.6), (-1.35, 154.6, 6.7), (-1.1, 154.9, 5.6), mid(4.2, 155.6), mid(2.8, 155.6), mid(1.1, 155.2)], {}),
  'pcom': ('ica', 'surf', .06, .055, [(-1.2, 154.05, 11.95), (-1.1, 154.15, 11.4), (-.95, 154.25, 10.68)], {'to': 'pca'}),
  'achor': ('ica', 'surf', .045, .035, [(-1.3, 154.3, 11.75), (-1.6, 154.5, 11), (-1.75, 154.6, 10.5), (-2.15, 154.65, 9.8), (-2.55, 154.75, 9.2), (-2.8, 154.75, 8.6)], {}),
  'ophth': ('ica', 'free', .07, .04, [(-1.25, 153.55, 12.1), (-1.4, 153.45, 12.7), (-1.85, 153.2, 13.4), (-2.5, 153.05, 14), (-2.65, 153.45, 14.5), (-2.05, 153.6, 14.9), (-1.5, 153.35, 15.5), (-1.4, 153.2, 16.3), (-1.65, 153.2, 17), (-1.56, 153.6, 17.4)], {}),
  'sca':  ('basilar', 'surf', .08, .045, [(0, 153.75, 10.6), (-.5, 153.6, 10.6), (-1.2, 153.5, 10.3), (-1.75, 153.45, 9.4), (-1.95, 153.5, 8.5), (-2.2, 153.5, 7.6), (-2.4, 153.7, 6.8), top(5.2, -2.6), top(3.9, -2.9)], {'stem': 1}),
  'aica': ('basilar', 'surf', .06, .035, [(-.02, 151.75, 9.9), (-.8, 151.6, 9.75), (-1.6, 151.6, 9.0), (-2.3, 151.55, 8.1), (-3.2, 151.4, 7.6), (-4.1, 151, 7.1), (-4.5, 150.6, 6.2)], {}),
  'pica': ('vert', 'surf', .08, .04, [(-1.15, 149.8, 7.9), (-1.35, 149.7, 7.3), (-1.2, 149.35, 6.7), (-.75, 149.6, 6.3), (-.55, 150.1, 5.9), (-.75, 150.3, 5.1), (-1.5, 150.1, 4.5), (-2.4, 150.3, 4.3)], {}),
  'mcb6': ('mcas', 'surf', .06, .03, [out(15.4, 155.4)], {}),
  'mcb0': ('mcas', 'surf', .07, .03, [out(12.4, 157.2), out(14, 160.4)], {}),
  'mcb1': ('mcas', 'surf', .07, .03, [out(10.4, 158.4), out(9.5, 162.2)], {}),
  'mcb7': ('mcas', 'surf', .07, .03, [out(9.6, 157.8), out(8.4, 160.4), out(7.2, 162.2)], {}),
  'mcb2': ('mcas', 'surf', .07, .03, [out(8.2, 157.7), out(7.2, 160.3), out(5.5, 161.7)], {}),
  'mcb8': ('mcai', 'surf', .07, .03, [out(7.2, 157.6), out(5.2, 158.9), out(3.7, 160.7)], {}),
  'mcb3': ('mcai', 'surf', .07, .03, [out(6.2, 156.9), out(4.2, 157.4), out(2.2, 158.4)], {}),
  'mcb9': ('mcai', 'surf', .065, .03, [out(7.4, 156.7), out(5.2, 155.9), out(2.2, 155.4)], {}),
  'mcb10': ('mcai', 'surf', .06, .03, [out(8.6, 156.9), out(6.8, 155.2), out(4.6, 153.8)], {}),
  'mcb4': ('mcai', 'surf', .06, .03, [out(9.9, 156.8), out(8.8, 155.2), out(7.8, 153.7)], {}),
  'mcb5': ('mcai', 'surf', .06, .03, [out(11.2, 156.4), out(11, 154.8), out(10.6, 153.2)], {}),
  'mcb11': ('mca', 'surf', .055, .03, [(-3.2, 154.4, 12.9), out(12.7, 154.2)], {}),
  'acb0': ('aca', 'surf', .055, .03, [mid(13.6, 155.2), mid(15.4, 155.2)], {}),
  'acb1': ('aca', 'surf', .055, .03, [mid(15.2, 157.2), mid(16.9, 158.2)], {}),
  'cma':  ('aca', 'surf', .075, .045, [mid(14.7, 158.2), mid(13.6, 159.6), mid(11, 160), mid(8.2, 159.8), mid(6.9, 159.7)], {}),
  'acb2': ('cma', 'surf', .055, .03, [mid(14.6, 160.6), top(14, -.9)], {}),
  'acb3': ('cma', 'surf', .055, .03, [mid(11.6, 161.6), top(11, -1.1)], {}),
  'acb4': ('cma', 'surf', .055, .03, [mid(8.9, 161.8), top(8.4, -1.1)], {}),
  'acb5': ('cma', 'surf', .05, .03, [mid(6.2, 161.4), top(6, -.9)], {}),
  'acb6': ('aca', 'surf', .05, .03, [mid(5.2, 158.6), mid(3.7, 160.4), mid(2.6, 160)], {}),
  'pcb0': ('pca', 'surf', .06, .03, [(-2.3, 153.6, 9.4), low(9.6, -3.4), low(10.4, -4.6)], {}),
  'pcb1': ('pca', 'surf', .065, .03, [low(7, -3), low(5.6, -4.2), low(4.2, -4.9)], {}),
  'pcb2': ('pca', 'surf', .06, .03, [mid(3.4, 156.9), mid(1.9, 157.6)], {}),
  'scb':  ('sca', 'surf', .055, .03, [top(6.2, -.9), top(4.6, -.6)], {'stem': 1}),
}
# perforating arteries go straight up into the tissue
PERF = {'lstr0': ('mca', .3, [(-.15, .55, -.25), (-.35, 1.25, -.75), (-.45, 2.1, -1.3)]), 'lstr1': ('mca', .5, [(-.12, .55, -.35), (-.35, 1.3, -.9), (-.5, 2.3, -1.6)]), 'lstr2': ('mca', .7, [(-.1, .55, -.4), (-.2, 1.35, -1.1), (-.3, 2.4, -1.9)])}
VEINS = {
  'sss':  ('sig', 'bone', .16, .34, [(0, 155.3, 16.6), (0, 157.5, 16.9), (0, 160, 15.8), (0, 162, 13.2), (0, 163, 9.5), (0, 162.9, 6.5), (0, 161.8, 3.8), (0, 159.5, 1.7), (0, 157, 1), (0, 154.8, 1.1), (0, 153.2, 1.5)], {'one': 1, 'plane': 1}),
  'sig':  ('iju', 'bone', .3, .36, [(0, 153.2, 1.5), (-1.2, 153.2, 1.5), (-2.4, 153.2, 2.1), (-4, 153.1, 3.4), (-5.4, 152.9, 5.2), (-6, 152.7, 6.8), (-5.8, 152.2, 7.5), (-5.2, 151.4, 7.5), (-4.5, 150.7, 7.4), (-3.7, 150.35, 7.7), (-3.05, 150.15, 8.5)], {'start': 1}),
  'strs': ('sig', 'free', .2, .24, [(0, 155.15, 5.2), (0, 154.5, 4.1), (0, 153.8, 2.8), (0, 153.2, 1.5)], {'one': 1, 'plane': 1, 'sink': .3}),
  'iss':  ('strs', 'free', .07, .11, [(0, 160.2, 12), (0, 160.1, 9.5), (0, 159.2, 7), (0, 157.8, 5.2), (0, 156.4, 4.7), (0, 155.15, 5.2)], {'one': 1, 'plane': 1, 'sink': .3}),
  'galen': ('strs', 'free', .17, .19, [(0, 155.3, 6.6), (0, 154.95, 5.9), (0, 155.15, 5.2)], {'one': 1, 'plane': 1, 'sink': .3}),
  'icerv': ('galen', 'in', .06, .09, [(-.25, 156.75, 10.3), (-.16, 156.8, 9.3), (-.15, 156.5, 8.2), (-.13, 155.9, 7.2), (0, 155.3, 6.6)], {}),
  'bvr':  ('galen', 'surf', .06, .09, [(-1.9, 154.75, 11.4), (-1.75, 154.65, 10.6), (-2.1, 154.7, 9.6), (-2, 154.85, 8.3), (-1.2, 154.9, 7.3), (-.4, 155, 6.5), (0, 155.1, 6.2)], {}),
  'cav':  ('ips', 'free', .2, .22, [(-1.75, 153.3, 12.5), (-1.6, 153.3, 11.9), (-1.6, 153.05, 11.3), (-1.6, 152.6, 10.75)], {'sink': .5}),
  'ips':  ('iju', 'bone', .11, .12, [(-1.6, 152.6, 10.75), (-1.6, 152, 10.15), (-1.55, 151.5, 9.8), (-1.85, 151, 9.1), (-2.4, 150.5, 8.6), (-3.05, 150.15, 8.5)], {}),
  'sps':  ('sig', 'bone', .08, .1, [(-1.6, 152.6, 10.75), (-2.4, 152.9, 9.7), (-3.4, 153.2, 9.1), (-4.6, 153.35, 8.5), (-5.6, 153.1, 7.7), (-5.95, 152.75, 7.1)], {}),
  'smcv': ('cav', 'surf', .06, .12, [out(7.6, 157.6), out(10.3, 157.2), out(12.4, 155.8), (-3.4, 154.6, 13.2), (-2.4, 153.9, 12.9), (-1.75, 153.3, 12.5)], {}),
  'trol': ('sss', 'surf', .07, .13, [out(9.4, 157.5), out(8.6, 160.6), top(8.2, -2.2), (0, 163, 7.6)], {}),
  'labbe': ('sig', 'surf', .07, .13, [out(8.6, 157.2), out(7.4, 155.2), out(5.8, 153.8), (-5.6, 152.85, 5.6)], {}),
  'bridg3': ('sss', 'surf', .05, .09, [out(15.8, 158.1), top(15.6, -1.4), (0, 160.4, 15.5)], {}),
  'bridg0': ('sss', 'surf', .06, .11, [out(13.6, 158.7), top(13.9, -2), (0, 162, 13.1)], {}),
  'bridg4': ('sss', 'surf', .06, .1, [out(11.7, 160), top(11.8, -1.8), (0, 162.6, 11.2)], {}),
  'bridg1': ('sss', 'surf', .06, .11, [out(10.3, 160.4), top(10.1, -1.9), (0, 163, 9.4)], {}),
  'bridg5': ('sss', 'surf', .06, .1, [out(6.4, 159.6), top(6, -2.1), (0, 162.6, 5.4)], {}),
  'bridg2': ('sss', 'surf', .06, .11, [out(4.3, 158.6), top(4, -1.9), (0, 161.2, 3.1)], {}),
  'bridg6': ('sss', 'surf', .05, .09, [out(1.9, 156.6), top(2, -1.6), (0, 158.6, 1.3)], {}),
}
