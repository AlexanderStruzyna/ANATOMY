# Arteries and veins of the brain at their true place, measured against the original scan (BodyParts3D):
#   BODYPARTS3D=<folder with the stl files> python3 tools/inside/brain.py            writes vascular/vessels.json, about 5 minutes on 4 cores
#   ... brain.py R ica_R mca_R     only looks: one side, a few vessels, and prints how they lie
# 1. The head as cubes of 0.8 mm: brain, brainstem and cerebellum, bone, optic nerves and pituitary, each with the distance to its surface.
# 2. Every vessel has a few landmarks (LIST). Between them it looks for the easiest way: through the space between brain and skull, close to
#    the surface, along the grooves; tissue is dear, bone dearer (route). Vessels that exist already make their place dear for the next one.
# 3. The way is smoothed; what touches brain, bone, the optic nerve or another vessel is moved off, and it lies down on the surface (relax).
# 4. As few points as possible are kept (thin), and branches are tied to the nearest place of their parent.
# The two halves of the brain differ, so each side is fitted on its own. x below 0 = right.
import os, re, sys, json, numpy as np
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
    if any(k in n for k in ('gyrus', 'gyri', 'occipital lobe', 'parietal lobule', 'white matter', 'thalam', 'putamen', 'pallid', 'caudate', 'callosum', 'insula', 'lamina term', 'hippocamp', 'amygd', 'fornix', 'septum pell', 'internal capsule', 'ventric', 'choroid')) and 'heart' not in n and 'papill' not in n and 'right ventricle' not in n and 'left ventricle' not in n: return 'brain'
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
def lobes(k):                                            # every fourth gyrus with its number
    nm = names(); L = np.zeros(N, np.uint8); G = [f[:-4] for f in sorted(os.listdir(STL)) if kind(nm.get(f[:-4], '')) == 'brain' and any(w in nm[f[:-4]] for w in ('gyrus', 'gyri', 'lobe', 'lobule', 'insula'))]
    for i, f in enumerate(G):
        if i % 4 == k and not (f == 'BP48'): L[fill(stl(f))] = i + 2
    return L
def fields():
    f = TMP + 'brain_fields.npz'
    if not os.path.exists(f):
        from multiprocessing import Pool
        with Pool(4) as p: bone, optic, stem, brain = p.map(group, ['bone', 'optic', 'stem', 'brain']); Q = p.map(lobes, range(4))
        # g: how far to the sheet between two gyri, also where the scan shows them touching (the falx and the tentorium count too)
        L = np.maximum.reduce(Q); L[stem] = 1; x = np.arange(N[0])[:, None, None] * np.ones((1, N[1], N[2]), int) < (-0.07 - LO[0]) / H - .5; L = L.astype(int) * 2 + x * (L > 0); d, i = nd.distance_transform_edt(L == 0, return_indices=True); L = np.where(d * H < 0.25, L[tuple(i)], 0); del i, d; m = np.zeros(N, bool)
        for a in range(3):
            u, v = [np.take(L, np.arange(o, N[a] - 1 + o), a) for o in (0, 1)]; w = (u != v) & (u > 0) & (v > 0); t = [slice(None)] * 3; t[a] = slice(0, -1); m[tuple(t)] |= w; t[a] = slice(1, None); m[tuple(t)] |= w
        gap = (nd.distance_transform_edt(~m) * H).astype('f4')
        # the hull: the brain with its grooves closed over; below 0 = down in a groove
        all_ = brain | stem; b = sd(all_); r = 0.7; hull = sd(sd(b < r) < -r + H)
        np.savez(f, b=b, n=sd(bone), o=sd(optic), s=sd(stem), h=hull, g=gap)
    return np.load(f)
F = None
def init():
    global F, B, NB, O, ST, E, G
    if F is None: F = fields(); B, NB, O, ST, E, G = [F[k] for k in 'bnoshg']
SOLID = lambda p: np.minimum(at(NB, p), at(E, p) - 0.3)       # how far outside of the skull
def outward(p, e=0.08): g = np.stack([SOLID(p + np.eye(3)[k] * e) - SOLID(p - np.eye(3)[k] * e) for k in range(3)], 1); return g / np.maximum(np.linalg.norm(g, axis=1), 1e-6)[:, None]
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
MX = -0.07                                               # the middle of the brain in this scan
SKIP = None                                              # the vessel it runs into
TAKEN = []                                               # (points, radius) of what lies there already
SIDE = 0                                                 # the half that is being fitted
def cost(a, b, how, r):                                  # price of every cube of a box; a, b: its corners in cubes
    s = tuple(slice(i, j) for i, j in zip(a, b)); B_, N_, O_, E_, G_ = B[s], NB[s], O[s], E[s], G[s]; free = np.clip(B_, 0, None)
    if how == 'bone': c = 1 + 7 * np.clip((N_ - r - 0.05) / 0.35, 0, 1) + 14 * np.clip(-B_ / 0.12, 0, 1) + 30 * np.clip((E_ - .45) / .15, 0, 1)            # a sinus: in its groove on the inside of the skull
    elif how == 'free': c = 1 + 14 * np.clip((r - B_) / 0.12, 0, 2)                                             # in the open space
    elif how == 'in': c = np.ones(B_.shape, 'f4')                                                                # through the tissue (perforating arteries)
    else: c = 1 + 2.5 * np.clip((free - 0.18) / 0.3, 0, 1) - 0.45 * np.clip(1 - G_ / 0.3, 0, 1) + 26 * np.clip(-B_ / 0.12, 0, 1) * np.clip((G_ - 0.04) / 0.1, 0.03, 1)      # on the surface, rather in a groove, or down between two gyri
    c = c + 160 * np.clip((r * 0.6 - N_) / 0.1, 0, 1) + 60 * np.clip((r * 0.6 - O_) / 0.1, 0, 1)
    if SIDE: x = (LO[0] + (np.arange(a[0], b[0]) + .5) * H - MX) * SIDE; c = c + (22 * np.clip((x + r * .8) / .1, 0, 1))[:, None, None]
    for P, q, k in TAKEN:
        if k == SKIP: continue
        g = np.round((P - LO) / H - .5).astype(int) - a; w = int(np.ceil((q + r) / H)); m = ((g > -w) & (g < np.array(c.shape) + w)).all(1)
        if m.any():
            t = np.zeros(c.shape, bool); k = g[m]; k = k[((k >= 0) & (k < c.shape)).all(1)]
            if len(k): t[tuple(k.T)] = 1; c = c + 9 * (nd.distance_transform_edt(~t) * H < (q + r) * 0.9)
    return c
