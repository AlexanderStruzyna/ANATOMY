# The shade of creases for a skin: how much of the open sky each point sees (1 free, 0 shut in), from what lies within REACH cm.
# python3 tools/skin/aos.py <points and triangles> <out>          called by bones.mjs (needs numpy, trimesh, embreex)
import sys, numpy as np, trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
b = open(sys.argv[1], 'rb').read(); n, t = np.frombuffer(b, '<u4', 2); p = np.frombuffer(b, '<f4', n * 3, 8).reshape(-1, 3).astype(float); f = np.frombuffer(b, '<u4', t * 3, 8 + n * 12).reshape(-1, 3)
REACH, RAYS = float(sys.argv[3]) if len(sys.argv) > 3 else 20.0, 96
m = trimesh.Trimesh(p, f, process=False); N = m.vertex_normals; R = RayMeshIntersector(m); rng = np.random.default_rng(3); a = np.zeros(n)
u = np.cross(N, np.where(np.abs(N[:, :1]) > 0.8, [[0, 1, 0]], [[1, 0, 0]])); u /= np.linalg.norm(u, axis=1)[:, None]; w = np.cross(N, u)
for k in range(RAYS):                                    # directions spread evenly over the half sphere, more of them near the middle, as light counts
    e = (k + rng.random(n)) / RAYS; g = 2 * np.pi * (k * 0.618034 + rng.random(n) * 0.2); s = np.sqrt(e)[:, None]; d = u * s * np.cos(g)[:, None] + w * s * np.sin(g)[:, None] + N * np.sqrt(1 - e)[:, None]; o = p + N * 0.03
    q, i, _ = R.intersects_location(o, d, multiple_hits=False); x = np.zeros(n); x[i] = 1 - np.clip(np.linalg.norm(q - o[i], axis=1) / REACH, 0, 1); a += x
a = np.clip(1 - a / RAYS, 0, 1); e = m.edges_unique; c = np.bincount(e.ravel(), minlength=n)
for k in range(2): a = 0.5 * a + 0.5 * (np.bincount(e[:, 0], a[e[:, 1]], n) + np.bincount(e[:, 1], a[e[:, 0]], n)) / np.maximum(c, 1)
np.round(a * 255).astype(np.uint8).tofile(sys.argv[2]); print('shade of creases: 1, 10, 50, 90 of 100 points under', np.percentile(a, [1, 10, 50, 90]).round(2))
