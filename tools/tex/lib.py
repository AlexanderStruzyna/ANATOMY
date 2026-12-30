"""Helpers for the tissue surface pictures (tools/tex/gen.py). Everything here tiles seamlessly: a picture is a torus.
numpy only. Pictures are float arrays in 0..1 unless said otherwise."""
import numpy as np

def rng(seed): return np.random.default_rng(seed)

def freq(n):
    """cycles per tile along x and y for an n x n rfft2 layout"""
    ky = np.fft.fftfreq(n) * n
    kx = np.fft.rfftfreq(n) * n
    return np.meshgrid(kx, ky)

def field(n, filt, seed):
    """Gaussian random field with the given spectral filter (function of kx, ky in cycles per tile). Zero mean, unit std."""
    w = rng(seed).standard_normal((n, n))
    kx, ky = freq(n)
    f = filt(kx, ky).astype(np.float64); f[0, 0] = 0
    out = np.fft.irfft2(np.fft.rfft2(w) * f, s=(n, n))
    s = out.std()
    return (out - out.mean()) / (s if s > 1e-12 else 1)

def band(k0, bw):
    """isotropic band around k0 cycles per tile"""
    return lambda kx, ky: np.exp(-((np.hypot(kx, ky) - k0) / bw) ** 2)

def power(beta, kmin=1, kmax=1e9):
    """1/k^beta between kmin and kmax (cloudy at high beta, gritty at low)"""
    def f(kx, ky):
        k = np.hypot(kx, ky); k[k == 0] = 1
        return k ** (-beta) * (k >= kmin) * np.exp(-(k / kmax) ** 2)
    return f

def fibres(n, seed, kmin=18, kmax=140, kymax=2.0, beta=0.6):
    """Irregular fibres along y: every width from kmin to kmax cycles across, long along y. Unit std."""
    def f(kx, ky):
        ax = np.abs(kx); ax[ax == 0] = 1e-6
        return (ax >= kmin) * np.exp(-(ax / kmax) ** 2) * ax ** (-beta) * np.exp(-(ky / kymax) ** 2)
    return field(n, f, seed)

def streak(kx0, bwx, kymax, beta=0.0):
    """fibres running along y (v): many cycles across x (around kx0), few along y (below kymax)"""
    def f(kx, ky):
        a = np.exp(-((np.abs(kx) - kx0) / bwx) ** 2) * np.exp(-(ky / kymax) ** 2)
        if beta:
            k = np.hypot(kx, ky); k[k == 0] = 1; a = a * k ** (-beta)
        return a
    return f

def blur(a, sigma):
    """periodic Gaussian blur, sigma in pixels (per axis if a pair is given)"""
    n = a.shape[0]
    kx, ky = freq(n)
    sx, sy = (sigma if isinstance(sigma, (tuple, list)) else (sigma, sigma))
    g = np.exp(-2 * (np.pi ** 2) * ((kx * sx / n) ** 2 + (ky * sy / n) ** 2))
    return np.fft.irfft2(np.fft.rfft2(a) * g, s=a.shape)

def norm01(a, lo=None, hi=None):
    lo = a.min() if lo is None else lo; hi = a.max() if hi is None else hi
    return np.clip((a - lo) / (hi - lo + 1e-12), 0, 1)

def pct(a, p0=1, p1=99):
    return norm01(a, np.percentile(a, p0), np.percentile(a, p1))

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0 + 1e-12), 0, 1)
    return t * t * (3 - 2 * t)

def warp(a, dx, dy):
    """sample picture a at positions shifted by (dx, dy) pixels, bilinear, periodic"""
    n = a.shape[0]
    y, x = np.mgrid[0:n, 0:n].astype(np.float64)
    x = (x + dx) % n; y = (y + dy) % n
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int)
    fx = x - x0; fy = y - y0
    x1 = (x0 + 1) % n; y1 = (y0 + 1) % n
    return (a[y0, x0] * (1 - fx) + a[y0, x1] * fx) * (1 - fy) + (a[y1, x0] * (1 - fx) + a[y1, x1] * fx) * fy