def corridor(lines, a, shape):                           # how much dearer a cube is that lies off the line through the landmarks; wide: a stretch between places that are only somewhere on the surface
    f = None
    for w in (0, 1):
        t = np.zeros(shape, bool)
        for Q, x in lines:
            if x == w: g = np.round((even(Q, .04) - LO) / H - .5).astype(int) - a; g = g[((g >= 0) & (g < shape)).all(1)]; t[tuple(g.T)] = 1
        if t.any(): d = nd.distance_transform_edt(~t) * H; k = (0.12, 0.45)[w]; c = 1 + np.clip((d - k) / k, 0, None) ** 2 * (1, .6)[w]; f = c if f is None else np.minimum(f, c)
    return f
def route(lines, how, r, margin=1.3):                    # from the first landmark to the last, near the line through the others
    from skimage.graph import MCP_Geometric
    P = [lines[0][0][0], lines[-1][0][-1]]; Q = np.vstack([l for l, _ in lines]); a = np.maximum(np.floor((Q.min(0) - margin - LO) / H).astype(int), 0); b = np.minimum(np.ceil((Q.max(0) + margin - LO) / H).astype(int), N)
    c = cost(a, b, how, r); f = corridor(lines, a, c.shape); c = np.where(f > 60, -1, c * f)
    s, e = [tuple(np.clip(np.round((x - LO) / H - .5).astype(int) - a, 0, b - a - 1)) for x in (P[0], P[-1])]; m = MCP_Geometric(c); m.find_costs([s], [e]); w = np.array(m.traceback(e)); return np.vstack([P[0], LO + (w[1:-1] + a + .5) * H, P[-1]])
def unloop(P, h=0.05):                                   # a line that comes back to itself takes the short way
    P = even(P, h); i = 0; out = []
    while i < len(P):
        out.append(P[i]); d = np.linalg.norm(P[i + 1:] - P[i], axis=1); w = np.arange(1, len(d) + 1) * h; j = np.flatnonzero((d < 0.16) & (w > 0.4)); i = i + 1 + int(j[-1]) if len(j) else i + 1
    return np.array(out)
# ---------------- smooth, and off everything it touches ----------------
def relax(P, r, how='surf', ends=(1, 1), rounds=220, h=0.07, hold=None, sink=0.8, stiff=0.25, gap=0.2):
    P = even(P, h); n = len(P); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r)); near = [t for t in TAKEN if t[2] != SKIP]; T = cKDTree(np.vstack([t[0] for t in near])) if near else None; R = np.concatenate([np.full(len(t[0]), t[1]) for t in near]) if near else None
    P0 = P.copy(); W = np.ones(n); W[0] = 0 if ends[0] else 1; W[-1] = 0 if ends[1] else 1
    for k in range(rounds):
        L = np.zeros_like(P); L[1:-1] = (P[:-2] + P[2:]) / 2 - P[1:-1]; S = np.zeros_like(P); S[1:-1] = L[1:-1] - (np.vstack([L[:1] * 0, L[1:-2]]) + np.vstack([L[2:-1], L[:1] * 0])) / 2 * 0.9; M = np.zeros_like(P)
        if how in ('surf', 'free'):
            b = at(B, P); g = grad(B, P); d = r * sink - b; u = at(G, P); push = np.where(d > 0, np.minimum(d, 0.05) * 0.5 * np.clip(u / 0.12 - 0.25, 0, 1), np.maximum(d, -0.03) * 0.12 if how == 'surf' else 0); M += g * push[:, None]
            if how == 'surf': M -= grad(G, P) * (np.where(u < 0.35, np.minimum(u, 0.05), 0) * 0.12)[:, None]
        if how == 'bone':
            q = at(NB, P); g = grad(NB, P); d = r * 0.9 - q; M += g * np.where(d > 0, np.minimum(d, 0.05) * 0.5, np.maximum(d, -0.04) * 0.2)[:, None]; b = at(B, P); d = r * 0.7 - b; M += grad(B, P) * (np.clip(d, 0, 0.05) * 0.25)[:, None]; e = at(E, P); M -= grad(E, P) * (np.clip(e - .45, 0, .05) * .7)[:, None]
        elif how == 'scalp': M += outward(P) * (np.clip(r + gap - SOLID(P), -.02 if gap > .15 else 0, .05) * .5)[:, None]
        elif how == 'lead': q = at(NB, P); d = r * .9 - q; M += grad(NB, P) * (np.clip(d, 0, 0.04) * 0.25)[:, None]
        else: q = at(NB, P); d = r + 0.01 - q; M += grad(NB, P) * (np.clip(d, 0, 0.06) * 0.6)[:, None]
        o = at(O, P); d = r * 0.9 - o; M += grad(O, P) * (np.clip(d, 0, 0.05) * 0.5)[:, None]
        if T is not None:
            dd, i = T.query(P, k=1, workers=1); need = R[i] + r + 0.005; f = np.clip(need - dd, 0, 0.06) * 0.35; f *= np.clip((np.linalg.norm(P - P[0], axis=1) - 1.6 * R[i] - r) / 0.25, 0, 1) if ends[0] else 1; f *= np.clip((np.linalg.norm(P - P[-1], axis=1) - 1.6 * R[i] - r) / 0.25, 0, 1) if ends[1] else 1; M += (P - T.data[i]) / np.maximum(dd, 1e-6)[:, None] * f[:, None]
        M = nd.gaussian_filter1d(M, 1.5, axis=0, mode='nearest') + stiff * S
        if hold is not None: M += (P0 - P) * hold
        P = P + M * W[:, None]
        if SIDE and how == 'surf': x = (P[:, 0] - MX) * SIDE + r * .8; P[:, 0] -= np.clip(x, 0, .02) * SIDE * W * np.clip(np.linalg.norm(P - P[0], axis=1) / .3 - .5, 0, 1) * (np.clip(np.linalg.norm(P - P[-1], axis=1) / .3 - .5, 0, 1) if ends[1] else 1)
        if k % 20 == 19: P = np.vstack([P[:1], even(P, length(P) / (n - 1))[1:-1], P[-1:]])
    return P
def soft(P, s):                                          # smooths a line over s of its points and keeps both ends where they are
    m = int(4 * s) + 1; P = np.asarray(P, float); m = min(m, len(P) - 1); Q = np.vstack([2 * P[0] - P[m:0:-1], P, 2 * P[-1] - P[-2:-m - 2:-1]]); return nd.gaussian_filter1d(Q, s, axis=0, mode='nearest')[m:m + len(P)]
def thin(P, tol=0.022):                                  # the fewest points through which the simulator's line stays within tol
    P = np.asarray(P, float); keep = [0, len(P) - 1]
    while True:
        D = dense(P[keep], 0.03); d, _ = cKDTree(D).query(P); i = int(d.argmax())
        if d[i] < tol or len(keep) > 60: return P[keep]
        keep = sorted(set(keep + [i])) if i not in keep else sorted(set(keep + [int(np.argsort(-d)[k]) for k in range(1, 6)]))

