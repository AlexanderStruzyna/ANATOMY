# Builds points.json: the standard bedside test points (ISNCSCI key sensory points, peripheral nerve autonomous zones,
# reflex strike sites, key muscle bellies) placed on the skin of the BodyParts3D body from bony and muscle landmarks.
# Run from tools/: python3 points.py
import json, numpy as np, trimesh, body
P = body.load(); SKIN = body.find(P, 'skin', 'M')
SKM = max(trimesh.Trimesh(SKIN.v, SKIN.f, process=False).split(only_watertight=False), key=lambda c: len(c.vertices))   # outer surface only
SKV = np.asarray(SKM.vertices)
def part(n, sd): p = body.find(P, n, sd); assert p is not None, n; return p
def cen(n, sd): return part(n, sd).v.mean(0)
def lm(n, sd, sl=(0, 1), f=(0.5, 0.5, 0.5)): return body.landmark(part(n, sd), sd, sl, f)
def D(sd, x, y, z): return np.array([x if sd == 'R' else -x, y, z], float)   # x<0 = lateral for the right side
def hit(p, d, out=0.12, lim=10):
    """first skin surface met when coming in from outside along -d (the skin mesh has inner shells)"""
    p = np.asarray(p, float); d = np.asarray(d, float); d = d / np.linalg.norm(d); q = p + d * lim
    loc, _, _ = SKM.ray.intersects_location(np.array([q]), np.array([-d]))
    if len(loc):
        t = (loc - q) @ -d; ok = t < lim + 0.5
        if ok.any(): h = loc[ok][np.argmin(t[ok])]; LD[0] = d; return h + d * out
    return near(p)
def mid(p, sd, out=0.12):
    """medial surface of a leg: come in from the midline toward this side"""
    q = np.array([0.0, p[1], p[2]]); d = np.array([-1.0 if sd == 'R' else 1.0, 0, 0])
    loc, _, _ = SKM.ray.intersects_location(np.array([q]), np.array([d]))
    if not len(loc): return near(p)
    h = loc[np.argmin((loc - q) @ d)]; LD[0] = -d; return h - d * out
LD = [np.zeros(3)]
def near(p):
    i = np.argmin(((SKV - p) ** 2).sum(1)); LD[0] = np.asarray(SKM.vertex_normals[i]); return SKV[i].copy()
def ext(n, sd, axis, sgn, sl=(0, 1)):
    """extreme vertex of a part along an axis (in a height slice)"""
    v = part(n, sd).v; y0, y1 = v[:, 1].min(), v[:, 1].max(); m = (v[:, 1] >= y0 + sl[0] * (y1 - y0)) & (v[:, 1] <= y0 + sl[1] * (y1 - y0))
    w = v[m]; return w[np.argmax(w[:, axis] * sgn)].copy()
def mus(n, bone, sd, push=None):
    """surface over a muscle belly: ray from the bone axis through the muscle centroid"""
    c = cen(n, sd); v = part(bone, sd).v; b = v[np.abs(v[:, 1] - c[1]) < 2].mean(0) if (np.abs(v[:, 1] - c[1]) < 2).any() else v.mean(0)
    d = c - b; d[1] *= 0.2
    if push is not None: d = d / np.linalg.norm(d) + push
    return hit(c, d)
def ribY(n, sd, x):
    ys = []
    for nm in (n + ' rib', n + ' costal cartilage'):
        p = body.find(P, nm, sd)
        if p is None or nm.split()[0] not in p.base: continue
        v = p.v; m = (np.abs(np.abs(v[:, 0]) - abs(x)) < 1.2) & (np.sign(v[:, 0]) == np.sign(x)) & (v[:, 2] > 8)
        if m.any(): ys.append(v[m, 1].mean())
    return float(np.mean(ys))
