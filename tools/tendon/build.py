# build.py: which part of every muscle is tendon. Writes musculoskeletal/tendon.js (also used by the nerve simulator,
# whose muscles are the same meshes in the same order).
#
#   cd tools/tendon && python3 build.py          (needs numpy and scipy, about 40 seconds)
#
# A tendon carries the full pull of its muscle through a much smaller cross-section. So the weight of a point (0 belly,
# 1 tendon) comes from the area of its own strand, cut square to the muscle's length, against the belly:
#   1. distance along the surface from one end of the muscle to the other (shortest paths over the mesh),
#   2. loops of equal distance: each loop is one cut through one strand, so a muscle with four tendons gets four areas,
#   3. below about an eighth of the belly's area it is tendon, above a third it is muscle, with a soft change between.
# Flat sheets (aponeuroses) do not get thinner in that sense, so the known ones are drawn by position: both obliques,
# transversus, the bands across the rectus, latissimus and the lumbar fascia, trapezius, posterior serrati, erector spinae.
# Units: 1 = 1 cm, y up, front +z, right side negative x.
import base64
import gzip
import json
import os
import re
from collections import Counter

import numpy as np
from scipy.sparse import coo_matrix, csr_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
from scipy.spatial import cKDTree

SIM = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'musculoskeletal')

# muscles that stay fleshy up to the bone or the skin
NONE = re.compile(
    r'intercostal|platysma|orbicularis|serratus anterior|sphincter|risorius|nasalis|zygomatic|mentalis|depressor'
    r'|levator (labii|anguli)|procerus|corrugator|buccinator|frontalis|occipitalis|temporoparietalis|coccygeus'
    r'|pubococcygeus|puborectalis|interspinales|intertransvers|levatores|mylohyoid', re.I)
# long tendons that stay in the picture when the muscles are hidden
BARE = re.compile(
    r'tibialis|fibularis|(extensor|flexor) (digitorum|hallucis) longus|plantaris|semitendinosus|semimembranosus|gracilis'
    r'|sartorius|biceps|triceps|rectus femoris|vastus|flexor carpi|palmaris|flexor digitorum (superficialis|profundus)'
    r'|flexor pollicis longus|brachioradialis|extensor (carpi|digitorum$|digiti|indicis|pollicis)|abductor pollicis longus')
# muscles that are tendon by the time they cross the ankle or the wrist
LEG = re.compile(r'tibialis (anterior|posterior)|extensor (digitorum|hallucis) longus|fibularis|flexor (digitorum|hallucis) longus|plantaris')
ARM = re.compile(
    r'(?<!opponens )(flexor (carpi|digitorum (superficialis|profundus)|pollicis longus)|palmaris longus'
    r'|extensor (carpi|digitorum$|digiti minimi|indicis|pollicis)|abductor pollicis longus|brachioradialis)')
# sets of small muscles: each piece is measured against itself, not against the biggest piece
SETS = ('Set of', 'Thoracic', 'Internal', 'External', 'Innermost')


# ---------------------------------------------------------------- the muscles
def muscles():
    meta = json.load(open(os.path.join(SIM, 'meta.json')))
    path = os.path.join(SIM, 'body.bin')
    if os.path.exists(path):
        buf = open(path, 'rb').read()
    else:  # the packed copy
        buf = gzip.decompress(base64.b64decode(re.search(r'"([^"]+)"', open(os.path.join(SIM, 'body.js')).read()).group(1)))
    out, off = [], 0
    for p in meta:
        q = np.frombuffer(buf, np.uint16, p['v'] * 3, off).reshape(-1, 3).astype(float)
        off += p['v'] * 6
        tri = np.frombuffer(buf, np.uint16, p['t'] * 3, off).reshape(-1, 3).astype(int)
        off += p['t'] * 6
        if p['c'] != 'muscle':
            continue
        lo, hi = np.array(p['lo']), np.array(p['hi'])
        x = lo + q * (hi - lo) / 65535
        out.append(dict(id=p['id'], n=p['n'], pos=np.stack([x[:, 0], x[:, 2], -x[:, 1]], 1) * 0.1, tri=tri))
    return out


