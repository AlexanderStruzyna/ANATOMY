# Which triangles of the original skin can be seen from outside: 9 of 10 belong to its inner wall, pressed against the muscles.
# Writes one byte per triangle for build.mjs (needs numpy, trimesh, embreex).     python3 tools/fine/outer.py <BodyParts3D folder>
import os, sys, tempfile, numpy as np, trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
b = np.fromfile(os.path.join(sys.argv[1], 'assets/BodyParts3D_data/stl/FMA7163.stl'), np.uint8); n = int(b[80:84].view('<u4')[0])
v = b[84:84 + n * 50].reshape(n, 50)[:, 12:48].copy().view('<f4').reshape(-1, 3).astype(float)
m = trimesh.Trimesh(v, np.arange(n * 3).reshape(-1, 3), process=False); ray = RayMeshIntersector(m); c, N = m.triangles_center, m.face_normals
rng = np.random.default_rng(1); seen = np.zeros(n, bool)
for k in range(12):                                      # straight out, then in random directions: does the ray leave the body?
    q = np.flatnonzero(~seen); d = N[q].copy()
    if k: r = rng.normal(size=d.shape); d += 0.95 * r / np.linalg.norm(r, axis=1)[:, None]; d /= np.linalg.norm(d, axis=1)[:, None]
    seen[q[~ray.intersects_any(c[q] + N[q] * 1e-2, d)]] = True
# triangles in folds (eyes, nostrils, lips) that touch several seen ones belong to them
w = trimesh.Trimesh(v, np.arange(n * 3).reshape(-1, 3), process=True); assert len(w.faces) == n; a = w.face_adjacency
for k in range(6): s = np.bincount(a[:, 0], seen[a[:, 1]], n) + np.bincount(a[:, 1], seen[a[:, 0]], n); seen |= s >= 2
d = os.path.join(tempfile.gettempdir(), 'anatomy-fine'); os.makedirs(d, exist_ok=True); seen.astype(np.uint8).tofile(os.path.join(d, 'outer.bin')); print('seen', int(seen.sum()), 'of', n)
