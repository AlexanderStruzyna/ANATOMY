#!/usr/bin/env python3
"""teeth.py: writes fine/teeth.bin, the 28 teeth of the bones simulator for simulators whose own pack has none (nerves, vessels).
Run: python3 tools/skin/teeth.py    (raise the number behind teeth.bin in teeth3d.js afterwards)
File, gzipped: Uint32 length of the list, the list as JSON [{n: name, v: points, t: triangles, lo, hi: box in cm}], then per tooth all x, all y, all z of its points and
all first, second and third corners of its triangles, each as Uint16 (points in 1/2047 of the box) that hold the step from the one before, low bytes first, then high bytes."""
import gzip, json, os, re, struct
import numpy as np
R = os.path.join(os.path.dirname(__file__), '..', '..')
meta = json.load(open(f'{R}/musculoskeletal/meta.json')); raw = open(f'{R}/musculoskeletal/body.bin', 'rb').read(); off = 0; lst = []; out = []
for p in meta:
    q = np.frombuffer(raw, np.uint16, p['v'] * 3, off).reshape(-1, 3); off += p['v'] * 6; idx = np.frombuffer(raw, np.uint16, p['t'] * 3, off); off += p['t'] * 6
    if not re.search(r'incisor|canine|molar', p['n']): continue
    lo, hi = np.array(p['lo']), np.array(p['hi']); P = lo + q / 65535 * (hi - lo); P = np.c_[P[:, 0], P[:, 2], -P[:, 1]] * 0.1; a, b = P.min(0), P.max(0)
    lst.append({'n': p['n'], 'v': p['v'], 't': p['t'], 'lo': a.round(4).tolist(), 'hi': b.round(4).tolist()}); Q = np.round((P - a) / (b - a) * 2047).astype(int); I = idx.reshape(-1, 3).astype(int)
    order = {}; J = []                                        # points in the order in which the triangles, sorted along the tooth, use them: small steps
    I = I[np.argsort(Q[I].mean(1)[:, 1])]; J = np.array([[order.setdefault(int(x), len(order)) for x in t] for t in I]); back = np.array(sorted(order, key=order.get)); Q = Q[back]; lst[-1]['v'] = len(Q)
    for c in (*Q.T, *J.T): d = np.diff(c, prepend=0) & 65535; out += [(d & 255).astype(np.uint8).tobytes(), (d >> 8).astype(np.uint8).tobytes()]
j = json.dumps(lst, separators=(',', ':')).encode(); j += b' ' * (-(len(j)) % 4); d = struct.pack('<I', len(j)) + j + b''.join(out); z = gzip.compress(d, 9, mtime=0)
open(f'{R}/fine/teeth.bin', 'wb').write(z); print(len(lst), 'teeth,', len(d), 'bytes,', len(z), 'packed'); print(sorted(x['n'] for x in lst))