# ---------------- landmarks (right side; x is turned round for the left) ----------------
# key: (parent, how it lies, radius at the start, radius at the end, [landmarks], {more})
# how: surf = on the surface of the brain, bone = in the grooves inside the skull, lead = through the landmarks as they are (canals, orbit, neck)
# one: a vessel in the middle; to: ends at that vessel; start: free at the end where it would meet its parent; before, after: goes on into its old course in the neck; sink: how far it stands off the surface, in radii
def out(z, y): return ('out', z, y)                      # the outermost place of the half at this height and depth
def mid(z, y): return ('mid', z, y)                      # the same on its inner surface, at the middle
def top(z, x): return ('top', z, x)
def low(z, x): return ('low', z, x)
OLD = json.load(open(REPO + 'vascular/vessels.json'))['v']; OLD = {v['k']: v for v in OLD}
NECK = {k + s: [tuple(p) for p in OLD[k + s]['pts'] if p[1] < y] for k, y in (('vert', 149.55), ('iju', 147.6)) for s in ('_R', '_L')}      # below the skull they stay as they are
ARTERIES = {
  'vert': ('sub', 'lead', .17, .15, [(-1.33, 149.85, 7.85), (-1.3, 150.3, 8.4), (-1.05, 150.75, 8.95), (-.55, 151.1, 9.32), (-.07, 151.35, 9.52)], {'before': 1, 'to': 'basilar'}),
  'ica':  ('cca', 'lead', .24, .2, [(-2.6, 143.4, 11), (-2.89, 145.31, 9.96), (-2.87, 147.46, 9.54), (-2.95, 149.2, 9.25), (-2.9, 150.3, 9.3), (-2.8, 151, 9.55), (-2.45, 151.35, 10.15), (-1.95, 151.6, 10.6), (-1.6, 152.25, 10.75), (-1.35, 152.85, 11.15), (-1.3, 153.2, 11.75), (-1.2, 153.75, 12.15), (-1.2, 154.15, 12), (-1.35, 154.42, 11.65)], {}),
  'mca':  ('ica', 'surf', .135, .12, [(-1.35, 154.42, 11.65), (-1.8, 154.35, 11.95), (-2.3, 154.32, 12.15), (-2.8, 154.35, 12.15), (-3.15, 154.65, 12.1), (-3.3, 154.95, 12)], {}),
  'aca':  ('ica', 'surf', .11, .05, [(-1.35, 154.42, 11.65), (-.95, 154.55, 11.9), (-.5, 154.6, 12.12), (-.2, 154.8, 12.35), (-.17, 155.4, 12.9), (-.17, 156.3, 13.75), (-.17, 157.5, 13.95), (-.17, 158.6, 12.9), (-.17, 158.95, 11), (-.17, 158.85, 9.4), (-.17, 158.4, 7.6), (-.17, 157.5, 6)], {}),
  'mcas': ('mca', 'surf', .1, .085, [(-3.3, 154.95, 12), (-3.65, 155.6, 12.1), (-4.05, 156.2, 12.1), (-4.3, 156.8, 11.6), (-4.35, 156.8, 10.9), (-4.4, 156.85, 10.1)], {}),
  'mcai': ('mca', 'surf', .1, .085, [(-3.3, 154.95, 12), (-3.75, 155.5, 11.7), (-4.15, 155.8, 11), (-4.3, 155.75, 10.3), (-4.4, 155.7, 9.5), (-4.5, 155.8, 8.7)], {}),
  'basilar': ('vert', 'surf', .16, .15, [(-.05, 151.3, 9.5), (0, 152.1, 10), (0, 153, 10.35), (0, 153.95, 10.6)], {'one': 1, 'sink': .5, 'start': 1}),
  'pca':  ('basilar', 'surf', .11, .06, [(0, 153.95, 10.62), (-.5, 154.05, 10.7), (-.95, 154.25, 10.68), (-1.6, 154.25, 10.3), (-2, 154.25, 9.5), (-1.95, 154.3, 8.6), (-1.6, 154.45, 7.6), (-1.35, 154.6, 6.7), (-1.1, 154.9, 5.6), mid(4.2, 155.6), mid(2.8, 155.6), mid(1.1, 155.2)], {}),
  'pcom': ('ica', 'surf', .06, .055, [(-1.2, 154.05, 11.95), (-1.1, 154.15, 11.4), (-.95, 154.25, 10.68)], {'to': 'pca'}),
  'achor': ('ica', 'surf', .045, .035, [(-1.3, 154.3, 11.75), (-1.6, 154.5, 11), (-1.75, 154.6, 10.5), (-2.15, 154.65, 9.8), (-2.55, 154.75, 9.2), (-2.8, 154.75, 8.6)], {}),
  'ophth': ('ica', 'lead', .07, .04, [(-1.25, 153.55, 12.15), (-1.45, 153.47, 12.65), (-1.6, 153.28, 13.05), (-2.05, 153.1, 13.5), (-2.65, 152.98, 14.1), (-2.85, 153.35, 14.5), (-2.4, 153.62, 14.85), (-1.8, 153.5, 15.2), (-1.42, 153.2, 15.7), (-1.45, 153.1, 16.4), (-1.62, 153.2, 17), (-1.56, 153.6, 17.4)], {'to': None}),
  'cra':  ('ophth', 'lead', .025, .02, [(-2.65, 152.98, 14.1), (-2.85, 152.82, 14.7), (-2.95, 152.9, 15.3), (-3.02, 153.05, 15.8), (-3.06, 153.07, 16.4)], {}),
  'lacr': ('ophth', 'lead', .03, .025, [(-2.85, 153.35, 14.5), (-3.35, 153.8, 15), (-3.72, 153.95, 15.8), (-3.88, 153.8, 16.6), (-3.9, 153.4, 17.2)], {}),
  'peth': ('ophth', 'lead', .03, .025, [(-1.8, 153.5, 15.2), (-1.35, 153.45, 15.35), (-.95, 153.05, 15.6), (-.4, 152.8, 16)], {}),
  'sca':  ('basilar', 'surf', .08, .045, [(0, 153.75, 10.6), (-.5, 153.6, 10.6), (-1.2, 153.5, 10.3), (-1.75, 153.45, 9.4), (-1.95, 153.5, 8.5), (-2.2, 153.5, 7.6), (-2.4, 153.7, 6.8), top(5.2, -2.6), top(3.9, -2.9)], {'stem': 1}),
  'aica': ('basilar', 'surf', .06, .035, [(-.02, 151.75, 9.9), (-.8, 151.6, 9.75), (-1.6, 151.6, 9.0), (-2.3, 151.55, 8.1), (-3.2, 151.4, 7.6), (-4.1, 151, 7.1), (-4.5, 150.6, 6.2)], {}),
  'laby': ('aica', 'lead', .025, .02, [(-2.3, 151.55, 8.4), (-2.9, 151.75, 8.65), (-3.6, 151.9, 8.9), (-4.4, 152, 9.1)], {}),
  'asa':  ('vert', 'surf', .05, .049, [(-.45, 151, 9.35), (-.09, 150.5, 9.05), (-.07, 149.7, 8.5), (-.07, 148.8, 7.95), (-.05, 148, 7.65)], {'mono': 1}),
  'pica': ('vert', 'surf', .08, .04, [(-1.15, 149.8, 7.9), (-1.35, 149.7, 7.3), (-1.2, 149.35, 6.7), (-.75, 149.6, 6.3), (-.55, 150.1, 5.9), (-.75, 150.3, 5.1), (-1.5, 150.1, 4.5), (-2.4, 150.3, 4.3)], {}),
  'pont0': ('basilar', 'surf', .03, .018, [(-.1, 153.35, 10.45), (-.9, 153.3, 10.3), (-1.6, 153.1, 9.7)], {}),
  'pont1': ('basilar', 'surf', .03, .018, [(-.1, 152.75, 10.25), (-.9, 152.7, 10.1), (-1.7, 152.55, 9.5)], {}),
  'pont2': ('basilar', 'surf', .03, .018, [(-.1, 152.15, 10.05), (-.9, 152.1, 9.9), (-1.7, 152, 9.3)], {}),
  'heub': ('aca', 'surf', .035, .022, [(-.22, 154.95, 12.55), (-.8, 154.75, 12.1), (-1.5, 154.7, 11.95), (-2.1, 154.9, 11.75)], {}),
  'mma':  ('maxa', 'bone', .07, .045, [(-4.74, 149.68, 11.97), (-3.95, 150.95, 11.55), (-3.6, 151.75, 11.4), (-4.3, 152.35, 11.75), (-5.1, 153.2, 12.2), (-5.55, 154.4, 12.3), (-5.9, 155.6, 12), (-6.25, 157, 11.2), (-6.3, 158.4, 10.6), (-6, 159.8, 10.2), (-5.3, 161.2, 9.9)], {'straight': 1, 'hold': .02}),
  'mmap': ('mma', 'bone', .055, .035, [(-5.1, 153.2, 12.2), (-5.9, 154.2, 11.2), (-6.4, 155.2, 9.8), (-6.55, 156.1, 8.2), (-6.5, 157.1, 6.4), (-6.1, 158.2, 4.8), (-5.4, 159.4, 3.5)], {'straight': 1, 'hold': .02}),
  'occa': ('eca', 'scalp', .1, .055, [(-3.35, 145.54, 11.94), (-4.4, 146.8, 10.6), (-5, 148.2, 8.6), (-4.95, 149.3, 6.5), (-4.65, 150.4, 4), (-4, 151.9, 2.2), (-3.6, 153.6, 1), (-3.15, 155.3, .3), (-2.55, 157, .05)], {'straight': 1, 'hold': .01}),
  'mcb6': ('mcas', 'surf', .06, .03, [out(15.4, 155.4)], {}),
  'mcb0': ('mcas', 'surf', .07, .03, [out(12.4, 157.2), out(14, 160.4)], {}),
  'mcb1': ('mcas', 'surf', .07, .03, [out(10.4, 158.4), out(9.5, 162.2)], {'part': (.3, 1)}),
  'mcb7': ('mcas', 'surf', .07, .03, [out(9.6, 157.8), out(8.4, 160.4), out(7.2, 162.2)], {'part': (.5, 1)}),
  'mcb2': ('mcas', 'surf', .07, .03, [out(8.2, 157.7), out(7.2, 160.3), out(5.5, 161.7)], {'part': (.7, 1)}),
  'mcb8': ('mcai', 'surf', .07, .03, [out(7.2, 157.6), out(5.2, 158.9), out(3.7, 160.7)], {'part': (.7, 1)}),
  'mcb3': ('mcai', 'surf', .07, .03, [out(6.2, 156.9), out(4.2, 157.4), out(2.2, 158.4)], {'part': (.75, 1)}),
  'mcb9': ('mcai', 'surf', .065, .03, [out(7.4, 156.7), out(5.2, 155.9), out(2.2, 155.4)], {'part': (.6, 1)}),
  'mcb10': ('mcai', 'surf', .06, .03, [out(8.6, 156.9), out(6.8, 155.2), out(4.6, 153.8)], {'part': (.4, 1)}),
  'mcb4': ('mcai', 'surf', .06, .03, [out(9.9, 156.8), out(8.8, 155.2), out(7.8, 153.7)], {'part': (.3, .9)}),
  'mcb5': ('mcai', 'surf', .06, .03, [out(11.4, 155), out(10.6, 153.2)], {}),
  'mcb11': ('mca', 'surf', .055, .03, [(-3.2, 154.4, 12.9), out(12.7, 154.2)], {}),
  'acb0': ('aca', 'surf', .055, .03, [mid(13.6, 155.2), mid(15.4, 155.2)], {}),
  'acb1': ('aca', 'surf', .055, .03, [mid(15.2, 157.2), mid(16.9, 158.2)], {}),
  'cma':  ('aca', 'surf', .075, .045, [mid(14.7, 158.2), mid(13.6, 159.6), mid(11, 160), mid(8.2, 159.8), mid(6.9, 159.7)], {}),
  'acb2': ('cma', 'surf', .055, .03, [mid(14.6, 160.6), top(14, -.9)], {}),
  'acb3': ('cma', 'surf', .055, .03, [mid(11.6, 161.6), top(11, -1.1)], {}),
  'acb4': ('cma', 'surf', .055, .03, [mid(8.9, 161.8), top(8.4, -1.1)], {}),
  'acb5': ('cma', 'surf', .05, .03, [mid(6.2, 161.4), top(6, -.9)], {}),
  'acb6': ('aca', 'surf', .05, .03, [mid(5.2, 158.6), mid(3.7, 160.4), mid(2.6, 160)], {'part': (.7, 1)}),
  'pcb0': ('pca', 'surf', .06, .03, [(-2.3, 153.6, 9.4), low(9.6, -3.4), low(10.4, -4.6)], {}),
  'pcb1': ('pca', 'surf', .065, .03, [low(7, -3), low(5.6, -4.2), low(4.2, -4.9)], {'part': (.3, .7)}),
  'pcb2': ('pca', 'surf', .06, .03, [mid(3.4, 156.9), mid(1.9, 157.6)], {'part': (.5, .9)}),
  'scb':  ('sca', 'surf', .055, .03, [top(6.2, -.9), top(4.6, -.6)], {'stem': 1}),
}
# perforating arteries go straight up into the tissue
PERF = {'lstr0': ('mca', .3, [(-.15, .55, -.25), (-.35, 1.25, -.75), (-.45, 2.1, -1.3)]), 'lstr1': ('mca', .5, [(-.12, .55, -.35), (-.35, 1.3, -.9), (-.5, 2.3, -1.6)]), 'lstr2': ('mca', .7, [(-.1, .55, -.4), (-.2, 1.35, -1.1), (-.3, 2.4, -1.9)]),
  'thal0': ('pca', .035, [(-.05, .45, -.25), (-.15, 1.1, -.75), (-.35, 1.8, -1.2)]), 'thal1': ('pca', .2, [(-.1, .5, -.2), (.1, 1.1, -.5), (.35, 1.8, -.8)])}
