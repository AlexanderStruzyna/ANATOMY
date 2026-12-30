# inside.py: the inside of the brain from a real scan.
#
# Source: "7 Tesla MRI of the ex vivo human brain at 100 micron resolution" (Edlow et al. 2019), OpenNeuro ds002179,
# license CC0: the 0.5 mm copy warped into MNI space (derivatives/sub-EXC004/processed_data/MNI/Synthesized_FLASH25_in_MNI_v2_500um.nii.gz),
# plus the tissue labels of the MNI152NLin2009cAsym template from TemplateFlow (seg-aseg_dseg, permissive MNI license).
#
# Steps: fit the scan to the simulator's brain, one affine map each for cerebrum, cerebellum and brainstem (their surfaces),
# blended smoothly where the parts meet; resample scan and labels into the model grid; even out the scan's brightness;
# continue the scan outward where the model reaches beyond it; scale the gray levels (fluid 0, gray matter 1); write
#   brain-sim/brainin.webp   a tiled picture of the 1 mm volume, sampled as a 3D texture on every cut face (cutreal.js)
#   brain-sim/brainin.json   the grid numbers of that picture (copied into cutreal.js by hand; the page does not read it)
#   brain-sim/brainin.bin    real shapes of ventricles, deep nuclei and corpus callosum (gzip; read by index.html at start)
#
# Env: BRAIN_WORK (folder with f.npz from fields.py), BRAIN_MRI (folder with the downloads), OUT (repo root), STEP (cm per voxel, 0.1).
import os, sys, json, time, gzip, struct, numpy as np, nibabel as nib
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from PIL import Image
from skimage import measure
from skimage.filters import threshold_otsu
import fast_simplification, trimesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vox import LO, HI, H, N
W = os.environ.get('BRAIN_WORK', '/tmp/bw'); M = os.environ.get('BRAIN_MRI', '/tmp/q/mri'); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(__file__), '..', '..'))
STEP = float(os.environ.get('STEP', '0.1')); t0 = time.time()
say = lambda *a: print(*a, '(%.0f s)' % (time.time() - t0), flush=True)
ASEG = os.path.join(M, 'tpl-MNI152NLin2009cAsym_res-01_seg-aseg_dseg.nii.gz'); FLASH = os.path.join(M, 'flash_mni_500.nii.gz')
asegim = nib.load(ASEG); lab = np.asarray(asegim.dataobj).astype(np.int16); A_mni = asegim.affine
CB = [7, 8, 46, 47]; BS = [16]; FLUID = [4, 43, 5, 44, 14, 15, 24]; GM = [3, 42]; WM = [2, 41]
m_cb = np.isin(lab, CB); m_bs = np.isin(lab, BS); m_cr = ndi.binary_fill_holes((lab > 0) & ~m_cb & ~m_bs & (lab != 15))
MALL = ndi.binary_fill_holes(m_cr | m_cb | m_bs | (lab == 15))
Z = np.load(os.path.join(W, 'f.npz')); g, gb, gs = Z['g'], Z['gb'], Z['gs']
ys = LO[1] + H * (np.arange(N[1]) + 0.5)
# the model's brainstem field also holds the deep core of the cerebrum: below y = -3.2 it is the brainstem proper (midbrain and down)
G_BS = gs & (ys[None, :, None] < -3.2); G_CR = ndi.binary_fill_holes(g | (gs & ~G_BS)); G_CB = gb
GALL = ndi.binary_fill_holes(G_CR | G_CB | G_BS)
half = lambda a: a[::2, ::2, ::2]
def coords_model(idx): return LO[None, :] + (2 * H) * (idx + 0.5)
def coords_mni(idx): return idx * 1.0 + A_mni[:3, 3][None, :]
def surf(m): return m & ~ndi.binary_erosion(m)
def moments(p): c = p.mean(0); q = p - c; return c, q.T @ q / len(p)
def sqrtm(C): w, v = np.linalg.eigh(C); return v @ np.diag(np.sqrt(w)) @ v.T
P = np.array([[-1, 0, 0], [0, 0, 1], [0, 1, 0]], float)   # model x = -mni x (patient's left is +x), model y = mni z, model z = mni y
def fit(sm, sn, A, t, rounds=12, cut_low=None):
    for it in range(rounds):
        q = sn @ A.T + t; keep_m = sm
        if cut_low is not None: keep_m = sm[sm[:, 1] > q[:, 1].min() + cut_low]   # the scan ends at the lower medulla; the model runs on into the cord
        tm = cKDTree(keep_m); tq = cKDTree(q); d1, i1 = tq.query(keep_m); d2, i2 = tm.query(q)
        src = np.vstack([sn[i1], sn]); dst = np.vstack([keep_m, keep_m[i2]]); w = np.hstack([d1, d2]); keep = w < np.percentile(w, 92)
        X = np.hstack([src[keep], np.ones((keep.sum(), 1))]); sol, *_ = np.linalg.lstsq(X, dst[keep], rcond=None); A = sol[:3].T; t = sol[3]
    return A, t, 10 * w.mean(), 10 * np.percentile(w, 90)