OUT = {}; LD = [np.zeros(3)]
def put(k, sd, p, n=None): n = np.asarray(n if n is not None else LD[0], float); n = n / max(1e-9, np.linalg.norm(LD[0])); OUT[k + ('' if sd == 'M' else '_' + sd)] = [round(float(a), 2) for a in p] + [round(float(a), 2) for a in n]
ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth']
for sd in 'RL':
    sg = -1 if sd == 'R' else 1          # sign of x on this side (lateral direction)
    # ---------------- ISNCSCI key sensory points ----------------
    occ = part('occipital bone', 'M').v; inion = occ[np.argmin(occ[:, 2] - 0.0 * occ[:, 1])]
    put('ks_C2', sd, hit(np.array([sg * 1.6, inion[1] + 0.5, inion[2] + 4]), [0, 0, -1]))
    cl = part('clavicle', sd).v; cm = cl.mean(0); mcl = cm[0]
    put('ks_C3', sd, hit(np.array([mcl, cm[1] + 2.6, cm[2] - 1.5]), [0, 0.35, 1], lim=6))
    ac = cl[np.argmax(cl[:, 0] * sg)]; put('ks_C4', sd, hit(ac + np.array([-sg * 0.6, -0.5, 0]), [0, 1, 0.1]))
    he = part('humerus', sd).v; hy0 = he[:, 1].min()
    lat_e = ext('humerus', sd, 0, sg, (0, 0.08)); med_e = ext('humerus', sd, 0, -sg, (0, 0.08))
    put('ks_C5', sd, hit(lat_e + np.array([-sg * 1.2, 0.8, 1.2]), [-sg * 0.15, 0, 1]))
    put('ks_T1', sd, hit(med_e + np.array([sg * 1.0, 0.8, 1.2]), [sg * 0.25, 0, 1]))
    put('ks_C6', sd, hit(cen('proximal phalanx of thumb', sd), D(sd, -0.7, 0, -0.7)))
    put('ks_C7', sd, hit(cen('proximal phalanx of middle finger', sd), [0, 0, -1]))
    put('ks_C8', sd, hit(cen('proximal phalanx of little finger', sd), D(sd, 0.25, 0, -1)))
    hh = ext('humerus', sd, 1, 1); put('ks_T2', sd, near(hh + np.array([-sg * 3.2, -5.5, -0.5])))
    xm = mcl * 1.08
    y3, y4, y5, y6 = (ribY(ORD[i], sd, xm) for i in (2, 3, 4, 5))
    stb = part('body of sternum', 'M').v; xiph = stb[:, 1].min()
    pts = {'T3': (y3 + y4) / 2, 'T4': (y4 + y5) / 2, 'T5': (y5 + y6) / 2}; xiph = min(xiph, pts['T5'] - 3.2); pts['T6'] = xiph
    l3 = cen('third lumbar vertebra', 'M')[1]; l4 = cen('fourth lumbar vertebra', 'M')[1]; umb = (l3 + l4) / 2
    il = part('inguinal ligament', sd).v; ilm = il.mean(0)
    pts.update({'T10': umb, 'T8': (xiph + umb) / 2, 'T7': (xiph * 3 + umb) / 4, 'T9': (xiph + umb * 3) / 4})
    pts['T11'] = (umb + ilm[1]) / 2
    for k, y in pts.items():
        x = xm if k in ('T3', 'T4', 'T5') else (mcl * 0.95 if k in ('T6', 'T7') else mcl * 0.85 if k in ('T8', 'T9') else mcl * 0.7)
        put('ks_' + k, sd, hit(np.array([x, y, 6]), [0, 0, 1], lim=25))
    put('ks_T12', sd, hit(ilm + np.array([0, 0.5, -2]), [0, 0.3, 1], lim=25))
    fe = part('femur', sd).v; fy0, fy1 = fe[:, 1].min(), fe[:, 1].max()
    mfc = ext('femur', sd, 0, -sg, (0, 0.08)); put('ks_L3', sd, mid(mfc, sd))
    t12 = np.array(OUT['ks_T12_' + sd]); l3 = np.array(OUT['ks_L3_' + sd]); c2 = (t12 + l3) / 2
    put('ks_L2', sd, hit(np.array([c2[0] - sg * 0.6, c2[1], c2[2] - 5]), [0, 0, 1], lim=14))
    l2 = np.array(OUT['ks_L2_' + sd]); c1 = (t12 + l2) / 2; put('ks_L1', sd, hit(np.array([c1[0], c1[1], c1[2] - 5]), [0, 0, 1], lim=14))
    mm = ext('tibia', sd, 0, -sg, (0, 0.06)); put('ks_L4', sd, mid(mm, sd))
    mt3 = part('third metatarsal bone', sd).v; mtp3 = mt3[np.argmax(mt3[:, 2])]; put('ks_L5', sd, hit(mtp3 + np.array([0, -0.3, -0.8]), [0, 1, 0.15]))
    ca = part('calcaneus', sd).v; ch = ca[(ca[:, 2] < ca[:, 2].min() + 2.5)].mean(0); put('ks_S1', sd, hit(ch, [sg, -0.15, 0]))
    put('ks_S2', sd, hit(np.array([ext('femur', sd, 1, -1)[0], fy0 + 2.5, fe[fe[:, 1] < fy0 + 4][:, 2].min() + 1]), [0, 0, -1]))
    hb = part('hip bone', sd).v; hb = hb[hb[:, 2] < hb[:, 2].mean()]; isch = hb[np.argmin(hb[:, 1])]
    put('ks_S3', sd, hit(isch + np.array([sg * 2.8, -0.8, 0]), [0, -0.2, -1], lim=12))
    eas = cen('external anal sphincter', 'M'); put('ks_S45', sd, near(eas + np.array([sg * 1.2, -1.5, -1.5])), [0, -0.6, -1])
    # trigeminal: forehead (V1), cheek (V2), chin/lower jaw (V3)
    fb = part('frontal bone', 'M').v; put('ks_V1', sd, hit(np.array([sg * 2.6, fb[:, 1].max() - 4.5, 10]), [0, 0, 1]))
    zy = cen('zygomatic bone', sd); put('ks_V2', sd, hit(zy + np.array([-sg * 1.6, -1.6, 0]), [sg * 0.25, 0, 1]))
    mn = part('mandible', 'M').v; put('ks_V3', sd, hit(np.array([sg * 2.6, mn[:, 1].min() + 1.4, mn[:, 2].max() - 2]), [sg * 0.3, -0.2, 1]))
    # angle of the jaw: great auricular (C2/C3), not trigeminal
    ang = mn[np.argmax(mn[:, 0] * sg - 0.6 * mn[:, 1] - 0.4 * mn[:, 2])]; put('pz_ga', sd, hit(ang + np.array([-sg * 0.2, 0.5, 0]), [sg, -0.2, -0.3]))
    # ---------------- peripheral nerve autonomous zones ----------------
    put('pz_med', sd, hit(cen('distal phalanx of index finger', sd), [0, -0.15, 1]))
    put('pz_uln', sd, hit(cen('distal phalanx of little finger', sd), [0, -0.15, 1]))
    m1, m2 = cen('first metacarpal bone', sd), cen('second metacarpal bone', sd); put('pz_rad', sd, hit((m1 + m2) / 2 + np.array([0, -0.5, 0]), [0, 0, -1]))
    put('pz_ax', sd, hit(np.r_[he[np.abs(he[:, 1] - (hy0 + 0.72 * (he[:, 1].max() - hy0))) < 1].mean(0)], D(sd, -1, 0, -0.1)))
    ra = part('radius', sd).v; ry0, ry1 = ra[:, 1].min(), ra[:, 1].max(); rc = ra[np.abs(ra[:, 1] - (ry0 + 0.55 * (ry1 - ry0))) < 1].mean(0)
    put('pz_lcfa', sd, hit(rc, D(sd, -1, 0, 0.35)))
    ul = part('ulna', sd).v; uy0, uy1 = ul[:, 1].min(), ul[:, 1].max(); uc = ul[np.abs(ul[:, 1] - (uy0 + 0.6 * (uy1 - uy0))) < 1].mean(0)
    put('pz_mcfa', sd, hit(uc, D(sd, 1, 0, 0.3), lim=4))
    put('pz_lfcn', sd, hit(fe[np.abs(fe[:, 1] - (fy0 + 0.68 * (fy1 - fy0))) < 1].mean(0), D(sd, -1, 0, 0.35)))
    put('pz_obt', sd, mid(fe[np.abs(fe[:, 1] - (fy0 + 0.6 * (fy1 - fy0))) < 1].mean(0), sd))
    ti = part('tibia', sd).v; ty0, ty1 = ti[:, 1].min(), ti[:, 1].max(); put('pz_saph', sd, mid(ti[np.abs(ti[:, 1] - (ty0 + 0.3 * (ty1 - ty0))) < 1].mean(0), sd))
    mt1, mt2 = part('first metatarsal bone', sd).v, part('second metatarsal bone', sd).v
    web = (mt1[np.argmax(mt1[:, 2])] + mt2[np.argmax(mt2[:, 2])]) / 2; put('pz_dfn', sd, hit(web + np.array([0, -0.2, 0.3]), [0, 1, 0.2]))
    put('pz_sfn', sd, hit((cen('second metatarsal bone', sd) + cen('third metatarsal bone', sd)) / 2 + np.array([0, 0, -1.5]), [0, 1, 0.1]))
    m5 = part('fifth metatarsal bone', sd).v; put('pz_sur', sd, hit(m5[np.argmin(m5[:, 2])] + np.array([0, 0, 0.5]), D(sd, -1, -0.1, 0)))
    put('pz_tib', sd, hit((cen('first metatarsal bone', sd) + cen('second metatarsal bone', sd)) / 2 + np.array([0, 0, -1]), [0, -1, 0]))
    put('pz_pud', sd, near(eas + np.array([sg * 2.0, -1.8, -0.5])), [0, -0.6, -1])
    # ---------------- reflex strike sites ----------------
    rt = ext('radius', sd, 1, 1); put('rx_biceps', sd, hit(rt + np.array([sg * 0.6, 1.0, 0]), [0, 0, 1]))
    rs = ext('radius', sd, 1, -1); put('rx_brachiorad', sd, hit(ra[np.abs(ra[:, 1] - (ry0 + 0.2 * (ry1 - ry0))) < 1].mean(0), D(sd, -1, 0, 0.3)))
    ol = ext('ulna', sd, 1, 1); put('rx_triceps', sd, hit(ol + np.array([0, 2.5, 0.8]), [0, 0, -1]))
    put('rx_finger', sd, hit(cen('distal phalanx of middle finger', sd), [0, 0, -1]))
    put('rx_abd', sd, hit(np.array([sg * 4.5, umb + 5, 6]), [0, 0, 1], lim=25))
    put('rx_crem', sd, mid(fe[np.abs(fe[:, 1] - (fy0 + 0.84 * (fy1 - fy0))) < 1].mean(0) + np.array([0, 0, 1.5]), sd))
    pa = part('patella', sd).v; put('rx_knee', sd, hit(np.array([pa.mean(0)[0], pa[:, 1].min() - 2.2, pa.mean(0)[2] - 2]), [0, 0, 1]))
    at = cen('calcaneal tendon', sd); put('rx_ankle', sd, hit(at, [0, 0, -1]))
    put('rx_plantar', sd, hit((cen('calcaneus', sd) * 0.4 + cen('fifth metatarsal bone', sd) * 0.6) + D(sd, -0.5, 0, 0), [0, -1, 0]))
    put('rx_anal', sd, near(eas + np.array([sg * 1.5, -1.2, -1.8])), [0, -0.6, -1])