VEINS = {
  'iju':  ('ij', 'lead', .32, .42, [(-3, 150.1, 8.35), (-3.35, 149.4, 8.4), (-3.7, 148.7, 7.9), (-3.97, 148.15, 7.46)], {'after': 1, 'start': 1}),
  'sss':  ('sig', 'bone', .16, .34, [(0, 155.3, 16.6), (0, 157.5, 16.9), (0, 160, 15.8), (0, 162, 13.2), (0, 163, 9.5), (0, 162.9, 6.5), (0, 161.8, 3.8), (0, 159.5, 1.7), (0, 157, 1), (0, 154.8, 1.1), (0, 153.2, 1.5)], {'one': 1, 'plane': 1}),
  'sig':  ('iju', 'bone', .3, .36, [(-.07, 153.2, 1.5), (-1.2, 153.2, 1.5), (-2.4, 153.2, 2.1), (-4, 153.1, 3.4), (-5.4, 152.9, 5.2), (-6, 152.7, 6.8), (-5.8, 152.2, 7.5), (-5.2, 151.4, 7.5), (-4.5, 150.7, 7.4), (-3.7, 150.35, 7.7), (-3.05, 150.15, 8.5)], {'start': 1, 'straight': 1, 'hold': .03}),
  'strs': ('sig', 'free', .2, .24, [(0, 155.15, 5.2), (0, 154.5, 4.1), (0, 153.8, 2.8), (0, 153.2, 1.5)], {'one': 1, 'plane': 1, 'sink': .3}),
  'iss':  ('strs', 'free', .07, .11, [(0, 160.2, 12), (0, 160.1, 9.5), (0, 159.2, 7), (0, 157.8, 5.2), (0, 156.4, 4.7), (0, 155.15, 5.2)], {'one': 1, 'plane': 1, 'sink': .3}),
  'galen': ('strs', 'free', .17, .19, [(0, 155.3, 6.6), (0, 154.95, 5.9), (0, 155.15, 5.2)], {'one': 1, 'plane': 1, 'sink': .3}),
  'icerv': ('galen', 'in', .06, .09, [(-.25, 156.75, 10.3), (-.16, 156.8, 9.3), (-.15, 156.5, 8.2), (-.13, 155.9, 7.2), (0, 155.3, 6.6)], {}),
  'bvr':  ('galen', 'surf', .06, .09, [(-1.9, 154.75, 11.4), (-1.75, 154.65, 10.6), (-2.1, 154.7, 9.6), (-2, 154.85, 8.3), (-1.2, 154.9, 7.3), (-.4, 155, 6.5), (0, 155.1, 6.2)], {}),
  'cav':  ('ips', 'lead', .19, .2, [(-1.68, 153.25, 12.3), (-1.68, 153.2, 11.9), (-1.7, 153, 11.3), (-1.6, 152.6, 10.75)], {'start': 1}),
  'sov':  ('cav', 'lead', .06, .07, [(-1.42, 152.93, 16.98), (-1.64, 153.12, 16.71), (-1.82, 153.3, 16.38), (-1.98, 153.45, 15.72), (-2.1, 153.35, 15), (-2, 153, 14.2), (-1.75, 152.75, 13.5), (-1.62, 152.95, 13), (-1.68, 153.25, 12.3)], {}),
  'ips':  ('iju', 'bone', .11, .12, [(-1.6, 152.6, 10.75), (-1.6, 152, 10.15), (-1.55, 151.5, 9.8), (-1.85, 151, 9.1), (-2.4, 150.5, 8.6), (-3.05, 150.15, 8.5)], {}),
  'sps':  ('sig', 'bone', .08, .1, [(-1.6, 152.6, 10.75), (-2.4, 152.9, 9.7), (-3.4, 153.2, 9.1), (-4.6, 153.35, 8.5), (-5.6, 153.1, 7.7), (-5.95, 152.75, 7.1)], {}),
  'smcv': ('cav', 'surf', .06, .12, [out(7.6, 157.6), out(10.3, 157.2), out(12.4, 155.8), (-3.4, 154.6, 13.2), (-2.4, 153.9, 12.9), (-1.75, 153.3, 12.5)], {}),
  'trol': ('sss', 'surf', .07, .13, [out(9.4, 157.5), out(8.6, 160.6), top(8.2, -2.2)], {'from': 'smcv'}),
  'mastem': ('sig', 'lead', .045, .05, [(-5.75, 150.8, 4.2), (-6.12, 151.4, 5.2), (-5.95, 151.85, 6.2), (-5.5, 152.1, 7.3)], {}),
  'labbe': ('sig', 'surf', .07, .13, [out(8.6, 157.2), out(7.4, 155.2), out(5.8, 153.8), (-5.6, 152.85, 5.6)], {'from': 'smcv'}),
  'bridg3': ('sss', 'surf', .05, .09, [out(15.8, 158.1), top(15.6, -1.4)], {}),
  'bridg0': ('sss', 'surf', .06, .11, [out(13.6, 158.7), top(13.9, -2)], {}),
  'bridg4': ('sss', 'surf', .06, .1, [out(11.7, 160), top(11.8, -1.8)], {}),
  'bridg1': ('sss', 'surf', .06, .11, [out(10.3, 160.4), top(10.1, -1.9)], {}),
  'bridg5': ('sss', 'surf', .06, .1, [out(6.4, 159.6), top(6, -2.1)], {}),
  'bridg2': ('sss', 'surf', .06, .11, [out(4.3, 158.6), top(4, -1.9)], {}),
  'bridg6': ('sss', 'surf', .05, .09, [out(1.9, 156.6), top(2, -1.6)], {}),
}