def weld(pos):
    _, inv = np.unique(np.round(pos * 2000).astype(np.int64), axis=0, return_inverse=True)
    return inv.ravel()


def graph(pos, tri):
    # edges plus the ways across two neighboring triangles, so distances do not zigzag along the mesh
    n = len(pos)
    e = np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]])
    o = np.concatenate([tri[:, 2], tri[:, 0], tri[:, 1]])
    k = np.sort(e, 1)
    key = k[:, 0] * n + k[:, 1]
    s = np.argsort(key, kind='stable')
    ks, os_ = key[s], o[s]
    d = np.nonzero(ks[1:] == ks[:-1])[0]
    f = np.stack([os_[d], os_[d + 1]], 1)
    f = f[f[:, 0] != f[:, 1]]
    a = np.unique(np.concatenate([k, np.sort(f, 1)]), axis=0)
    a = a[a[:, 0] != a[:, 1]]
    length = np.linalg.norm(pos[a[:, 0]] - pos[a[:, 1]], axis=1) + 1e-6
    return csr_matrix((np.concatenate([length, length]), (np.concatenate([a[:, 0], a[:, 1]]), np.concatenate([a[:, 1], a[:, 0]]))), (n, n))


def smooth(x, G, k):
    A = (G > 0).astype(float)
    d = np.maximum(np.asarray(A.sum(1)).ravel(), 1)
    for _ in range(k):
        x = 0.5 * x + 0.5 * (A @ x) / d
    return x


def normals(pos, tri):
    f = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]])
    N = np.zeros_like(pos)
    for k in range(3):
        np.add.at(N, tri[:, k], f)
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]


# ---------------------------------------------------------------- cross-sections
def loops(pos, tri, u, L):
    # the closed curves where the distance u equals L: (area, points) of each
    hi = u[tri] > L
    c = hi.sum(1)
    T = np.nonzero((c == 1) | (c == 2))[0]
    if not len(T):
        return []
    t, h, r = tri[T], hi[T], np.arange(len(T))
    odd = np.where(c[T] == 1, np.argmax(h, 1), np.argmin(h, 1))
    a, b, d = t[r, odd], t[r, (odd + 1) % 3], t[r, (odd + 2) % 3]

    def cross(p, q):
        k = (L - u[p]) / np.where(np.abs(u[q] - u[p]) < 1e-9, 1e-9, u[q] - u[p])
        return pos[p] + np.clip(k, 0, 1)[:, None] * (pos[q] - pos[p])

    p1, p2, flip = cross(a, b), cross(a, d), (c[T] == 2)[:, None]
    s1, s2 = np.where(flip, p2, p1), np.where(flip, p1, p2)
    n, m = len(pos), len(T)
    e = np.concatenate([np.minimum(a, b) * n + np.maximum(a, b), np.minimum(a, d) * n + np.maximum(a, d)])
    E, inv = np.unique(e, return_inverse=True)
    _, lab = connected_components(coo_matrix((np.ones(m), (inv[:m], inv[m:])), (len(E), len(E))), False)
    lab, out = lab[inv[:m]], []
    for k in np.unique(lab):
        A, B = s1[lab == k], s2[lab == k]
        o = A.mean(0)
        out.append((np.linalg.norm(np.cross(A - o, B - o).sum(0)) / 2, (A + B) / 2))
    return out


def sections(p, step=0.3):
    # for every corner of the welded mesh: distance along its piece and the area of its own strand there
    wv = weld(p['pos'])
    n = wv.max() + 1
    pos = np.zeros((n, 3))
    pos[wv] = p['pos']
    tri = wv[p['tri']]
    tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]
    G = graph(pos, tri)
    nc, comp = connected_components(G, False)
    area, u = np.full(n, np.nan), np.zeros(n)
    for c in range(nc):
        V = np.nonzero(comp == c)[0]
        if len(V) < 20:
            continue
        mp = np.full(n, -1)
        mp[V] = np.arange(len(V))
        t, P, g = mp[tri[comp[tri[:, 0]] == c]], pos[V], G[V][:, V]
        d = dijkstra(g, False, int(np.argmax(np.linalg.norm(P - P.mean(0), axis=1))))
        d = dijkstra(g, False, int(np.argmax(d)))
        u[V] = d
        st = max(step, d.max() / 160)
        Q, ar = [], []
        for L in np.arange(st * 0.5, d.max(), st):
            for a, q in loops(P, t, d, L):
                Q.append(q)
                ar.append(np.full(len(q), a))
        if Q:
            area[V] = np.concatenate(ar)[cKDTree(np.concatenate(Q)).query(P)[1]]
    return wv, (n, pos, tri, G, comp, u, area)


