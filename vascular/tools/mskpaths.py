# Reads the limb nerve paths already drawn for the musculoskeletal simulator (struct.js) so both simulators agree.
import re, os, numpy as np, body
SRC = os.path.join(body.MSK, 'struct.js')
def P(b, sl, f, o=None, snap=None):
    if isinstance(o, dict): return (b, dict(sl=sl, f=f, **o))
    return (b, dict(sl=sl, f=f, o=o, snap=snap))
def AX(ant=0, lat=0): return P('humerus', [0.82, 0.86], [1, 0.5, 0.55], [-1.4 + lat, 0, 0.1 + ant])
def specs():
    s = open(SRC).read(); out = {}
    for m in re.finditer(r"\n  ([av]_\w+):\{n:'((?:[^'\\]|\\.)*)', kind:(?:ART|VEIN).*?pts:pts\((\[.*?\])\), r:([\d.]+)", s):
        k, name, arr, r = m.groups()
        py = arr.replace('null', 'None').replace('true', 'True')
        py = re.sub(r'\{(\w+):', r'{"\1":', py); py = re.sub(r', (\w+):', r', "\1":', py)
        try: out[k] = dict(n=name.replace("\\'", "'"), pts=eval(py), r=float(r))
        except Exception as e: print('skip', k, e)
    return out
def resolve(P_, spec, side):
    b, s = spec; p = body.find(P_, b, 'M' if b in ('sacrum',) else side)
    if p is None: raise Exception('no bone ' + b)
    sd = side
    o = s.get('o'); pt = body.landmark(p, sd, sl=s.get('sl') or (0, 1), f=s.get('f') or (0.5, 0.5, 0.5), o=o, snap=s.get('snap'))
    if s.get('ox'): pt = pt + np.array(s['ox'])
    return pt
if __name__ == '__main__':
    sp = specs(); print(list(sp))
    PP = body.load()
    for k, v in sp.items(): print(k, [resolve(PP, q, 'R').round(1).tolist() for q in v['pts']][:3])