# 1. one map for the whole brain from moments and surfaces
pm = coords_model(np.argwhere(half(GALL))); pn = coords_mni(np.argwhere(MALL))
cm, Cm = moments(pm); cn, Cn = moments(pn); A0 = sqrtm(Cm) @ P @ np.linalg.inv(sqrtm(Cn)); t0v = cm - A0 @ cn
A0, t0v, e1, e2 = fit(coords_model(np.argwhere(surf(half(GALL)))), coords_mni(np.argwhere(surf(MALL))), A0, t0v, 10, 0.3); say('whole brain: mean surface distance %.2f mm, 90%% %.2f mm' % (e1, e2))
# 2. one map per part, started from the whole-brain map. Surface points of a part leave out where it touches another part.
def part_surface_model(m, others):
    s = surf(half(m)) & ~ndi.binary_dilation(half(others), iterations=2); return coords_model(np.argwhere(s))
def part_surface_scan(m, others):
    s = surf(m) & ~ndi.binary_dilation(others, iterations=2); return coords_mni(np.argwhere(s))
MAPS = {}
for name, gm_, go_, sm_, so_, cut in (('cerebrum', G_CR, G_CB | G_BS, m_cr, m_cb | m_bs, None), ('cerebellum', G_CB, G_CR | G_BS, m_cb, m_cr | m_bs, None), ('brainstem', G_BS, G_CR | G_CB, m_bs, m_cr | m_cb, 0.3)):
    A, t, e1, e2 = fit(part_surface_model(gm_, go_), part_surface_scan(sm_, so_), A0, t0v, 12, cut); MAPS[name] = (A, t); say('%-10s mean surface distance %.2f mm, 90%% %.2f mm' % (name, e1, e2))
json.dump({k: {'A': v[0].tolist(), 't': v[1].tolist()} for k, v in MAPS.items()} | {'note': 'model_cm = A @ mni_mm + t, blended by part'}, open(os.path.join(OUT, 'tools', 'brain', 'inside_affine.json'), 'w'))
# 3. resample scan and labels into the model grid (0.5 mm) through each map, blend by the nearest part (soft edges of 4 mm)
flim = nib.load(FLASH); fl = np.asarray(flim.dataobj); Af = flim.affine
near = ndi.distance_transform_edt(~GALL, return_distances=False, return_indices=True)
pid = np.zeros(N, np.int8); pid[G_CB] = 1; pid[G_BS] = 2; pid = pid[tuple(near)]; del near   # every voxel: the part nearest to it
wts = [ndi.gaussian_filter((pid == i).astype(np.float32), 0.4 / H) for i in range(3)]; wsum = sum(wts) + 1e-6; wts = [w / wsum for w in wts]
scan = np.zeros(N, np.float32); labm = np.zeros(N, np.uint8); best = np.full(N, -1.0, np.float32)
for i, name in enumerate(('cerebrum', 'cerebellum', 'brainstem')):
    A, t = MAPS[name]; Ai = np.linalg.inv(A); M1 = Ai @ np.diag([H, H, H]); o1 = Ai @ (LO + H * 0.5 - t)
    s_i = ndi.affine_transform(fl, np.diag([2.0, 2, 2]) @ M1, offset=2.0 * (o1 - Af[:3, 3]), output_shape=tuple(N), order=1, mode='constant', cval=0.0)
    scan += wts[i] * s_i; del s_i
    l_i = ndi.affine_transform(lab, M1, offset=o1 - A_mni[:3, 3], output_shape=tuple(N), order=0, mode='constant', cval=0).astype(np.uint8)
    own = np.isin(l_i, BS + [15, 28, 60]) if name == 'brainstem' else np.isin(l_i, CB) if name == 'cerebellum' else ~np.isin(l_i, BS + CB)   # each zone keeps only the labels of its own part
    sel = (wts[i] > best) & own; labm[sel] = l_i[sel]; best[sel] = wts[i][sel]; del l_i