# ---------------- one side of the head ----------------
def turn(m, s): return np.array(m if s > 0 else (2 * MX - m[0], m[1], m[2]), float)
def first(P, ok): i = np.flatnonzero(ok); return P[i[0]] if len(i) else None
def spot(m, s, r, stem=0):                               # a landmark as a place; s: 1 right, -1 left; stem: on the cerebellum
    if not isinstance(m[0], str): return turn(m, s)
    how, z, q = m; L = lambda x, y: np.stack(np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), float(z)), 1)
    if how == 'out': P = L(-s * np.arange(8, .3, -.02) + MX, q); a = first(P, at(B, P) < r)
    elif how == 'mid': P = L(-s * np.arange(.1, 1.6, .02) + MX, q); a = first(P, at(B, P) < r); a = P[4] if a is None else a
    elif how == 'top': P = L(s * q + (0 if s > 0 else 2 * MX), np.arange(168, 150, -.02)); a = first(P, at(ST if stem else B, P) < r)
    else:                                                # the underside of the cerebrum: above the cerebellum where that lies below it
        P = L(s * q + (0 if s > 0 else 2 * MX), np.arange(148, 160, .02)); st = np.flatnonzero(at(ST, P) < r); k = st[-1] + 1 if len(st) else 0; b = at(B, P[k:]); g = np.flatnonzero(b > r * .9); j = k + (g[0] if len(g) and g[0] < 60 and len(st) else 0); a = first(P[j:], at(B, P[j:]) < r); a = P[j] if a is None else a
    if a is None:                                        # beyond the edge of this half: a little nearer to its middle
        if how == 'low' or abs(z - 8.5) + abs(q) < 1: raise SystemExit('no place for %s on side %s' % (m, s))
        return spot((how, z + (8.5 - z) * .03, q + ((156 if how != 'top' else 0) - q) * .03), s, r, stem)
    return a