def cells(n, k, seed, jitter=0.9, ky=None, dx=None, dy=None):
    """Periodic Voronoi on a jittered grid of k cells across and ky cells along (default k). Returns F1, F2 (distances in
    cell units) and a random id (0..1) per cell. dx, dy: optional pixel shifts that bend the pattern."""
    r = rng(seed); kx = k; ky = ky or k
    px = (np.arange(kx)[None, :] + 0.5 + (r.random((ky, kx)) - 0.5) * jitter)
    py = (np.arange(ky)[:, None] + 0.5 + (r.random((ky, kx)) - 0.5) * jitter)
    ids = r.random((ky, kx))
    y, x = np.mgrid[0:n, 0:n].astype(np.float64)
    if dx is not None: x = x + dx
    if dy is not None: y = y + dy
    x = x * kx / n; y = y * ky / n
    cx = np.floor(x).astype(int); cy = np.floor(y).astype(int)
    f1 = np.full((n, n), 1e9); f2 = np.full((n, n), 1e9); idm = np.zeros((n, n))
    for oy in (-2, -1, 0, 1, 2):
        for ox in (-2, -1, 0, 1, 2):
            gx = cx + ox; gy = cy + oy
            wx = gx % kx; wy = gy % ky
            qx = px[wy, wx] + (gx - wx); qy = py[wy, wx] + (gy - wy)
            d = np.hypot(qx - x, qy - y)
            closer = d < f1
            f2 = np.where(closer, f1, np.minimum(f2, d))
            idm = np.where(closer, ids[wy, wx], idm)
            f1 = np.where(closer, d, f1)
    return f1, f2, idm

def strands(n, k, seed, dx=0.0, jitter=0.9):
    """Long strands running the whole length of the picture (along y): k of them across, of uneven width. dx (pixels)
    bends them. Returns the distance to the nearest edge of the strand (pixels), the strand's width (pixels) and a
    random id (0..1) per strand."""
    r = rng(seed)
    cuts = np.sort((np.arange(k) + 0.5 + (r.random(k) - 0.5) * jitter) * n / k)
    ids = r.random(k)
    x = (np.mgrid[0:n, 0:n][1].astype(np.float64) + dx) % n
    i = np.searchsorted(cuts, x)
    lo = np.where(i == 0, cuts[-1] - n, cuts[(i - 1) % k]); hi = np.where(i == k, cuts[0] + n, cuts[i % k])
    return np.minimum(x - lo, hi - x), hi - lo, ids[i % k]

def stamp(buf, x, y, r, val):
    """max-blend a soft round dot of radius r (pixels) into buf at (x, y), periodic"""
    n = buf.shape[0]; R = int(np.ceil(r + 2))
    xi = int(np.floor(x)); yi = int(np.floor(y))
    xs = np.arange(xi - R, xi + R + 1); ys = np.arange(yi - R, yi + R + 1)
    d = np.hypot(xs[None, :] - x, ys[:, None] - y)
    a = np.clip(r + 0.5 - d, 0, 1) * val
    X = xs % n; Y = ys % n
    sub = buf[np.ix_(Y, X)]
    buf[np.ix_(Y, X)] = np.maximum(sub, a)

def vessels(n, seed, trunks=5, r0=3.2, step=2.0, wander=0.22, branch=0.035, taper=0.992, rmin=0.45, bias=None, length=900, twig=0.72):
    """Branching vessel network on the torus. Returns coverage 0..1 (thicker vessels are fuller). bias: preferred heading or None."""
    r = rng(seed); buf = np.zeros((n, n))
    todo = []
    for _ in range(trunks):
        todo.append((r.random() * n, r.random() * n, r.random() * 2 * np.pi if bias is None else bias + (r.random() - 0.5) * 1.2, r0 * (0.75 + 0.5 * r.random()), length))
    count = 0
    while todo and count < 60000:
        x, y, th, rad, left = todo.pop()
        curl = (r.random() - 0.5) * 0.02
        while rad > rmin and left > 0 and count < 60000:
            stamp(buf, x % n, y % n, rad, min(1.0, 0.45 + rad / r0 * 0.55))
            th += (r.random() - 0.5) * wander * 2 + curl
            if bias is not None: th += np.sin(bias - th) * 0.02
            x += np.cos(th) * step; y += np.sin(th) * step
            rad *= taper; left -= 1; count += 1
            if r.random() < branch:
                side = 1 if r.random() < 0.5 else -1
                todo.append((x, y, th + side * (0.5 + r.random() * 0.7), rad * twig, left * 0.7))
                rad *= 0.94
    return buf

def lines(n, paths, ss=3):
    """Smooth curved lines on the torus. paths: (x, y, radius, value), arrays of pixels along the line, radius a number or one per point.
    Later lines lie over earlier ones. Returns coverage 0..1, times the value."""
    from PIL import Image, ImageDraw
    im = Image.new('L', (n * ss, n * ss), 0); d = ImageDraw.Draw(im)
    for x, y, r, v in paths:
        r = np.broadcast_to(np.asarray(r, float), x.shape); f = int(255 * v)
        x0, x1, y0, y1 = np.floor(x.min() / n), np.floor(x.max() / n), np.floor(y.min() / n), np.floor(y.max() / n)
        for ox in np.arange(x0 - (1 if x.min() % n < 8 else 0), x1 + 2):
            for oy in np.arange(y0 - (1 if y.min() % n < 8 else 0), y1 + 2):
                X = (x - ox * n) * ss; Y = (y - oy * n) * ss
                if X.max() < 0 or Y.max() < 0 or X.min() > n * ss or Y.min() > n * ss: continue
                for i in range(len(X) - 1): d.line([X[i], Y[i], X[i + 1], Y[i + 1]], fill=f, width=max(1, int(round(r[i] * 2 * ss))))
    a = np.asarray(im, float) / 255
    return a.reshape(n, ss, n, ss).mean((1, 3))

