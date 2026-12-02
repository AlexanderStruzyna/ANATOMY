# Spinal canal, cord segments, roots and foramina, traced from the real vertebrae of the BodyParts3D body.
import numpy as np, trimesh, body
from canal import LV, NAMES, canal
def mesh(p): return trimesh.Trimesh(p.v, p.f, process=False)
def ray_hits(m, o, d):
    loc, _, _ = m.ray.intersects_location(np.array([o], float), np.array([d], float), multiple_hits=True)
    return loc
def build(P):
    out = {}
    V = [body.find(P, n, 'M') for n in LV]
    C = []
    for k, p in zip(NAMES, V):
        r = canal(p) if k != 'C1' else None
        yb, yt = p.v[:, 1].min(), p.v[:, 1].max()
        C.append(dict(k=k, y=(yb + yt) / 2 if r is None else r[1], z=None if r is None else r[2], ap=None if r is None else r[3], yb=yb, yt=yt))
    C[0]['z'] = C[1]['z'] - 0.35; C[0]['ap'] = 2.0; C[0]['y'] = (C[0]['yb'] + C[0]['yt']) / 2
    # canal half width by lateral rays at mid height
    for c, p in zip(C, V):
        m = mesh(p); w = []
        for s in (-1, 1):
            h = ray_hits(m, [0, c['y'], c['z']], [s, 0, 0])
            d = np.abs(h[:, 0]) if len(h) else np.array([1.2])
            w.append(d.min() if len(d) else 1.2)
        c['hw'] = float(np.clip(np.mean(w), 0.7, 1.6))
    # sacral canal: rays through the sacrum at several heights
    sac = body.find(P, 'sacrum', 'M'); ms = mesh(sac); y0, y1 = sac.v[:, 1].min(), sac.v[:, 1].max(); S = []
    for fy in np.linspace(0.97, 0.25, 10):
        y = y0 + fy * (y1 - y0); h = ray_hits(ms, [0, y, 30], [0, 0, -1])
        if len(h) < 4: continue
        z = np.sort(h[:, 2])[::-1]; z = z[np.r_[True, -np.diff(z) > 0.05]]
        if len(z) >= 3 and 0.3 < z[1] - z[2] < 2.5: S.append(dict(y=y, z=(z[1] + z[2]) / 2, ap=z[1] - z[2], front=z[0], back=z[-1]))
    out['sacral'] = S
    out['canal'] = C
    # discs: centre Y of each disc below a vertebra (C2/3 .. L5/S1)
    D = {}
    for p in P:
        if p.base.startswith('intervertebral disk of'):
            nm = p.base.replace('intervertebral disk of ', '')
            if nm == 'axis': nm = 'axis'
            D[nm] = dict(y=float(p.v[:, 1].mean()), zf=float(p.v[:, 2].max()), zb=float(p.v[:, 2].min()), xw=float(p.v[:, 0].max() - p.v[:, 0].min()))
    out['discs'] = D
    # spinous tips (posterior-most point of each vertebra), used for surface landmarks and dermatome heights
    out['spinous'] = {k: p.v[np.argmin(p.v[:, 2])].tolist() for k, p in zip(NAMES, V)}
    return out
if __name__ == '__main__':
    import json
    P = body.load(); o = build(P)
    for c in o['canal']: print(c['k'], round(c['y'], 2), round(c['z'], 2), round(c['hw'], 2))
    for s in o['sacral']: print('S', {k: round(v, 2) for k, v in s.items()})
    print({k: round(v['y'], 1) for k, v in o['discs'].items()})