def nearest(P, q): d = np.linalg.norm(P - q, axis=1); i = int(d.argmin()); return i, d[i]
def leave(trunk, P, how, r, margin=1.3, slow=0.5, part=(0, 1)):       # where a branch to the places P leaves its trunk: the way along the trunk counts half
    from skimage.graph import MCP_Geometric
    q = P[0]; lo, hi = np.minimum(trunk.min(0), q) - margin, np.maximum(trunk.max(0), q) + margin; a = np.maximum(np.floor((lo - LO) / H).astype(int), 0); b = np.minimum(np.ceil((hi - LO) / H).astype(int), N); c = cost(a, b, how, r)
    e = tuple(np.clip(np.round((q - LO) / H - .5).astype(int) - a, 0, b - a - 1)); m = MCP_Geometric(c); C, _ = m.find_costs([e]); T = np.clip(np.round((trunk - LO) / H - .5).astype(int) - a, 0, b - a - 1)
    w = np.r_[0, np.cumsum(np.linalg.norm(np.diff(trunk, axis=0), axis=1))]; k = np.array([C[tuple(slice(max(0, x - 1), x + 2) for x in t)].min() for t in T]) + slow * w / H; k[(w < max(min(.3, w[-1] / 3), part[0] * w[-1])) | (w > part[1] * w[-1])] += 1e6; i = int(k.argmin()); g = np.array(m.traceback(tuple(T[i]))); return trunk[i], LO + (g + a + .5) * H
DONE = {}                                                # key without side: the line, dense
FREE = 'bridg|smcv'                                      # veins that gather on the surface of the brain: they begin from almost nothing
def girth(key, r0, r1, x): return np.interp(x, [0, .05, .22, 1], [.42 * r0, .75 * r0, r0, r1]) if re.match(FREE, key) else np.interp(x, [0, 1], [r0, r1])
def fit(key, par, how, r0, r1, marks, o, s, vein=False):
    global SKIP
    SKIP = par if vein else None
    trunk = DONE.get(o.get('on', par)); r = (r0 + r1) / 2; P = [spot(m, s, r, o.get('stem')) for m in marks]; wide = [int(isinstance(m[0], str)) for m in marks]; way = None
    if o.get('one'): P = [np.array([MX, *p[1:]]) for p in P]
    if o.get('from') in DONE: P[0] = DONE[o['from']][nearest(DONE[o['from']], P[0])[0]]
    if trunk is not None and not o.get('start') and not o.get('before'):
        i = -1 if vein else 0; k, d = nearest(trunk, P[i])
        if d < 0.45: P[i] = trunk[k]
        else: q, way = leave(trunk, P[::-1] if vein else P, how, r, slow=0 if vein else .5, part=o.get('part', (0, 1))); P = P + [q] if vein else [q] + P; wide = wide + [1] if vein else [1] + wide
    if o.get('to') and o['to'] in DONE: k, d = nearest(DONE[o['to']], P[-1]); P[-1] = DONE[o['to']][k]
    seg = [(np.array([x, y]), max(u, v)) for x, y, u, v in zip(P[:-1], P[1:], wide[:-1], wide[1:])]; lead = how == 'lead' or o.get('straight')
    if way is not None: seg[-1 if vein else 0] = (way if vein else way[::-1], 1)
    if lead: old = [np.array(p, float) for p in o.get('old', [])]; W = dense(np.vstack(old + P if o.get('before') else P + old if o.get('after') else P), .05)
    else: W = unloop(route(seg, how, r)); W = even(nd.gaussian_filter1d(W, 4, axis=0, mode='nearest'), .05); W[0], W[-1] = P[0], P[-1]
    ends, sink = (1, 1 if lead or vein or o.get('to') or o.get('fix') else 0), o.get('sink', 1.1 if re.match('mcb|acb|pcb|scb|bridg|trol|labbe|smcv|cma', key) else .8)
    W = relax(W, [r0, r1], how, ends=ends, sink=sink, hold=o.get('hold', .12 if lead else None))
    if how != 'lead': W = relax(soft(W, max(1.6, (1.1 * max(r0, r1) + (.09 if vein else .04)) / .07)), [r0, r1], how, ends=ends, sink=sink, rounds=45)       # a wide vessel makes no sharp turn
    W = soft(W, 1.6)
    if o.get('one'): W[:, 0] = MX
    return W