del fl, best; say('resampled and blended')
# 4. even out the scan (darker toward the back and the far left: the coil), at 1 mm, then levels: fluid 0, gray matter 1
k = int(round(STEP / H)); n2 = [n // k for n in N]
blk = lambda a: a[:n2[0] * k, :n2[1] * k, :n2[2] * k].reshape(n2[0], k, n2[1], k, n2[2], k).mean(axis=(1, 3, 5))
vol = blk(scan); inscan = blk((labm > 0).astype(np.float32)) > 0.5; fluid = blk(np.isin(labm, FLUID).astype(np.float32)) > 0.5
tis = inscan & ~fluid & (vol > 0)
idx = ndi.distance_transform_edt(~tis, return_distances=False, return_indices=True); filled = vol[tuple(idx)]
f2 = filled[::2, ::2, ::2]; med2 = ndi.percentile_filter(f2, 50, size=max(3, int(round(4.0 / STEP / 2)))); med2 = ndi.gaussian_filter(med2, 1.5 / STEP / 2)
med = ndi.zoom(med2, [a / b for a, b in zip(vol.shape, med2.shape)], order=1); gmed = np.median(vol[tis]); bias = np.clip(med / gmed, 0.6, 1.6); vol = vol / bias
v = vol[tis]; v = v[(v > 0.4 * gmed) & (v < 1.6 * gmed)]; th = threshold_otsu(v); wmv = np.median(v[v < th]); gmv = np.median(v[v > th]); csf = np.median(vol[fluid & (vol > 0)])
say('bias %.2f .. %.2f; levels: fluid %.1f white %.1f gray %.1f' % (bias[tis].min(), bias[tis].max(), csf, wmv, gmv))
WHITE_LEVEL = float((wmv - csf) / (gmv - csf))
vol = np.clip((vol - csf) / (gmv - csf), 0, 1.15).astype(np.float32)
b05 = ndi.zoom(bias, [a / b for a, b in zip(scan.shape, bias.shape)], order=1); v05 = np.clip((scan / b05 - csf) / (gmv - csf), 0, 1.15).astype(np.float32); del b05, scan
# 5. continue the scan outward where the model reaches beyond the scan's brain
model = ndi.binary_dilation(ndi.binary_fill_holes(blk(GALL.astype(np.float32)) > 0.5), iterations=max(1, int(round(0.2 / STEP))))
ventl = blk(np.isin(labm, [4, 43, 5, 44, 14, 15]).astype(np.float32)) > 0.3; vzone = ndi.binary_dilation(ventl, iterations=2)
bsz = blk(np.isin(labm, BS + [15, 28, 60]).astype(np.float32)) > 0.5
# the scan's outermost tissue voxels are mixed with fluid and would read as white matter: every tissue voxel that touches fluid or the
# outside is cortex (gray), except at the ventricles and in the brainstem, whose surface is white (tracts)
tissue0 = inscan & (vol >= 0.34) & ~fluid; fl0 = ~tissue0; edge0 = tissue0 & ndi.binary_dilation(fl0, iterations=1) & ~vzone & ~bsz; vol[edge0] = np.maximum(vol[edge0], 0.92)
need = model & ~inscan; src = tissue0; idx = ndi.distance_transform_edt(~src, return_distances=False, return_indices=True)   # from the nearest tissue, never from fluid
vol[need] = vol[tuple(i[need] for i in idx)]; vol[~model & ~inscan] = 0
say('filled %d of %d model voxels from the nearest scan voxel' % (need.sum(), model.sum()))
# 5b. a real slice shows every sulcus as a thin cleft (the two banks touch); the fixed, drained brain of the scan has wide fluid-filled clefts
# where this model has tissue. Keep only the middle sheet of each cleft, fill the rest from the nearest tissue. The ventricles are painted as
# white matter: the simulator draws its own ventricles (the same shapes, brainin.bin) as dark holes, and they can shrink and swell with the case.
isfl = model & (vol < 0.34); sul = isfl & ~vzone
D = ndi.distance_transform_edt(sul); keep = sul & (D >= ndi.maximum_filter(D, size=3) - 0.35)
tissue = model & (vol >= 0.34); idx = ndi.distance_transform_edt(~tissue, return_distances=False, return_indices=True)
fillm = (sul & ~keep); vol[fillm] = vol[tuple(i[fillm] for i in idx)] * 0.96
vol[isfl & vzone] = WHITE_LEVEL
say('cortex at %d surface voxels; sulci: %d fluid voxels thinned to %d; %d ventricle voxels painted as white matter' % (edge0.sum(), sul.sum(), keep.sum(), (isfl & vzone).sum()))
# 6. tiled picture: slices along z (back to front), each slice an x-y tile (rows = y), 2 px apart
u8 = np.clip(vol * 220, 0, 255).astype(np.uint8); nx, ny, nz = u8.shape; cols = int(np.ceil(np.sqrt(nz * ny / nx))); rows = int(np.ceil(nz / cols)); gap = 2
img = np.zeros((rows * (ny + gap), cols * (nx + gap)), np.uint8)
for zi in range(nz):
    r, c = divmod(zi, cols); img[r * (ny + gap):r * (ny + gap) + ny, c * (nx + gap):c * (nx + gap) + nx] = u8[:, :, zi].T
Image.fromarray(img).save(os.path.join(OUT, 'brain-sim', 'brainin.webp'), 'WEBP', quality=int(os.environ.get('Q', '86')), method=6)
meta = {'lo': [float(x) for x in LO], 'step': STEP, 'n': [nx, ny, nz], 'cols': cols, 'gap': gap, 'w': img.shape[1], 'h': img.shape[0], 'white': float((wmv - csf) / (gmv - csf)), 'gray': 1.0}
json.dump(meta, open(os.path.join(OUT, 'brain-sim', 'brainin.json'), 'w'))
np.save(os.path.join(W, 'inside_vol.npy'), vol); np.save(os.path.join(W, 'inside_lab.npy'), labm)
say('wrote brainin.webp', os.path.getsize(os.path.join(OUT, 'brain-sim', 'brainin.webp')) // 1024, 'kB', meta)
# 7. real shapes of the ventricles, deep nuclei and corpus callosum (brainin.bin, gzip): used by ventMesh() and deepMesh() in index.html
LAB = {4: 'Left lateral ventricle', 43: 'Right lateral ventricle', 5: 'Left lateral ventricle', 44: 'Right lateral ventricle', 14: 'Third ventricle', 15: 'Fourth ventricle',
       10: 'Left thalamus', 49: 'Right thalamus', 11: 'Left caudate nucleus', 50: 'Right caudate nucleus', 12: 'Left putamen', 51: 'Right putamen', 13: 'Left globus pallidus', 52: 'Right globus pallidus',
       17: 'Left hippocampus', 53: 'Right hippocampus', 18: 'Left amygdala', 54: 'Right amygdala', 251: 'Corpus callosum', 252: 'Corpus callosum', 253: 'Corpus callosum', 254: 'Corpus callosum', 255: 'Corpus callosum'}
TRIS = {'occipital': 600, 'lateral': 2400, 'Third': 700, 'Fourth': 700, 'aqueduct': 400, 'thalamus': 900, 'caudate': 1000, 'putamen': 800, 'pallidus': 600, 'hippocampus': 900, 'amygdala': 500, 'callosum': 1400}
masks = {}
for code, name in LAB.items(): masks.setdefault(name, np.zeros(N, bool)); masks[name] |= labm == code
dark = v05 < 0.34   # the ventricles: dark fluid of the scan itself, inside a 3 mm margin around the template's label (the labels run a little wide)
for name in list(masks):
    if 'ventricle' not in name: continue
    small = name in ('Third ventricle', 'Fourth ventricle'); m = ndi.binary_dilation(masks[name], iterations=3 if small else 6) & dark; m = ndi.binary_opening(m, iterations=1); m = ndi.binary_fill_holes(m)
    if small: yy = np.argwhere(masks[name].any(axis=(0, 2)))[:, 0]; m &= (np.arange(N[1])[None, :, None] >= yy.min() - 4) & (np.arange(N[1])[None, :, None] <= yy.max() + 4)
    if name == 'Third ventricle': m &= (LO[1] + H * (np.arange(N[1])[None, :, None] + 0.5)) >= -3.8   # not the cistern below its floor
    lb, nl = ndi.label(m)
    if nl > 1: sizes = ndi.sum(m, lb, range(1, nl + 1)); m = lb == (1 + int(np.argmax(sizes)))
    masks[name] = m
zc = LO[2] + H * (np.arange(N[2])[None, None, :] + 0.5)
for S in ('Left', 'Right'):   # the occipital horn is the part of the lateral ventricle behind the atrium
    m = masks[S + ' lateral ventricle']; masks[S + ' occipital horn'] = m & (zc < -3.1); masks[S + ' lateral ventricle'] = m & (zc > -3.5)
def shape(name, m):
    f = ndi.gaussian_filter(m.astype(np.float32), 1.6); v, fc, _, _ = measure.marching_cubes(f, 0.5, spacing=(H, H, H)); v = v + LO[None, :] + 0.5 * H
    tri = next(t for k, t in TRIS.items() if k in name)
    if len(fc) > tri: v, fc = fast_simplification.simplify(v.astype(np.float32), fc.astype(np.int64), target_count=tri)
    tm = trimesh.Trimesh(v, fc, process=True); trimesh.smoothing.filter_taubin(tm, lamb=0.5, nu=-0.53, iterations=6); v = np.asarray(tm.vertices, np.float32)
    if 'lateral' in name or 'occipital' in name: sg = 1 if v[:, 0].mean() > 0 else -1; v[:, 0] = np.where(np.abs(v[:, 0]) < 0.17, sg * 0.17, v[:, 0])   # the septum lies in the midline; a cut there must not open the ventricle
    return v, np.asarray(tm.faces, np.uint32)[:, [0, 2, 1]]   # the scan-to-model mapping mirrors x: turn the faces so they face outward again
out = []
for name, m in masks.items():
    if m.sum() < 50: print('no shape for', name); continue
    v, fc = shape(name, m); out.append((name, v, fc))
    print('%-28s %5d points %5d triangles  x %5.1f..%5.1f y %5.1f..%5.1f z %5.1f..%5.1f' % (name, len(v), len(fc), v[:, 0].min(), v[:, 0].max(), v[:, 1].min(), v[:, 1].max(), v[:, 2].min(), v[:, 2].max()))
# the aqueduct: a narrow tube from the back-bottom of the third ventricle to the top of the fourth, through the midbrain
def pt(m, f):
    idx = np.argwhere(m); c = LO[None, :] + H * (idx + 0.5); return c[np.argmax(f(c))]
p3 = pt(masks['Third ventricle'], lambda c: -c[:, 1] - c[:, 2]) + np.array([0, 0.1, -0.1]); p4 = pt(masks['Fourth ventricle'], lambda c: c[:, 1]) + np.array([0, -0.1, 0.1]); mid = (p3 + p4) / 2 + np.array([0, 0.1, -0.15])
path = np.array([(1 - s) ** 2 * p3 + 2 * (1 - s) * s * mid + s ** 2 * p4 for s in np.linspace(0, 1, 9)])
def tube_along(path, r, sides=10):
    V, F = [], []; up = np.array([0, 1.0, 0])
    for i, c in enumerate(path):
        d = path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]; d /= np.linalg.norm(d); u = np.cross(d, up if abs(d @ up) < 0.9 else np.array([1.0, 0, 0])); u /= np.linalg.norm(u); w = np.cross(d, u)
        for k in range(sides): a = 2 * np.pi * k / sides; V.append(c + r * (np.cos(a) * u + np.sin(a) * w))
    for i in range(len(path) - 1):
        for k in range(sides): a, b = i * sides + k, i * sides + (k + 1) % sides; F += [[a, b, a + sides], [b, b + sides, a + sides]]
    n0 = len(V); V.append(path[0]); V.append(path[-1]); n1 = n0 + 1; last = (len(path) - 1) * sides
    for k in range(sides): F.append([n0, (k + 1) % sides, k]); F.append([n1, last + k, last + (k + 1) % sides])
    return np.array(V, np.float32), np.array(F, np.uint32)
tv, tf = tube_along(path, 0.075)
out.append(('Cerebral aqueduct', tv, tf)); print('aqueduct from', np.round(p3, 2), 'to', np.round(p4, 2))
# 8. landmarks (MNI mm, from standard atlases) through the maps: the page moves its hand-placed small parts to them
LM = {'STN': (12, -13, -6, 'cerebrum'), 'RN': (5, -21, -8, 'brainstem'), 'SN': (10, -18, -12, 'brainstem'), 'LC': (4, -36, -22, 'brainstem'), 'HYP': (0, -4, -10, 'cerebrum'), 'AC': (0, 2, -4, 'cerebrum'),
      'PC': (0, -25, -2, 'cerebrum'), 'MI': (0, -15, 2, 'cerebrum'), 'NAcc': (9, 11, -8, 'cerebrum'), 'HB': (3, -26, 2, 'cerebrum'), 'MGN': (15, -26, -9, 'cerebrum'), 'MON': (4, -2, 6, 'cerebrum'),
      'CLA': (33, 0, 2, 'cerebrum'), 'MAM': (1.5, -8, -13, 'cerebrum'), 'CP3': (0, -15, 8, 'cerebrum'), 'CR': (24, -12, 32, 'cerebrum'), 'CS': (24, -15, 42, 'cerebrum'), 'PAG': (0, -30, -8, 'brainstem'), 'PINEAL': (0, -33, 2, 'cerebrum')}
marks = {}
for k, (x, y, z, part) in LM.items():
    A, t = MAPS[part]
    if x == 0: marks[k] = [round(float(v), 3) for v in A @ np.array([x, y, z], float) + t]
    else:
        for S, sx in (('L', -1), ('R', 1)): marks[k + '_' + S] = [round(float(v), 3) for v in A @ np.array([sx * x, y, z], float) + t]   # MNI +x is the patient's right
tl = next(v for n, v, f in out if n == 'Left thalamus'); tr = next(v for n, v, f in out if n == 'Right thalamus'); marks['thalamus'] = [round(float(v), 3) for v in (tl.mean(0) + tr.mean(0)) / 2]
bsy = np.argwhere((labm == 16).any(axis=(0, 2)))[:, 0]; marks['midbrainTop'] = round(float(LO[1] + H * (bsy.max() + 0.5)), 3)
print('marks', marks)
buf = bytearray(b'BIN1' + struct.pack('<I', len(out) + 1))
for name, v, fc in out:
    nb = name.encode(); lo = v.min(0); sc = max(float((v.max(0) - lo).max()) / 65535, 1e-6); q = np.clip(np.round((v - lo) / sc), 0, 65535).astype(np.uint16); assert len(v) < 65536
    buf += struct.pack('<H', len(nb)) + nb + b'\0' * ((4 - (2 + len(nb)) % 4) % 4) + struct.pack('<3ffII', *[float(x) for x in lo], sc, len(v), len(fc)) + q.tobytes() + (b'\0\0' if (len(v) * 3) % 2 else b'') + fc.astype(np.uint16).tobytes() + (b'\0\0' if (len(fc) * 3) % 2 else b'')
js = json.dumps(marks).encode(); buf += struct.pack('<H', 5) + b'marks' + b'\0' + struct.pack('<3ffII', 0, 0, 0, 0, 0, len(js)) + js + b'\0' * ((4 - len(js) % 4) % 4)   # a last entry named marks: JSON instead of a shape
open(os.path.join(OUT, 'brain-sim', 'brainin.bin'), 'wb').write(gzip.compress(bytes(buf), 9))
say('wrote brainin.bin', os.path.getsize(os.path.join(OUT, 'brain-sim', 'brainin.bin')) // 1024, 'kB')
