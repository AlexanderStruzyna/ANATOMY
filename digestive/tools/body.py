# Loads the musculoskeletal simulator's packed BodyParts3D body (../../musculoskeletal/body.bin + meta.json)
# into numpy arrays in viewer coordinates: cm, y up, +z anterior, subject's right = -x.
import json, numpy as np, os, re
H = os.path.dirname(os.path.abspath(__file__))
MSK = os.path.join(H, '..', '..', 'musculoskeletal')
class Part:
    pass
def load():
    meta = json.load(open(os.path.join(MSK, 'meta.json'))); buf = open(os.path.join(MSK, 'body.bin'), 'rb').read()
    off = 0; parts = []
    for p in meta:
        q = np.frombuffer(buf, np.uint16, p['v'] * 3, off).reshape(-1, 3).astype(np.float64); off += p['v'] * 6
        f = np.frombuffer(buf, np.uint16, p['t'] * 3, off).reshape(-1, 3).astype(np.int64); off += p['t'] * 6
        lo, hi = np.array(p['lo']), np.array(p['hi']); mm = lo + q * (hi - lo) / 65535
        P = Part(); P.id = p['id']; P.name = p['n']; P.c = p['c']; P.mm = mm; P.f = f
        P.v = np.stack([mm[:, 0], mm[:, 2], -mm[:, 1]], 1) * 0.1
        ln = p['n'].lower(); P.side = 'R' if re.search(r'\bright\b', ln) else 'L' if re.search(r'\bleft\b', ln) else 'M'
        P.base = re.sub(r'\s+', ' ', re.sub(r'\b(right|left)\b ?', '', ln)).strip()
        parts.append(P)
    return parts
def find(parts, name, side='R'):
    name = name.lower(); c = [p for p in parts if p.base == name]
    if not c: c = [p for p in parts if name in p.base]
    s = [p for p in c if p.side == side] or [p for p in c if p.side == 'M'] or c
    return s[0] if s else None
def landmark(p, side, sl=(0, 1), f=(0.5, 0.5, 0.5), o=None, snap=False):
    """Same rule as the MSK simulator: a box in a height slice of the bone, fractions [medial(0=lateral)..., up, anterior]."""
    v = p.v; y0, y1 = v[:, 1].min(), v[:, 1].max(); H = y1 - y0
    m = (v[:, 1] >= y0 + sl[0] * H) & (v[:, 1] <= y0 + sl[1] * H); w = v[m] if m.any() else v
    lo, hi = w.min(0), w.max(0)
    ps = p.side if p.side != 'M' else side
    sgn = 1 if ps == 'L' else -1
    fm = f[0]
    if p.side == 'M' and side == 'L': fm = 1 - fm
    fx = fm if sgn < 0 else 1 - fm
    pt = np.array([lo[0] + fx * (hi[0] - lo[0]), lo[1] + f[1] * (hi[1] - lo[1]), lo[2] + f[2] * (hi[2] - lo[2])])
    if snap: pt = v[np.argmin(((v - pt) ** 2).sum(1))].copy()
    if o is not None:
        s2 = 1 if side == 'L' else -1
        pt = pt + np.array([s2 * o[0], o[1], o[2]])
    return pt