def twigs(key, W, r0, r1, vein, every=1.0, reach=1.9):    # fine side branches on the surface: to the left and right by turns, rather along the grooves, each forking once
    global SKIP
    out = []; W = even(W, .05); n = len(W); w = np.arange(n) * length(W) / (n - 1); R = girth(key, r0, r1, w / w[-1]); up = (at(B, W) > R * .3) & (at(E, W) > -.3) & (at(NB, W) > -.1); k = 0; next_ = .14 if re.match(FREE, key) else .45; rng = np.random.default_rng(sum(map(ord, key)))
    def grow(W, i, side, L, rr, angles):                 # one of them, from the place i of the line W
        p = W[i]; t = W[min(len(W) - 1, i + 3)] - W[max(0, i - 3)]; t = t / np.linalg.norm(t) * (-1 if vein and rr > .024 else 1); c = np.cross(grad(B, p, .16)[0], t); best = None
        for a in angles:
            q = p + (np.cos(np.radians(a)) * t + side * np.sin(np.radians(a)) * c) * L
            for _ in range(25): q = q - grad(B, q, .16)[0] * np.clip(at(B, q)[0] - .05, -.12, .12)
            if SIDE and (q[0] - MX) * SIDE > -.08: continue
            free = min((np.linalg.norm(P - q, axis=1).min() - x for P, x, _ in TAKEN), default=9)
            if at(NB, q)[0] > .02 and free > .22 and (best is None or free > best[0] + .2): best = (free, q)
        if best is None: return None
        P = unloop(route([(np.array([p, best[1]]), 1)], 'surf', rr, .6))
        if length(P) > 2 * L or len(P) < 5: return None
        P = even(soft(even(P, .05), 3), .05); P[0] = p; m = len(P); x = np.arange(m) * .05; T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-6)[:, None]; C = np.cross(grad(B, P, .16), T)
        f, g = rng.uniform(.95, 1.35), rng.uniform(2.1, 3); wave = rng.uniform(.05, .085) * np.sin(2 * np.pi * x / f + rng.uniform(0, 6.3)) + .022 * np.sin(2 * np.pi * x * g / f + rng.uniform(0, 6.3))
        P = P + C * (wave * np.clip(x / .3, 0, 1))[:, None]; return relax(P, [rr, rr * .45], 'surf', ends=(1, 0), rounds=36, sink=1.6)
    SKIP = key
    while next_ < w[-1] - .35:
        i = int(np.searchsorted(w, next_)); rr = min(.62 * R[i] if R[i] > .035 else .75 * R[i], .036)
        P = grow(W, i, 1 if k % 2 else -1, reach * rng.uniform(.7, 1.3), rr, (55, 75, 35)) if up[i] else None
        if P is None: next_ += .2; k += 1; continue
        TAKEN.append((even(P, .06), .02, key + '~')); a = len(out); out.append((w[i] / w[-1], rr, P, -1)); m = len(P); j = int(m * rng.uniform(.38, .6)); Q = grow(P, j, 1 if rng.random() < .5 else -1, reach * rng.uniform(.4, .65), rr * .68, (50, 70)) if m > 12 else None
        if Q is not None: TAKEN.append((even(Q, .06), .015, key + '~')); out.append((j / (m - 1), rr * .68, Q, a))
        k += 1; next_ += (every if next_ > .3 else .5) * rng.uniform(.7, 1.3)
    SKIP = None; return out
TWIG = 'mcb|acb|pcb|cma|pca|sca|scb|aica|pica|bridg|trol|labbe|smcv'
def report(key, W, r0, r1):                              # how deep it lies: smallest gap to the skull, share inside the brain, largest gap to the surface of the brain
    W = np.asarray(W); q = (W > LO).all(1) & (W < HI).all(1); w = W[q]
    if not len(w): return
    r = np.interp(np.linspace(0, 1, len(w)), [0, 1], [r0, r1]); n, b, o = at(NB, w), at(B, w), at(O, w); print('%-8s %5.1f cm  bone %5.2f  optic %5.2f  in the brain %3d %%  from it %5.2f  deepest %5.2f' % (key, length(W), (n - r).min(), (o - r).min(), 100 * (b < -.02).mean(), b.max(), b.min()))
def half(s, only=None, talk=True):                       # everything of one side; s 0: the vessels in the middle
    global SIDE
    out = {}; SIDE = s
    for vein, T in ((False, ARTERIES), (True, VEINS)):
        for key, (par, how, r0, r1, marks, o) in T.items():
            if bool(o.get('one')) != (s == 0) or key in DONE or (only and key not in only) or (o.get('mono') and s < 0): continue
            old = NECK.get(key + ('_R' if s > 0 else '_L'), []);
            W = fit(key, par, how, r0, r1, marks, {**o, 'old': old}, s or 1, vein); DONE[key] = W; out[key] = W; TAKEN.append((even(W, .06), max(r0, r1) if vein else (r0 + r1) / 2, key)); talk and report(key + ('' if s == 0 else '_R' if s > 0 else '_L'), W, r0, r1)
    if s and not only:
        for key in [k for k in out if re.match(TWIG, k)]: t = {**ARTERIES, **VEINS}[key]; out['~' + key] = twigs(key, out[key], t[2], t[3], key in VEINS)
    return out
OUT = ('supor', 'suptr', 'paurv')                          # vessels of the scalp that ran through the skull in places: only moved out
NEW = {'mcb6': 'MCA lateral orbitofrontal branch', 'mcb7': 'MCA central sulcus (Rolandic) branch', 'mcb8': 'MCA posterior parietal branch', 'mcb9': 'MCA temporo-occipital branch', 'mcb10': 'MCA posterior temporal branch', 'mcb11': 'MCA temporopolar branch',
  'acb0': 'ACA orbitofrontal branch', 'acb1': 'ACA frontopolar branch', 'cma': 'callosomarginal artery', 'acb2': 'ACA anterior internal frontal branch', 'acb3': 'ACA middle internal frontal branch', 'acb4': 'ACA posterior internal frontal branch', 'acb5': 'ACA paracentral branch', 'acb6': 'ACA precuneal branch',
  'heub': 'recurrent artery (of Heubner)', 'pcb0': 'PCA anterior temporal branch', 'pcb1': 'PCA posterior temporal branch', 'pcb2': 'PCA parieto-occipital branch', 'scb': 'superior cerebellar artery, branch to the vermis', 'pont0': 'pontine artery 1', 'pont1': 'pontine artery 2', 'pont2': 'pontine artery 3',
  'thal0': 'thalamoperforating artery', 'thal1': 'thalamogeniculate artery', 'bvr': 'basal vein (of Rosenthal)', 'smcv': 'superficial middle cerebral vein', 'bridg3': 'bridging vein 4 (cortex to sagittal sinus)', 'bridg4': 'bridging vein 5 (cortex to sagittal sinus)', 'bridg5': 'bridging vein 6 (cortex to sagittal sinus)', 'bridg6': 'bridging vein 7 (cortex to sagittal sinus)'}