def ramp(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def cords(p, lo=0.12, hi=0.30, least=1.5):
    # tendon weight from the cross-sections; short thin ends that are only the rounded tip of a belly are dropped
    wv, (n, pos, tri, G, comp, u, A) = sections(p)
    nc = comp.max() + 1
    w, ref, runs = np.zeros(n), np.zeros(nc), []
    for c in range(nc):
        V = comp == c
        if V.sum() >= 20 and np.isfinite(A[V]).any():
            ref[c] = np.nanpercentile(A[V], 95)
    for c in range(nc):
        V = np.nonzero(comp == c)[0]
        if len(V) >= 20 and ref[c] > 0:
            R = ref[c] if p['n'].startswith(SETS) else max(ref[c], 0.35 * ref.max())
            w[V] = 1 - ramp(lo, hi, np.nan_to_num(A[V] / R, nan=1))
    w = smooth(w, G, 2)
    k = w[tri].mean(1) > 0.5
    t = tri[k]
    e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]]])
    _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False)
    lab = lab[t[:, 0]]
    for c in np.unique(lab):
        V = np.unique(t[lab == c])
        run = u[V].max() - u[V].min()
        slim = run / max(2 * np.sqrt(np.nanpercentile(A[V], 90) / np.pi), 0.05)
        good = slim > least and run > 0.8
        runs.append((good, run, slim))
        if not good:
            w[V] = 0
    return wv, smooth(w, G, 1), runs, (n, pos, tri, G)


# ---------------------------------------------------------------- the known sheets
def soft(d, w):
    return ramp(-w, w, d)  # 0 below -w, 1 above +w


def union(*a):
    r = 1 - a[0]
    for x in a[1:]:
        r = r * (1 - x)
    return 1 - r


def sheet(nm, w, pos, tri, edge):
    # weight of a muscle whose tendon is a sheet, or None; edge = outer border of the rectus abdominis at each height
    x, y, z = np.abs(pos[:, 0]), pos[:, 1], pos[:, 2]
    if 'external oblique' in nm:
        return union(soft(np.interp(y, *edge) + 0.9 - x, 0.7), soft(91.0 + (12.3 - x) * 0.50 - y, 0.8)) * soft(z - 9.0, 1.0)
    if 'internal oblique' in nm:
        return union(soft(np.interp(y, *edge) + 0.2 - x, 0.6) * soft(z - 9, 1.0), soft(82.5 - y, 1.2) * soft(6 - x, 1.0))
    if 'transversus abd' in nm:
        front = np.interp(y, [80, 88, 97, 106, 114, 121], [2.5, 6.6, 7.9, 6.2, 3.4, 2.0])
        return union(soft(front - x, 0.6) * soft(z - 9, 1.0), soft(9.0 - x, 0.8) * soft(6.0 - z, 0.8))
    if 'rectus abdominis' in nm:  # three tendinous intersections, on the front only, and the insertion at the pubis
        q = 0
        for y0 in (98.0, 107.0, 114.6):
            q = np.maximum(q, 1 - ramp(0.25, 0.75, np.abs(y - y0 - 0.45 * np.sin(x * 2.6 + y0) - 0.12 * (x - 4))))
        return np.maximum(q * ramp(0.1, 0.5, normals(pos, tri)[:, 2]), soft(83.2 - y, 0.8))
    if 'latissimus' in nm:
        back = 0.9 + 8.4 * np.clip((122.5 - y) / 25.5, 0, 1) ** 1.25
        return union(soft(back - x, 0.7) * soft(2.6 - (y - 122.5), 1.0), w * soft(y - 118, 1.5) * soft(x - 11, 1.0))
    if 'trapezius' in nm:  # the diamond at C7, the lower tip and the insertion on the scapular spine
        diamond = 1 - np.sqrt(((y - 137.6) / 5.4) ** 2 + (x / 3.4) ** 2)
        return union(soft(diamond, 0.16) * soft(4 - z, 0.8), soft(1.5 - x, 0.5) * soft(112.5 - y, 1.5), w * soft(x - 7, 1.0) * soft(136 - y, 1.0))
    if 'serratus posterior inferior' in nm:
        return soft(6.2 - x + 0.6 * np.sin(y * 1.9), 0.6)
    if 'serratus posterior superior' in nm:
        return soft(4.6 - x + 0.4 * np.sin(y * 1.9), 0.6)
    if 'iliocostalis lumborum' in nm or 'longissimus thoracis' in nm:
        top = np.interp(x, [1.0, 3.0, 5.0, 7.0, 10], [108, 104.5, 100.5, 96.5, 93])
        return union(w * soft(y - 104, 1.5), soft(top - y, 1.4) * ramp(0.0, 0.5, -normals(pos, tri)[:, 2]), soft(90.5 - y, 1.5))
    if 'diaphragm' in nm:
        return w
    return None


