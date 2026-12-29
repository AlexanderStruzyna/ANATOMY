#!/usr/bin/env python3
# Marks the outline of the fissures on the lung lobes: one byte per point, 255 = at the edge where two lobes meet on the outside of the lung,
# fading out over about 3 mm. core.js draws a soft rounded groove there. Points deep between two lobes get 0 (they are only seen when a lobe is hidden).
#   cd lungs && python3 tools/fissure.py && cd ../tools && node meshpack.mjs ../lungs lungs.bin
# then raise the numbers of lungs.mpk, lungs.bin and meta.json in core.js and index.html and write lungsbin.js again (tools/b64.py does it).
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
meta = json.load(open(D + '/meta.json')); buf = open(D + '/lungs.bin', 'rb').read()
al = lambda x: (x + 3) & ~3
off = 0; P = []
for p in meta:
    q = np.frombuffer(buf, np.uint16, p['v'] * 3, off).reshape(-1, 3); off = al(off + p['v'] * 6)
    I = np.frombuffer(buf, np.uint32 if p['w'] else np.uint16, p['t'] * 3, off).reshape(-1, 3); off = al(off + p['t'] * (12 if p['w'] else 6))
    A = np.frombuffer(buf, np.uint8, p['v'] * p['a'], off).reshape(-1, p['a']); off = al(off + p['v'] * p['a'])
    P.append([p, q, I, A])
assert off == len(buf), (off, len(buf))
SIDE = [['FMA7333', 'FMA7383', 'FMA7337'], ['FMA7370', 'FMA7371']]
L = {x[0]['id']: x for x in P if x[0]['c'] == 'lobe'}
def geo(x):
    p, q, I, A = x; lo, hi = np.array(p['lo']), np.array(p['hi']); V = lo + q * (hi - lo) / 65535.0; T = I.astype(np.int64)
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; f = np.cross(b - a, c - a); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], f)
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; fn = f / (np.linalg.norm(f, axis=1, keepdims=True) + 1e-12)
    S, Q = [], []; n = 5                                              # points on every triangle, about 0.05 cm apart
    for i in range(n + 1):
        for j in range(n + 1 - i): u, v = i / n, j / n; S.append(a + (b - a) * u + (c - a) * v); Q.append(fn)
    return V, N, np.concatenate(S), np.concatenate(Q)
G = {k: geo(x) for k, x in L.items()}
for side in SIDE:
    for k in side:
        V, N, _, _ = G[k]; g = np.zeros(len(V))
        for o in side:
            if o == k: continue
            _, _, S, Q = G[o]; t = cKDTree(S); d, _ = t.query(V, distance_upper_bound=1.2)
            near = np.where(d < 1.0)[0]; at = V[near] + N[near] * 0.22; _, j = t.query(at)
            out = ((at - S[j]) * Q[j]).sum(1) > 0                      # a step outward is not inside the other lobe: the point lies on the outside of the lung
            e = np.clip(np.exp(-(d[near] - 0.06) / 0.17), 0, 1); e[~out] = 0; g[near] = np.maximum(g[near], e)
        x = L[k]; A = x[3]; lobe, ao = A[:, 0], A[:, -1]
        x[3] = np.stack([lobe, np.round(g * 255).astype(np.uint8), ao], 1); x[0]['a'] = 3
        print(k, 'points', len(V), 'at the edge', int((g > 0.6).sum()), 'faint', int(((g > 0.05) & (g <= 0.6)).sum()), 'ao there', round(float(ao[g > 0.6].mean()), 1), 'elsewhere', round(float(ao[g < 0.05].mean()), 1))
out = b''
for p, q, I, A in P:
    for b in (q.tobytes(), I.tobytes(), A.tobytes()): out += b + b'\0' * (al(len(b)) - len(b))
open(D + '/lungs.bin', 'wb').write(out); json.dump(meta, open(D + '/meta.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('lungs.bin', len(buf), '->', len(out))