put('rx_jaw', 'M', hit(np.array([0, part('mandible', 'M').v[:, 1].min() + 1.6, 12]), [0, -0.15, 1]))
put('rx_bc', 'M', near(cen('external anal sphincter', 'M') + np.array([0, -1.5, -2])), [0, -0.6, -1])
for sd in 'RL':
    sg = -1 if sd == 'R' else 1
    # ---------------- ISNCSCI key muscles ----------------
    put('km_C5', sd, mus('long head of biceps brachii', 'humerus', sd))
    put('km_C6', sd, mus('extensor carpi radialis longus', 'radius', sd))
    put('km_C7', sd, mus('lateral head of triceps brachii', 'humerus', sd, D(sd, 0, 0, -0.6)))
    put('km_C8', sd, mus('flexor digitorum profundus', 'ulna', sd, np.array([0, 0, 0.5])))
    put('km_T1', sd, mus('abductor digiti minimi of hand', 'fifth metacarpal bone', sd))
    il = part('inguinal ligament', sd).v.mean(0); put('km_L2', sd, hit(il + np.array([0, -4, -2]), [0, 0, 1], lim=20))
    put('km_L3', sd, mus('rectus femoris', 'femur', sd))
    put('km_L4', sd, mus('tibialis anterior', 'tibia', sd))
    put('km_L5', sd, hit(cen('proximal phalanx of big toe', sd), [0, 1, 0.2]))
    put('km_S1', sd, mus('medial head of gastrocnemius', 'tibia', sd))
json.dump(OUT, open('../points.json', 'w'), separators=(',', ':'))
print(len(OUT), 'points')
for k in sorted(OUT):
    if k.endswith('_R') or '_' not in k[3:]: print(k, OUT[k])