def walk(r, x, y, th, length, wander, step=4.0, pull=0.0):
    """a wandering line: start, heading, length in pixels, how much it winds; pull: how firmly it keeps its heading"""
    m = max(3, int(length / step)); w = np.convolve(r.standard_normal(m + 8), np.ones(9) / 3.0, 'valid')[:m] * wander; t = np.empty(m); a = th
    for i in range(m): a += w[i] - (a - th) * pull; t[i] = a
    return x + np.concatenate([[0], np.cumsum(np.cos(t) * step)]), y + np.concatenate([[0], np.cumsum(np.sin(t) * step)]), np.concatenate([t[:1], t])

def colony(r, size, roots, gap, reach, step=0.2, jitter=0.35, tip=0.022, power=2.6):
    """Trees that share a square (torus, side size) without touching: every tip grows toward the free places near it (space colonization, Runions 2005).
    gap: distance between the last twigs. Returns lines (x, y, radius) in the unit of size; a root comes up out of the depth, so it starts thin."""
    from scipy.spatial import cKDTree
    wrap = lambda d: (d + size / 2) % size - size / 2
    m = int(np.ceil(np.sqrt(roots))); P = [((i % m + r.random()) * size / m, (i // m + r.random()) * size / m) for i in range(m * m)]; P = [np.array(p) for p in P]; par = [-1] * len(P)
    k = int(np.ceil(size / gap * 1.25)); g = np.stack(np.meshgrid(np.arange(k), np.arange(k)), -1).reshape(-1, 2); A = ((g + r.random(g.shape)) * size / k) % size
    for it in range(400):
        Q = np.array(P); d, i = cKDTree(Q % size, boxsize=size).query(A % size, distance_upper_bound=reach); keep = d > gap * 0.55; on = np.isfinite(d) & keep
        if not on.any(): break
        v = np.zeros_like(Q); np.add.at(v, i[on], wrap(A[on] - Q[i[on]]) / d[on][:, None]); G = np.unique(i[on]); new = 0
        for j in G:
            u = v[j]; l = np.hypot(*u)
            if l < 0.2: u = r.normal(size=2); l = np.hypot(*u)
            u = u / l + r.normal(size=2) * jitter; u /= np.hypot(*u); q = Q[j] + u * step
            P.append(q); par.append(int(j)); new += 1
        A = A[keep]
        if len(P) > 40000: break
    P = np.array(P); par = np.array(par); n = len(P); kids = [[] for _ in range(n)]
    for i in range(n):
        if par[i] >= 0: kids[par[i]].append(i)
    w = np.zeros(n)
    for i in range(n - 1, -1, -1): w[i] = tip ** power if not kids[i] else sum(w[j] for j in kids[i])
    rad = w ** (1 / power); out = []
    for i in range(n):
        for j in kids[i]:
            if par[i] >= 0 and len(kids[i]) == 1: continue
            c = [i, j]
            while len(kids[c[-1]]) == 1: c.append(kids[c[-1]][0])
            X, Y = P[c].T; R = rad[c].copy(); R[0] = R[1]
            if par[i] < 0: R *= np.clip(0.25 + np.arange(len(c)) * 0.25, 0, 1)
            if not kids[c[-1]]: R *= np.clip(0.45 + (len(c) - 1 - np.arange(len(c))) * 0.2, 0, 1)
            if len(c) > 3:
                for a in (X, Y): a[1:-1] = a[1:-1] * 0.5 + (a[:-2] + a[2:]) * 0.25
            out.append((X, Y, R))
    return out

def normal_from_height(h, strength):
    """tangent-space normal xy (encoded 0..1) from a periodic height picture; strength in pixels of slope"""
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5 * strength
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5 * strength
    inv = 1.0 / np.sqrt(gx * gx + gy * gy + 1.0)
    return np.clip(-gx * inv * 0.5 + 0.5, 0, 1), np.clip(-gy * inv * 0.5 + 0.5, 0, 1)

def mix(a, b, t):
    if a.ndim == 3 and np.ndim(t) == 2: t = t[..., None]
    return a * (1 - t) + b * t

def rgb(n, c):
    return np.broadcast_to(np.array(c, dtype=np.float64)[None, None, :], (n, n, 3)).copy()
