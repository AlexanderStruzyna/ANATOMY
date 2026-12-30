#!/usr/bin/env python3
"""Renews nervous-system/stagevess.json, the arteries and veins that the nerve cases draw, from vascular/vessels.json.
Run it after vessels.json has changed (python3 tools/inside/stagevess.py) and raise stagevess.json?v= in nervous-system/stage3d.js."""
import json, os
import numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
V = {v['k']: v for v in json.load(open(R + '/vascular/vessels.json'))['v']}
F = R + '/nervous-system/stagevess.json'; S = json.load(open(F)); n = 0
def line(p):
    p = np.array(p, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; t = np.linspace(0, d[-1], 500); return np.stack([np.interp(t, d, p[:, i]) for i in range(3)], 1)
gap = lambda a, b: max(np.linalg.norm(b - q, axis=1).min() for q in a)
for k in ('mcas_R', 'mcai_R', 'mcas_L', 'mcai_L'):       # added 2026-12-30: the middle cerebral artery beyond its fork
    if k not in S and k in V: S[k] = {'p': [[0, 0, 0], [0, 0, 1]], 'r': [0]}
for k, s in S.items():
    v = V.get(k)
    if not v: print(k, 'is not a vessel any more'); continue
    a, b = line(s['p']), line(v['pts'])
    if max(gap(a[::12], b), gap(b[::12], a)) < 0.08: continue
    r = v['r'] if isinstance(v['r'], list) else [v['r']] * len(v['pts']); s['p'] = [[round(c, 2) for c in p] for p in v['pts']]; s['r'] = [round(x, 3) for x in r]; n += 1
json.dump(S, open(F, 'w'), separators=(',', ':'), ensure_ascii=False); print(n, 'of', len(S), 'renewed,', os.path.getsize(F), 'bytes')