def rectus_edge(P):
    pos = np.concatenate([p['pos'] for p in P if 'rectus abdominis' in p['n'].lower()])
    ys = np.arange(82, 121, 1.5)
    xs = [np.abs(pos[np.abs(pos[:, 1] - y) < 1.2][:, 0]).max() for y in ys]
    return ys, np.convolve(np.pad(xs, 2, 'edge'), np.ones(5) / 5, 'valid')


def weights(p, edge):
    # weight per corner of the original mesh, and what kind of tendon it is
    nm = p['n'].lower()
    bare = bool(BARE.search(nm))
    wv, w, runs, (n, pos, tri, G) = cords(p, least=2.5 if bare else 1.5)
    x, y = np.abs(pos[:, 0]), pos[:, 1]
    good = [r for r in runs if r[0]]
    flat = None
    if NONE.search(nm):
        w[:] = 0
    else:
        flat = sheet(nm, w, pos, tri, edge)
        if flat is not None:
            w = flat
        elif 'abdominal part of' in nm and 'pectoralis' in nm:  # its origin blends into the sheath of the rectus
            w = union(w * soft(x - 12, 1.0), soft(114.6 - y, 1.2))
        elif good and not any(slim >= 3.2 and run > 2 for _, run, slim in good):  # fleshy muscles: white only at the very ends
            w = cords(p, 0.03, 0.14)[1]
    if LEG.search(nm):
        w = np.maximum(w, soft((9.5 if 'longus' in nm and 'flexor' not in nm else 8.0) - y, 1.4))
    if ARM.search(nm):
        w = np.maximum(w, soft(85.5 - y, 1.6))
    if 'sternocostal' in nm:
        w = w * soft(x - 13.0, 1.0)
    bare = bare and flat is None
    if bare:
        w = smooth(w, G, 5)  # a longer blend: its cut end shows when the muscles are hidden
    w = smooth(np.clip(w, 0, 1), G, 1)
    return np.round(np.clip(w[wv], 0, 1) * 255).astype(np.uint8), 'cord' if bare else 'sheet' if flat is not None else 'none' if not good else 'flesh'


if __name__ == '__main__':
    P = muscles()
    edge = rectus_edge(P)
    R = [weights(p, edge) for p in P]
    s = base64.b64encode(gzip.compress(np.concatenate([w for w, _ in R]).tobytes(), 9, mtime=0)).decode()
    flat = ' '.join(p['id'] for p, (_, kind) in zip(P, R) if kind != 'cord')
    with open(os.path.join(SIM, 'tendon.js'), 'w') as f:
        f.write('// tendon weight (0-255) per muscle vertex, in meta.json order; made by tools/tendon/build.py from each strand\'s cross-section and the known sheets\n'
                'export default "' + s + '";\n'
                '// muscles without a cord of their own: their tendon is a sheet or a short root, so it is hidden together with the muscle\n'
                'export const FLAT = new Set("' + flat + '".split(" "));\n')
    print(len(P), 'muscles,', len(s) // 1024, 'KB,', dict(Counter(kind for _, kind in R)))