NAMES = {'mcb0': 'MCA prefrontal branch', 'mcb1': 'MCA precentral (motor strip) branch', 'mcb2': 'MCA anterior parietal branch', 'mcb3': 'MCA angular branch', 'mcb4': 'MCA middle temporal branch', 'mcb5': 'MCA anterior temporal branch'}      # better names for old ones
def write(M, R, L):                                      # M, R, L: the lines of the middle and of the two sides
    J = json.load(open(REPO + 'vascular/vessels.json')); V = J['v']; at_ = {v['k']: v for v in V}; T = {**ARTERIES, **VEINS}; line = {**M, **{k + '_R': w for k, w in R.items() if k[0] != '~'}, **{k + '_L': w for k, w in L.items() if k[0] != '~'}}
    if 'asa_R' in line: line['asa'] = line.pop('asa_R')
    done = {}
    def put(k, P, r, par, dir_, e=None, name=None):
        b, side = (k[:-2], k[-1]) if k[-2:] in ('_R', '_L') else (k, 'M'); v = at_.get(k); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; x = d / d[-1]
        if v is None:
            v = {'k': k, 'n': (('Right ' if side == 'R' else 'Left ') if side != 'M' else '') + NEW[b], 'kind': 'a' if dir_ == 'out' else 'v', 'side': side, 'parent': par}; V.append(v); at_[k] = v; v['e'] = 2 if dir_ == 'out' else 6
            if dir_ == 'out': v['term'] = 1
        if b in ('trol', 'labbe'): v['e'] = 3                # opens into the vein of the Sylvian fissure at its beginning too
        if b in NAMES: v['n'] = ('Right ' if side == 'R' else 'Left ') + NAMES[b]
        v['parent'] = par; v['pts'] = [[round(float(c), 3) for c in p] for p in P]; v['r'] = [round(float(c), 4) for c in np.interp(x, np.linspace(0, 1, len(r)), r)]; done[k] = dir_
        if b not in ('ica', 'vert', 'iju', 'ophth', 'cra', 'lacr', 'peth', 'sov', 'occa', 'mastem', 'laby', 'mma', 'mmap', 'asa'): v['cereb'] = 1      # drawn nearly as thin as they are
    for k, W in line.items():
        b = k[:-2] if k[-2:] in ('_R', '_L') else k; t = T[b]; par = t[0] if t[0] in line and k[-2:] not in ('_R', '_L') else t[0] + (k[-2:] if k[-2:] in ('_R', '_L') else '_R'); par = t[0] if t[0] in ('basilar', 'sss', 'strs', 'galen') else par
        P = thin(W, 0.02 if len(W) > 40 else 0.012)
        if b == 'asa': P = np.vstack([P, [p for p in OLD['asa']['pts'] if p[1] < P[-1][1] - .8]])
        r = OLD['asa']['r'] if b == 'asa' else girth(b, t[2], t[3], np.linspace(0, 1, 41))
        put(k, P, r, par if b not in ('ica', 'vert', 'iju', 'mma', 'occa') else OLD[k]['parent'], 'in' if b in VEINS else 'out')
    D = {k: dense(at_[k]['pts'], .04) for k in done}
    for s, q in ((1, '_R'), (-1, '_L')):                 # the perforating arteries, and the bridge between the two anterior cerebral arteries
        for b, (par, f, off) in PERF.items():
            W = D[par + q]; w = np.r_[0, np.cumsum(np.linalg.norm(np.diff(W, axis=0), axis=1))]; p = W[int(np.searchsorted(w, f * w[-1]))]; put(b + q, np.array([p] + [p + np.array([x * s, y, z]) for x, y, z in off]), [.028, .018], par + q, 'out')
    if 'aca_R' in done and 'aca_L' in done:
        a, b = [D['aca' + q][:int(3.2 / .04)] for q in ('_R', '_L')]; i = int(np.argmin(np.abs(a[:, 1] - 154.9) + (np.arange(len(a)) < 15) * 9)); j, _ = nearest(b, a[i]); m = (a[i] + b[j]) / 2 + [0, .02, .05]; put('acom', np.array([a[i], m, b[j]]), [.075, .075], 'aca_R', 'out')
    # where every branch sits on its parent; what hangs on a moved vessel comes along
    for v in V:
        p = at_.get(v.get('parent')); k = v['k']
        if not p or (k not in done and p['k'] not in done): continue
        dir_ = done.get(k) or ('out' if v['kind'] == 'a' or k in ('rpv', 'lpv') else 'in'); C = np.array(v['pts'], float); q = C[0 if dir_ == 'out' else -1]; W = dense(p['pts'], .03); i, d = nearest(W, q)
        if k not in done and d > .02:
            g = W[i] - q; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; l = l if dir_ == 'out' else l[-1] - l; C = C + g * np.exp(-l / 1.0)[:, None]; v['pts'] = [[round(float(c), 3) for c in x] for x in C]; q = C[0 if dir_ == 'out' else -1]; print('  comes along: %-9s %.2f cm' % (k, d))
        Q = np.array(p['pts'], float); best = (9, 0); w = 0; full = length(Q)
        for a, b in zip(Q[:-1], Q[1:]): u = np.clip(np.dot(q - a, b - a) / max(np.dot(b - a, b - a), 1e-9), 0, 1); e = np.linalg.norm(a + u * (b - a) - q); l = np.linalg.norm(b - a); best = min(best, (e, w + u * l)); w += l
        v['tp'] = round(best[1] / full, 4)
    for s, q, D_ in ((1, '_R', R), (-1, '_L', L)):       # the fine side branches, as part of the vessel they belong to: [where, radius, points, number of the side branch it leaves from]
        for k, t in D_.items():
            if k[0] == '~': at_[k[1:] + q]['tw'] = [[round(float(u), 3), round(float(r), 4), [[round(float(c), 2) for c in p] for p in thin(P, .024)]] + ([a] if a >= 0 else []) for u, r, P, a in t]
    from_ = [k + q for k in OUT for q in ('_R', '_L') if k + q in at_]
    for k in from_:                                      # vessels of the scalp
        v = at_[k]; P = dense(v['pts'], .05)
        if (SOLID(P) < v['r'][0]).any(): global TAKEN; TAKEN = []; Q = thin(relax(P, [v['r'][0], v['r'][-1]], 'scalp', rounds=160, hold=.004, gap=.06), .02); x = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; v['r'] = [round(float(c), 4) for c in np.interp(x / x[-1], np.linspace(0, 1, len(v['r'])), v['r'])]; v['pts'] = [[round(float(c), 3) for c in p] for p in Q]; done[k] = 'out' if v['kind'] == 'a' else 'in'; print('  moved out of the skull:', k)
    json.dump(J, open(REPO + 'vascular/vessels.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(len(V), 'vessels,', len(done), 'of them laid')
def both(s): return half(s, talk=False)
def main():
    init(); M = half(0, talk=False)
    from multiprocessing import Pool
    with Pool(2) as p: R, L = p.map(both, (1, -1))
    for q, D in (('', M), ('_R', R), ('_L', L)):
        for k, W in D.items():
            if k[0] != '~': t = {**ARTERIES, **VEINS}[k]; report(k + q, W, t[2], t[3])
        print(sum(len(W) for k, W in D.items() if k[0] == '~'), 'fine side branches', q)
    write(M, R, L)
if __name__ == '__main__': main()
