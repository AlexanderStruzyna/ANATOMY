import numpy as np, trimesh, body
LV = ['atlas', 'axis', 'third cervical vertebra', 'fourth cervical vertebra', 'fifth cervical vertebra', 'sixth cervical vertebra', 'seventh cervical vertebra'] + \
     ['%s thoracic vertebra' % n for n in ['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth']] + \
     ['%s lumbar vertebra' % n for n in ['first','second','third','fourth','fifth']]
NAMES = ['C1','C2','C3','C4','C5','C6','C7'] + ['T%d' % i for i in range(1, 13)] + ['L%d' % i for i in range(1, 6)]
def canal(p):
    m = trimesh.Trimesh(p.v, p.f, process=False)
    y0, y1 = p.v[:, 1].min(), p.v[:, 1].max(); res = []
    for fy in np.linspace(0.3, 0.7, 7):
        for x in (-0.25, 0, 0.25):
            o = np.array([[x, y0 + fy * (y1 - y0), 30.0]]); d = np.array([[0, 0, -1.0]])
            loc, _, _ = m.ray.intersects_location(o, d, multiple_hits=True)
            if len(loc) < 3: continue
            z = np.sort(loc[:, 2])[::-1]
            # hits come in enter/exit pairs: body front, body back, then lamina; the canal is the first empty gap
            z = z[np.r_[True, -np.diff(z) > 0.05]]
            if len(z) < 3: continue
            g = z[1] - z[2]
            if 0.8 < g < 3.2: res.append([x, o[0, 1], (z[1] + z[2]) / 2, g, z[1], z[2]])
    if not res: return None
    r = np.median(np.array(res), 0); return r
if __name__ == '__main__':
    P = body.load()
    for n, k in zip(LV, NAMES):
        p = body.find(P, n, 'M'); b = canal(p)
        print(k, None if b is None else b.round(2))
