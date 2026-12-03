# Second wave of named vessels, run inside gen.py (exec) after the first tree is built, so every helper and V are in
# scope. Branches of the subclavian, axillary, brachial, forearm, external and internal carotid, the intercostal,
# lumbar, phrenic, adrenal, gonadal, bronchial and spinal arteries, the celiac, superior and inferior mesenteric and
# internal iliac branches, the hip, knee and foot branches; and the azygos system, intercostal, lumbar, gonadal,
# adrenal, portal tributaries (left gastric, inferior mesenteric, paraumbilical), deep forearm veins, hand and foot
# arches, perforators, face and neck veins, deep cerebral veins, cavernous and petrosal sinuses and bridging veins.
# Coordinates: cm, y up, +z anterior, subject's right = -x (given for the right side; mir() flips for the left).
import json as _json
LR = lambda s: 'Right' if s == 'R' else 'Left'
def at(k, u):
    """point a fraction u of the way along vessel k (by length)"""
    p = np.asarray(V[k]['pts'], float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    t = u * d[-1]; i = min(len(p) - 2, int(np.searchsorted(d, t, side='right') - 1)); i = max(i, 0)
    f = 0 if d[i + 1] == d[i] else (t - d[i]) / (d[i + 1] - d[i]); return p[i] * (1 - f) + p[i + 1] * f
def near(k, q):
    a, _ = nearest_on(k, np.asarray(q, float)); return a
def bcl(name, side, f=(0.5, 0.5, 0.5), o=(0, 0, 0)):
    """like bc() but with x measured from the LATERAL side (0 = lateral, 1 = medial)"""
    return bc(name, side, (1 - f[0], f[1], f[2]), o)
def M(s, *pts): return [mir(p, s) for p in pts]
def vert(nm):
    v = bone(nm, 'M').v; return v.min(0), v.max(0)
TV = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']

# ================= chest wall: intercostals and azygos system =================
def rib_path(s, i):
    v = bone('# ' + TV[i - 1] + ' rib', s).v; ax = np.abs(v[:, 0]); phi = np.arctan2(v[:, 2] - 8.0, ax)
    b = np.linspace(phi.min(), phi.max(), 12); out = []
    for j in range(11):
        m = (phi >= b[j]) & (phi <= b[j + 1])
        if m.sum() < 4: continue
        q = v[m]; c = q.mean(0); c[1] = q[:, 1].min() + 0.2; c[0] *= 0.97; out.append(c)   # costal groove at the lower border
    return out
# azygos: right front of the vertebral bodies from L1 to T4, then arches forward over the right main bronchus into the SVC
az = []
for nm in ['first lumbar vertebra'] + ['%s thoracic vertebra' % TV[i] for i in range(11, 3, -1)]:
    lo, hi = vert(nm); az.append(np.array([-1.7, (lo[1] + hi[1]) / 2, hi[2] - 0.5]))
az += [np.array([-1.9, 131.6, 6.4]), np.array([-2.3, 131.9, 8.4]), near('svc', [-1.8, 130.6, 10.6])]
add('azygos', 'Azygos vein', 'v', az, [0.22, 0.36], 'svc', 'M')
hz = []
for nm in ['first lumbar vertebra', 'twelfth thoracic vertebra', 'eleventh thoracic vertebra', 'tenth thoracic vertebra']:
    lo, hi = vert(nm); hz.append(np.array([1.9, (lo[1] + hi[1]) / 2, hi[2] - 0.8]))
hz += [np.array([1.2, 117.6, 6.4]), near('azygos', [-1.7, 117.6, 7.0])]
add('hemiaz', 'Hemiazygos vein', 'v', hz, [0.16, 0.2], 'azygos', 'M')
ahz = [np.array([2.0, 131.0, 5.8]), np.array([2.0, 127.5, 5.9]), np.array([1.9, 124.0, 6.2]), np.array([1.0, 122.0, 6.4]), near('azygos', [-1.7, 121.6, 6.9])]
add('ahemiaz', 'Accessory hemiazygos vein', 'v', ahz, [0.14, 0.18], 'azygos', 'M')
for s in 'RL':
    S = '_' + s; sx = -1 if s == 'R' else 1
    for i in range(3, 12):
        rp = rib_path(s, i)
        if len(rp) < 4: continue
        y0 = rp[0][1]; a0 = near('desc', [0.5, y0 - 0.6, 7.5])
        pts = [a0, np.array([sx * 2.2, y0 - 0.5, 5.6])] + [p for p in rp[:-1]]
        add('icart%d%s' % (i, S), '%s %s posterior intercostal artery' % (LR(s), ['', '', '', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh'][i]), 'a', pts, [0.09, 0.05], 'desc', s, term=1)
        if i >= 4:
            drain = 'azygos' if s == 'R' else ('ahemiaz' if i <= 8 else 'hemiaz')
            vp = [p + np.array([sx * 0.15, 0.35, 0.1]) for p in rp[:-1][::-1]] + [np.array([sx * 2.3, y0 - 0.2, 5.4]), near(drain, [sx * 1.8, y0 - 0.3, 6.5])]
            add('icvein%d%s' % (i, S), '%s %s posterior intercostal vein' % (LR(s), ['', '', '', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh'][i]), 'v', vp, [0.06, 0.09], drain, s)
# spinal cord arteries (anterior spinal artery and the artery of Adamkiewicz)
try:
    CORD = _json.load(open(os.path.join(os.path.dirname(__file__), '..', '..', 'nervous-system', 'nerves.json')))['cord']
except Exception:
    CORD = [dict(p=[0, y, 3.0], d=0.35) for y in np.linspace(149, 104, 40)]
asa = [V['vert_R']['pts'][-2], np.array([-0.2, 150.0, 8.4])] + [np.array([0, c['p'][1], c['p'][2] + c['d'] + 0.08]) for c in CORD[::3] if c['p'][1] < 149.5]
add('asa', 'Anterior spinal artery', 'a', asa, [0.05, 0.035], 'vert_R', 'M', term=1)
ic9 = V['icart10_L']['pts']; yA = ic9[1][1]
cz = min(CORD, key=lambda c: abs(c['p'][1] - (yA + 1.6)))
add('adamk', 'Artery of Adamkiewicz (great radicular artery)', 'a', [ic9[1], np.array([3.0, yA, 3.9]), np.array([2.1, yA + 0.3, 3.0]), np.array([0.8, yA + 1.5, cz['p'][2] + 0.3]), np.array([0, yA + 1.7, cz['p'][2] + cz['d'] + 0.08])], 0.045, 'icart10_L', 'L', term=1)

# ================= aortic visceral and parietal branches =================
for s in 'RL':
    S = '_' + s; sx = -1 if s == 'R' else 1
    add('iphr' + S, LR(s) + ' inferior phrenic artery', 'a', [near('desc', [0.6, 109.6, 10.6]), np.array([sx * 1.8, 111.6, 9.6]), np.array([sx * 3.6, 113.8, 9.2]), np.array([sx * 6.2, 116.2, 9.8]), np.array([sx * 8.0, 117.0, 11.5])], [0.08, 0.05], 'desc', s, term=1)
    adr = np.array([sx * 4.4 if s == 'R' else 4.2, 111.2, 8.4])
    add('msra' + S, LR(s) + ' middle suprarenal (adrenal) artery', 'a', [near('desc', [0.6, 107.8, 10.8]), np.array([sx * 2.2, 109.6, 9.6]), adr], 0.05, 'desc', s, term=1)
    add('adrv' + S, LR(s) + ' suprarenal (adrenal) vein', 'v', [adr + np.array([0, -0.3, 0.3]), np.array([sx * 2.8, 109.6, 10.4]) if s == 'R' else np.array([3.6, 107.8, 10.0]), near('ivc', [-1.4, 110.0, 11.6]) if s == 'R' else near('rv_L', [3.0, 105.4, 10.6])], 0.07, 'ivc' if s == 'R' else 'rv_L', s)
    g0 = near('desc', [0.6, 103.6, 12.6])
    gp = [g0, np.array([sx * 1.8, 102.4, 13.0]), np.array([sx * 3.4, 97.0, 11.6]), np.array([sx * 4.6, 91.0, 11.4]), np.array([sx * 5.4, 86.2, 13.6]), np.array([sx * 5.6, 84.4, 15.0]), np.array([sx * 3.6, 81.4, 16.0]), np.array([sx * 2.4, 78.4, 15.8])]
    add('gona' + S, LR(s) + ' gonadal (testicular or ovarian) artery', 'a', gp, [0.06, 0.05], 'desc', s, term=1)
    gv = [p + np.array([sx * 0.45, 0, 0.2]) for p in gp[:0:-1]]
    gv += [near('ivc', [-1.2, 101.6, 11.6])] if s == 'R' else [np.array([2.7, 103.0, 11.0]), near('rv_L', [2.5, 105.2, 11.2])]
    add('gonv' + S, LR(s) + ' gonadal (testicular or ovarian) vein', 'v', gv, [0.08, 0.12], 'ivc' if s == 'R' else 'rv_L', s)
    for li, nm in [(1, 'first'), (2, 'second'), (3, 'third'), (4, 'fourth')]:
        lo, hi = vert(nm + ' lumbar vertebra'); y = (lo[1] + hi[1]) / 2
        add('luma%d%s' % (li, S), '%s %s lumbar artery' % (LR(s), nm), 'a', [near('desc', [0.6, y, 10.6]), np.array([sx * 2.8, y - 0.2, 8.6]), np.array([sx * 4.0, y - 0.4, 6.0]), np.array([sx * 6.4, y - 0.6, 3.4])], 0.06, 'desc', s, term=1)
        if li in (2, 3):
            add('lumv%d%s' % (li, S), '%s %s lumbar vein' % (LR(s), nm), 'v', [np.array([sx * 6.4, y - 0.3, 3.6]), np.array([sx * 4.1, y - 0.1, 6.1]), np.array([sx * 2.6, y + 0.1, 8.9]), near('ivc', [-0.8, y, 11.4])], [0.07, 0.09], 'ivc', s)
    # ascending lumbar veins: from the common iliac veins up beside the vertebral bodies into the azygos / hemiazygos
    civ = V['civ' + S]['pts']; cv0 = civ[len(civ) // 2]
    add('alv' + S, LR(s) + ' ascending lumbar vein', 'v', [cv0, np.array([sx * 3.4, 96.0, 8.4]), np.array([sx * 3.2, 100.5, 7.4]), np.array([sx * 2.8, 104.0, 7.0]), az[0] if s == 'R' else hz[0]], [0.1, 0.14], 'azygos' if s == 'R' else 'hemiaz', s)
    add('brona' + S, LR(s) + ' bronchial artery', 'a', [near('desc', [1.6, 126.6, 7.6]), np.array([sx * 1.4, 126.8, 7.4]), np.array([sx * 2.8, 126.6, 8.2]), np.array([sx * 4.2, 126.2, 8.6])], 0.05, 'desc', s, term=1)
add('msa', 'Median sacral artery', 'a', [near('desc', [0.6, 96.4, 12.4]), np.array([0.3, 93.6, 10.8]), np.array([0.1, 90.0, 9.2]), np.array([0.0, 86.0, 7.2]), np.array([0.0, 81.6, 4.6])], 0.06, 'desc', 'M', term=1)

# ================= celiac, superior and inferior mesenteric branches =================
ch = V['cha']['pts'][-1]
add('pha', 'Proper hepatic artery', 'a', [ch, np.array([-2.6, 111.4, 14.0]), np.array([-3.6, 112.0, 13.6])], 0.14, 'cha', 'M')
add('rha', 'Right hepatic artery', 'a', [np.array([-3.6, 112.0, 13.6]), np.array([-5.4, 112.5, 13.1]), np.array([-7.4, 113.2, 12.0]), np.array([-9.0, 114.0, 10.6])], [0.11, 0.08], 'pha', 'M', term=1)
add('lha', 'Left hepatic artery', 'a', [np.array([-3.6, 112.0, 13.6]), np.array([-2.6, 112.9, 14.6]), np.array([-0.2, 113.8, 15.6]), np.array([2.0, 114.3, 15.6])], [0.1, 0.07], 'pha', 'M', term=1)
add('cyst', 'Cystic artery', 'a', [at('rha', 0.25), np.array([-4.9, 110.2, 14.4]), np.array([-5.4, 108.8, 15.2]), np.array([-5.8, 107.4, 15.8])], 0.05, 'rha', 'M', term=1)
add('rgast', 'Right gastric artery', 'a', [at('pha', 0.3), np.array([-1.6, 111.0, 15.4]), np.array([0.4, 111.6, 16.4]), np.array([2.2, 113.0, 16.2])], 0.06, 'pha', 'M', term=1)
add('lga2', 'Left gastric artery (lesser curve and oesophageal branches)', 'a', [V['lga']['pts'][-1], np.array([2.0, 110.8, 15.0]), np.array([2.4, 113.4, 14.0]), np.array([1.4, 116.4, 11.2]), np.array([0.6, 118.4, 9.6])], [0.1, 0.06], 'lga', 'M', term=1)
add('gda', 'Gastroduodenal artery', 'a', [ch, np.array([-1.8, 110.0, 15.0]), np.array([-2.1, 108.0, 15.1]), np.array([-2.4, 106.4, 15.3])], 0.11, 'cha', 'M')
add('rgea', 'Right gastroepiploic artery', 'a', [np.array([-2.4, 106.4, 15.3]), np.array([-0.4, 105.8, 17.0]), np.array([2.4, 105.9, 17.8]), np.array([5.2, 106.8, 17.6])], [0.08, 0.06], 'gda', 'M', term=1)
add('spda', 'Superior pancreaticoduodenal arteries', 'a', [np.array([-2.4, 106.4, 15.3]), np.array([-4.0, 105.8, 14.4]), np.array([-5.0, 104.4, 13.4]), np.array([-4.4, 102.6, 13.0])], 0.06, 'gda', 'M', term=1)
sp = V['spa']['pts']
add('lgea', 'Left gastroepiploic artery', 'a', [sp[-3], np.array([9.2, 109.0, 12.6]), np.array([8.2, 107.4, 15.6]), np.array([5.4, 106.9, 17.4])], [0.07, 0.05], 'spa', 'M', term=1)
add('sgas', 'Short gastric arteries', 'a', [sp[-2], np.array([9.6, 112.4, 10.2]), np.array([9.4, 115.0, 11.2]), np.array([7.8, 117.0, 12.2])], 0.05, 'spa', 'M', term=1)
add('dpan', 'Dorsal and great pancreatic arteries', 'a', [sp[len(sp) // 3], np.array([3.0, 107.4, 12.4]), np.array([2.2, 106.4, 13.0])], 0.05, 'spa', 'M', term=1)
s0 = V['sma']['pts'][-1]
sma2 = [s0, np.array([0.4, 102.2, 16.4]), np.array([-0.4, 99.0, 16.8]), np.array([-1.6, 95.6, 16.4]), np.array([-3.4, 92.4, 15.4]), np.array([-5.4, 90.2, 14.2])]
add('sma2', 'Superior mesenteric artery (in the mesentery)', 'a', sma2, [0.24, 0.12], 'sma', 'M')
add('ipda', 'Inferior pancreaticoduodenal artery', 'a', [at('sma', 0.85), np.array([-1.4, 103.4, 14.4]), np.array([-3.2, 102.6, 13.4]), np.array([-4.4, 102.8, 13.0])], 0.05, 'sma', 'M', term=1)
add('mcol', 'Middle colic artery', 'a', [at('sma2', 0.1), np.array([0.8, 104.6, 17.6]), np.array([-1.0, 106.0, 18.0]), np.array([-4.0, 106.6, 17.4])], [0.1, 0.07], 'sma2', 'M', term=1)
add('rcol', 'Right colic artery', 'a', [at('sma2', 0.42), np.array([-3.0, 99.0, 15.8]), np.array([-6.4, 99.2, 14.2]), np.array([-8.8, 99.6, 12.8])], [0.09, 0.06], 'sma2', 'M', term=1)
add('icol', 'Ileocolic artery', 'a', [at('sma2', 0.8), np.array([-5.0, 91.8, 14.6]), np.array([-6.8, 90.8, 13.8]), np.array([-8.2, 90.6, 12.8])], [0.1, 0.07], 'sma2', 'M', term=1)
add('appa', 'Appendicular artery', 'a', [at('icol', 0.7), np.array([-6.6, 89.8, 13.4]), np.array([-5.6, 89.6, 13.2]), np.array([-4.4, 89.8, 13.0])], 0.04, 'icol', 'M', term=1)
for j, (u, e) in enumerate([(0.18, [5.2, 101.4, 16.4]), (0.3, [7.2, 98.6, 16.6]), (0.42, [6.6, 95.0, 16.6]), (0.52, [4.6, 92.6, 16.2])]):
    st = at('sma2', u); m = (st + np.array(e)) / 2 + np.array([0.4, 0.8, 0.6])
    add('jeja%d' % j, 'Jejunal artery and arcades %d' % (j + 1), 'a', [st, m, np.array(e)], [0.07, 0.05], 'sma2', 'M', term=1)
for j, (u, e) in enumerate([(0.62, [2.4, 88.4, 15.6]), (0.72, [-0.6, 86.2, 15.2]), (0.86, [-3.4, 87.4, 14.8])]):
    st = at('sma2', u); m = (st + np.array(e)) / 2 + np.array([0.3, -0.5, 0.6])
    add('ilea%d' % j, 'Ileal artery and arcades %d' % (j + 1), 'a', [st, m, np.array(e)], [0.06, 0.045], 'sma2', 'M', term=1)
im = V['ima']['pts']
add('lcol', 'Left colic artery', 'a', [im[len(im) // 3], np.array([3.4, 98.8, 13.4]), np.array([6.6, 99.6, 11.8]), np.array([9.2, 100.6, 10.4])], [0.08, 0.06], 'ima', 'M', term=1)
add('sigma', 'Sigmoid arteries', 'a', [im[-1], np.array([2.8, 92.6, 13.4]), np.array([4.4, 89.6, 12.0]), np.array([4.2, 87.0, 10.6])], [0.07, 0.05], 'ima', 'M', term=1)
add('sra', 'Superior rectal artery', 'a', [im[-1], np.array([1.2, 92.4, 11.0]), np.array([0.5, 88.6, 8.0]), np.array([0.2, 85.2, 6.2]), np.array([0.1, 81.6, 5.0])], [0.08, 0.05], 'ima', 'M', term=1)
# portal tributaries and portosystemic connections
add('smv2', 'Superior mesenteric vein (in the mesentery)', 'p', [p + np.array([-0.8, 0, 0.3]) for p in sma2[:0:-1]] + [V['smv']['pts'][0]], [0.16, 0.3], 'smv', 'M')
add('ileocv', 'Ileocolic vein', 'p', [p + np.array([-0.4, -0.3, 0.3]) for p in V['icol']['pts'][:0:-1]] + [at('smv2', 0.22)], [0.07, 0.1], 'smv2', 'M')
add('mcv_col', 'Middle colic vein', 'p', [p + np.array([-0.4, 0.3, 0.3]) for p in V['mcol']['pts'][:0:-1]] + [V['smv']['pts'][0] * 0.5 + V['smv']['pts'][1] * 0.5], [0.07, 0.1], 'smv', 'M')
spl = V['splv']['pts']
imv = [np.array([0.9, 84.0, 6.4]), np.array([1.8, 89.0, 9.4]), np.array([3.4, 95.0, 11.6]), np.array([3.4, 100.6, 12.0]), np.array([2.8, 104.6, 11.6]), near('splv', [2.2, 108.0, 11.2])]
add('imv', 'Inferior mesenteric vein', 'p', imv, [0.1, 0.16], 'splv', 'M')
lgv = [np.array([0.6, 117.6, 10.0]), np.array([1.6, 115.4, 12.2]), np.array([2.2, 112.6, 13.8]), np.array([1.4, 110.0, 13.4]), near('portal', [-0.8, 107.6, 12.6])]
add('lgv', 'Left gastric (coronary) vein', 'p', lgv, [0.1, 0.16], 'portal', 'M')
add('rgv', 'Right gastric vein', 'p', [p + np.array([0, 0.4, 0.2]) for p in V['rgast']['pts'][:0:-1]] + [near('portal', [-2.6, 109.6, 12.8])], [0.06, 0.08], 'portal', 'M')
add('lgev', 'Left gastroepiploic vein', 'p', [p + np.array([0.2, -0.3, 0.3]) for p in V['lgea']['pts'][:0:-1]] + [spl[1]], [0.07, 0.09], 'splv', 'M')
add('rgev', 'Right gastroepiploic vein', 'p', [p + np.array([0, -0.3, 0.3]) for p in V['rgea']['pts'][:0:-1]] + [np.array([-1.0, 105.4, 15.2]), V['smv']['pts'][1]], [0.07, 0.09], 'smv', 'M')
add('sgv', 'Short gastric veins', 'p', [p + np.array([0.3, 0.2, 0.3]) for p in V['sgas']['pts'][:0:-1]] + [spl[0]], 0.06, 'splv', 'M')
add('oesv', 'Oesophageal veins (portosystemic link)', 'v', [lgv[0], np.array([0.4, 120.6, 9.2]), np.array([0.0, 123.6, 8.4]), near('azygos', [-1.7, 125.4, 7.2])], [0.06, 0.08], 'azygos', 'M')
umb = onskin(np.array([0.0, 96.0, 20.0]), 1.0)
add('puv', 'Paraumbilical veins', 'p', [umb, np.array([0.2, 101.0, 18.8]), np.array([0.6, 106.0, 18.0]), np.array([1.0, 110.0, 17.0]), V['lpv']['pts'][-2]], 0.05, 'lpv', 'M')
add('srv', 'Superior rectal vein', 'p', [p + np.array([0.4, 0, -0.3]) for p in V['sra']['pts'][::-1][:-1]] + [imv[1]], [0.07, 0.09], 'imv', 'M')

# ================= pelvis: internal iliac branches =================
for s in 'RL':
    S = '_' + s; ia = 'iia' + S
    def P_(*q): return M(s, *q)
    add('sglut' + S, LR(s) + ' superior gluteal artery', 'a', [at(ia, 0.55)] + P_([-4.4, 89.6, 6.0], [-6.6, 88.6, 3.4], [-8.6, 89.4, 1.6], [-10.6, 89.0, 1.4]), [0.16, 0.08], ia, s, term=1)
    add('iglut' + S, LR(s) + ' inferior gluteal artery', 'a', [at(ia, 0.8)] + P_([-4.0, 85.6, 5.0], [-5.8, 83.6, 3.0], [-7.6, 81.0, 1.6], [-8.2, 77.6, 2.0]), [0.12, 0.07], ia, s, term=1)
    add('ipud' + S, LR(s) + ' internal pudendal artery', 'a', [at(ia, 0.8)] + P_([-3.8, 85.2, 5.4], [-5.0, 83.2, 3.8], [-4.6, 81.2, 4.4], [-4.2, 79.0, 7.4], [-3.0, 77.8, 11.0], [-1.6, 77.6, 13.4]), [0.09, 0.06], ia, s, term=1)
    add('obt' + S, LR(s) + ' obturator artery', 'a', [at(ia, 0.35)] + P_([-4.0, 88.0, 9.4], [-5.4, 85.2, 11.0], [-6.0, 82.6, 12.0], [-6.6, 80.6, 12.4], [-7.0, 78.6, 12.0]), [0.09, 0.06], ia, s, term=1)
    add('ut' + S, LR(s) + ' uterine artery (inferior vesical artery in men)', 'a', [at(ia, 0.45)] + P_([-3.0, 86.4, 8.6], [-2.0, 84.6, 9.2], [-1.0, 84.0, 9.0]), [0.09, 0.06], ia, s, term=1)
    add('svesa' + S, LR(s) + ' superior vesical artery', 'a', [at(ia, 0.3)] + P_([-3.4, 87.0, 10.0], [-2.8, 84.6, 11.0], [-1.8, 83.2, 11.6]), [0.07, 0.05], ia, s, term=1)
    add('mreca' + S, LR(s) + ' middle rectal artery', 'a', [at(ia, 0.6)] + P_([-2.6, 85.4, 6.4], [-1.6, 84.0, 5.6], [-1.0, 83.4, 5.4]), 0.05, ia, s, term=1)
    add('illum' + S, LR(s) + ' iliolumbar artery', 'a', [at(ia, 0.1)] + P_([-4.2, 92.4, 8.6], [-6.4, 93.2, 7.2], [-8.6, 93.4, 6.4]), [0.08, 0.05], ia, s, term=1)
    add('lsac' + S, LR(s) + ' lateral sacral artery', 'a', [at(ia, 0.5)] + P_([-2.4, 88.6, 6.6], [-2.0, 86.0, 5.4], [-1.6, 83.0, 4.2]), 0.05, ia, s, term=1)
    # ---- groin branches ----
    e = V['eia' + S]['pts'][-1]; cf = V['cfa' + S]['pts']
    add('iepi' + S, LR(s) + ' inferior epigastric artery', 'a', [at('eia' + S, 0.93)] + [onskin(mir(q, s), 1.5) for q in [[-4.6, 85.0, 17], [-3.6, 89.0, 18], [-3.0, 94.0, 19], [-2.8, 99.0, 20], [-3.4, 104.0, 20]]], [0.1, 0.07], 'eia' + S, s, term=1)
    add('dcia' + S, LR(s) + ' deep circumflex iliac artery', 'a', [at('eia' + S, 0.9)] + P_([-7.0, 84.6, 15.2], [-9.6, 88.4, 14.6], [-11.0, 91.6, 13.4], [-11.2, 94.4, 10.6]), [0.08, 0.05], 'eia' + S, s, term=1)
    add('sepi' + S, LR(s) + ' superficial epigastric artery', 'a', [at('cfa' + S, 0.2)] + [onskin(mir(q, s), 0.5) for q in [[-5.6, 83.0, 17], [-5.0, 87.0, 18], [-4.0, 92.0, 19]]], 0.05, 'cfa' + S, s, term=1)
    add('scia' + S, LR(s) + ' superficial circumflex iliac artery', 'a', [at('cfa' + S, 0.25)] + [onskin(mir(q, s), 0.5) for q in [[-8.0, 81.4, 15], [-10.4, 85.0, 15], [-11.6, 89.0, 15]]], 0.05, 'cfa' + S, s, term=1)
    add('epud' + S, LR(s) + ' external pudendal artery', 'a', [at('cfa' + S, 0.3)] + P_([-4.8, 79.6, 15.0], [-3.0, 78.6, 15.4], [-1.6, 77.6, 15.0]), 0.05, 'cfa' + S, s, term=1)
    # ---- hip, thigh and knee ----
    fhd = bcl('# femur', s, (0.75, 0.9, 0.55)); gtr = bcl('# femur', s, (0.05, 0.92, 0.55))
    pf = V['pfa' + S]['pts']
    add('lcfa' + S, LR(s) + ' lateral circumflex femoral artery', 'a', [at('pfa' + S, 0.08), gtr * 0.4 + pf[0] * 0.6 + mir([0, -1.6, 1.2], s), bcl('# femur', s, (-0.1, 0.84, 0.9)), bcl('# femur', s, (-0.2, 0.72, 0.8)), bcl('# femur', s, (-0.25, 0.5, 0.7)), bcl('# femur', s, (-0.2, 0.25, 0.7))], [0.13, 0.07], 'pfa' + S, s, term=1)
    add('mcfa' + S, LR(s) + ' medial circumflex femoral artery', 'a', [at('pfa' + S, 0.05), bcl('# femur', s, (0.95, 0.86, 0.7)), bcl('# femur', s, (0.9, 0.88, 0.25)), bcl('# femur', s, (0.6, 0.9, 0.05)), bcl('# femur', s, (0.35, 0.94, 0.15))], [0.1, 0.06], 'pfa' + S, s, term=1)
    for j, fy in enumerate([0.75, 0.62, 0.5]):
        add('perf%d%s' % (j + 1, S), '%s %s perforating artery of the thigh' % (LR(s), ['first', 'second', 'third'][j]), 'a', [at('pfa' + S, 0.35 + j * 0.25), bcl('# femur', s, (0.6, fy - 0.02, -0.1)), bcl('# femur', s, (0.2, fy - 0.04, -0.25))], 0.06, 'pfa' + S, s, term=1)
    add('dgen' + S, LR(s) + ' descending genicular artery', 'a', [at('sfa' + S, 0.9), bcl('# femur', s, (1.05, 0.15, 0.6)), bcl('# femur', s, (1.1, 0.05, 0.7)), bcl('# tibia', s, (1.05, 0.95, 0.75))], 0.05, 'sfa' + S, s, term=1)
    pp = 'pop' + S
    for nm, k, u, a, b in [('superior lateral', 'slg', 0.35, (-0.05, 0.06, 0.5), (0.1, 0.07, 1.0)), ('superior medial', 'smg', 0.35, (1.05, 0.06, 0.5), (0.9, 0.07, 1.0)),
                           ('inferior lateral', 'ilg', 0.85, None, None), ('inferior medial', 'img', 0.85, None, None)]:
        if a is not None: pts = [at(pp, u), bcl('# femur', s, (a[0], a[1], 0.15)), bcl('# femur', s, a), bcl('# femur', s, b)]
        else:
            lat = nm.endswith('lateral'); pts = [at(pp, u), bcl('# tibia', s, (-0.05 if lat else 1.05, 0.93, 0.2)), bcl('# tibia', s, (-0.1 if lat else 1.08, 0.94, 0.6)), bcl('# tibia', s, (0.2 if lat else 0.85, 0.95, 1.0))]
        add(k + S, '%s %s genicular artery' % (LR(s), nm), 'a', pts, 0.05, pp, s, term=1)
    add('sural' + S, LR(s) + ' sural arteries (to the calf muscles)', 'a', [at(pp, 0.6), bcl('# tibia', s, (0.5, 0.95, -0.4)), bcl('# tibia', s, (0.4, 0.8, -0.7)), bcl('# tibia', s, (0.5, 0.62, -0.75))], [0.08, 0.05], pp, s, term=1)
    add('atrec' + S, LR(s) + ' anterior tibial recurrent artery', 'a', [at('ata' + S, 0.08), bcl('# tibia', s, (0.2, 0.92, 1.05)), bcl('# tibia', s, (0.4, 0.97, 1.05))], 0.04, 'ata' + S, s, term=1)
    arc = [at('dpa' + S, 0.4), bcl('# third metatarsal bone', s, (0.5, 1.02, 0.12)), bcl('# fourth metatarsal bone', s, (0.5, 1.02, 0.14)), bcl('# fifth metatarsal bone', s, (0.5, 1.02, 0.2))]
    add('arcua' + S, LR(s) + ' arcuate artery of the foot', 'a', arc, 0.05, 'dpa' + S, s, term=1)
    # ---- leg veins ----
    gs = V['gsv' + S]['pts']; ss = V['ssv' + S]['pts']
    dva = [onskin(q, 0.25) for q in [bcl('# fifth metatarsal bone', s, (0.6, 1.0, 0.75)), bcl('# third metatarsal bone', s, (0.5, 1.05, 0.78)), bcl('# first metatarsal bone', s, (0.5, 1.05, 0.7))]] + [gs[0]]
    add('dvarch' + S, LR(s) + ' dorsal venous arch of the foot', 'v', dva, 0.09, 'gsv' + S, s)
    add('latmv' + S, LR(s) + ' lateral marginal vein of the foot', 'v', [dva[0], onskin(bcl('# fifth metatarsal bone', s, (0.0, 0.6, 0.2)), 0.25), onskin(bcl('# cuboid bone', s, (0.0, 0.5, 0.5)), 0.25), ss[0]], 0.08, 'ssv' + S, s)
    ptv = V['ptv' + S]['pts']
    for j, fy in enumerate([0.2, 0.35]):
        g_ = near('gsv' + S, bcl('# tibia', s, (1.2, fy, 0.3))); d_ = near('ptv' + S, g_)
        add('perfv%d%s' % (j + 1, S), '%s medial calf perforator vein (%s)' % (LR(s), ['lower', 'upper'][j]), 'v', [g_, g_ * 0.5 + d_ * 0.5 + mir([0.2, 0.2, 0], s), d_], 0.07, 'ptv' + S, s)
    aasv = [onskin(bcl('# femur', s, (0.5, 0.45, 1.0)), 0.3), onskin(bcl('# femur', s, (0.55, 0.65, 1.0)), 0.3), onskin(bcl('# femur', s, (0.6, 0.82, 1.0)), 0.3), near('gsv' + S, gs[-1] * 0.8 + gs[-2] * 0.2)]
    add('aasv' + S, LR(s) + ' anterior accessory saphenous vein', 'v', aasv, [0.09, 0.12], 'gsv' + S, s)

# ================= neck, shoulder and upper limb =================
for s in 'RL':
    S = '_' + s; sb = 'sub' + S
    def P_(*q): return M(s, *q)
    tct0 = near(sb, mir([-3.6, 136.3, 10.4], s)); tct1 = mir([-3.7, 137.4, 10.6], s)
    add('tct' + S, LR(s) + ' thyrocervical trunk', 'a', [tct0, tct1], 0.12, sb, s)
    add('itha' + S, LR(s) + ' inferior thyroid artery', 'a', [tct1] + P_([-3.5, 139.2, 10.0], [-2.6, 139.6, 10.4], [-2.0, 139.0, 11.4], [-1.6, 138.4, 12.0]), [0.08, 0.06], 'tct' + S, s, term=1)
    add('ssca' + S, LR(s) + ' suprascapular artery', 'a', [tct1] + P_([-6.6, 137.0, 10.0], [-9.6, 136.6, 8.4], [-11.2, 135.6, 6.2], [-12.4, 134.6, 4.4], [-13.4, 131.0, 3.6]), [0.08, 0.06], 'tct' + S, s, term=1)
    add('tcva' + S, LR(s) + ' transverse cervical artery', 'a', [tct1] + P_([-6.0, 138.2, 8.8], [-8.4, 138.0, 6.4], [-8.6, 136.0, 3.4], [-7.4, 132.0, 1.4]), [0.08, 0.05], 'tct' + S, s, term=1)
    ccx = near(sb, mir([-4.6, 136.0, 10.0], s))
    add('cct' + S, LR(s) + ' costocervical trunk', 'a', [ccx] + P_([-4.6, 136.8, 8.2], [-4.0, 137.4, 6.0], [-3.2, 138.8, 4.0], [-2.6, 141.6, 3.4]), [0.08, 0.05], sb, s, term=1)
    # external carotid branches
    ec = 'eca' + S
    add('stha' + S, LR(s) + ' superior thyroid artery', 'a', [at(ec, 0.08)] + P_([-2.8, 143.6, 12.4], [-2.4, 142.4, 12.8], [-2.0, 140.4, 12.4], [-1.8, 138.8, 12.2]), [0.08, 0.05], ec, s, term=1)
    add('ling' + S, LR(s) + ' lingual artery', 'a', [at(ec, 0.2)] + P_([-3.0, 145.6, 13.0], [-2.4, 146.0, 14.4], [-1.6, 146.6, 15.8], [-1.0, 147.0, 17.0]), [0.08, 0.05], ec, s, term=1)
    add('occa' + S, LR(s) + ' occipital artery', 'a', [at(ec, 0.35)] + P_([-4.4, 146.8, 10.6], [-5.0, 148.2, 8.6], [-4.6, 149.6, 6.0]) + [onskin(mir(q, s), 0.25) for q in [[-4.0, 151.4, 3.0], [-3.0, 154.0, 1.0], [-2.0, 157.0, 0.6]]], [0.08, 0.05], ec, s, term=1)
    add('pauri' + S, LR(s) + ' posterior auricular artery', 'a', [at(ec, 0.75)] + P_([-5.6, 149.0, 9.8], [-6.4, 150.2, 9.0]) + [onskin(mir([-6.8, 152.4, 8.6], s), 0.2)], 0.05, ec, s, term=1)
    add('apha' + S, LR(s) + ' ascending pharyngeal artery', 'a', [at(ec, 0.05)] + P_([-2.4, 145.0, 10.0], [-2.0, 147.4, 9.6], [-1.8, 149.4, 9.8]), 0.04, ec, s, term=1)
    mx0 = V[ec]['pts'][-1]
    maxa = [mx0] + P_([-4.8, 149.9, 12.0], [-4.0, 150.4, 13.4], [-3.2, 150.9, 14.8], [-2.6, 151.2, 16.0])
    add('maxa' + S, LR(s) + ' maxillary artery', 'a', maxa, [0.1, 0.06], ec, s, term=1)
    mm = [at('maxa' + S, 0.2), mir([-3.8, 151.3, 11.6], s), mir([-3.4, 152.0, 11.4], s)] + [oncortex(mir(q, s), 0.45) for q in [[-5.6, 153.4, 12.0], [-6.4, 155.4, 11.6], [-6.6, 158.0, 10.6], [-6.0, 160.6, 9.0]]]
    add('mma' + S, LR(s) + ' middle meningeal artery', 'a', mm, [0.07, 0.05], 'maxa' + S, s, term=1)
    add('mmap' + S, LR(s) + ' middle meningeal artery (posterior branch)', 'a', [mm[3]] + [oncortex(mir(q, s), 0.45) for q in [[-6.6, 155.0, 8.4], [-6.4, 156.4, 5.4], [-5.4, 157.6, 2.8]]], 0.045, 'mma' + S, s, term=1)
    # internal carotid branches
    ic = V['ica' + S]['pts']
    add('ophth' + S, LR(s) + ' ophthalmic artery', 'a', [ic[-2]] + P_([-1.9, 152.0, 13.6], [-2.2, 152.6, 15.2], [-2.6, 152.8, 16.6], [-1.8, 153.6, 17.6]), [0.06, 0.04], 'ica' + S, s, term=1)
    add('achor' + S, LR(s) + ' anterior choroidal artery', 'a', [ic[-1]] + P_([-2.2, 152.8, 11.6], [-2.8, 153.4, 10.4], [-3.0, 154.4, 9.6]), 0.035, 'ica' + S, s, term=1, cereb=1)
    m1 = V['mca' + S]['pts']
    for j in range(3):
        st = at('mca' + S, 0.25 + j * 0.25)
        add('lstr%d%s' % (j, S), '%s lenticulostriate artery %d' % (LR(s), j + 1), 'a', [st, st + mir([0.1, 0.9, -0.2], s), st + mir([0.3, 2.0, -0.4 - 0.2 * j], s)], 0.03, 'mca' + S, s, term=1, cereb=1)
    # ---- axillary and arm branches ----
    axk = 'ax' + S; hu = '# humerus'
    add('supth' + S, LR(s) + ' superior thoracic artery', 'a', [at(axk, 0.12)] + P_([-8.6, 133.0, 12.0], [-8.0, 131.6, 13.6]), 0.05, axk, s, term=1)
    ta0 = at(axk, 0.3); ta1 = ta0 + mir([-0.4, 0.6, 2.6], s)
    add('thac' + S, LR(s) + ' thoracoacromial artery', 'a', [ta0, ta1, ta1 + mir([-3.2, 1.0, -1.6], s), mir([-14.6, 135.6, 8.6], s)], [0.08, 0.05], axk, s, term=1)
    add('thacp' + S, LR(s) + ' pectoral branch of the thoracoacromial artery', 'a', [ta1] + P_([-8.4, 130.4, 15.4], [-7.4, 126.0, 17.0]), 0.05, 'thac' + S, s, term=1)
    add('latth' + S, LR(s) + ' lateral thoracic artery', 'a', [at(axk, 0.55)] + P_([-12.0, 130.0, 10.2], [-12.6, 126.0, 11.2], [-12.4, 121.0, 12.6]), [0.07, 0.05], axk, s, term=1)
    ssc0 = at(axk, 0.85)
    add('subsc' + S, LR(s) + ' subscapular artery', 'a', [ssc0, ssc0 + mir([-0.2, -1.6, -1.4], s)], 0.1, axk, s)
    sc1 = ssc0 + mir([-0.2, -1.6, -1.4], s)
    add('thdor' + S, LR(s) + ' thoracodorsal artery', 'a', [sc1] + P_([-14.0, 126.0, 6.0], [-14.2, 122.0, 5.0], [-13.6, 117.0, 5.0]), [0.07, 0.05], 'subsc' + S, s, term=1)
    add('cxsc' + S, LR(s) + ' circumflex scapular artery', 'a', [sc1] + P_([-14.8, 127.4, 4.2], [-14.6, 127.0, 1.6], [-13.0, 126.4, 0.6]), 0.06, 'subsc' + S, s, term=1)
    neck = bcl(hu, s, (0.5, 0.86, 0.5)); r_ = 1.5
    add('ach' + S, LR(s) + ' anterior circumflex humeral artery', 'a', [at(axk, 0.97), neck + mir([0.9, 0, r_], s), neck + mir([-0.6, 0.1, r_], s), neck + mir([-r_, 0.2, 0.2], s)], 0.04, axk, s, term=1)
    add('pch' + S, LR(s) + ' posterior circumflex humeral artery', 'a', [at(axk, 0.95), neck + mir([1.2, -0.2, -0.6], s), neck + mir([0.4, -0.2, -r_], s), neck + mir([-1.0, 0, -r_], s), neck + mir([-r_ - 0.2, 0.2, 0], s)], 0.06, axk, s, term=1)
    bk = 'brach' + S
    pb = [at(bk, 0.1), bcl(hu, s, (0.7, 0.68, 0.0)), bcl(hu, s, (0.25, 0.5, -0.1)), bcl(hu, s, (-0.1, 0.3, 0.3)), bcl(hu, s, (-0.05, 0.06, 0.5))]
    add('pbra' + S, LR(s) + ' profunda brachii (deep brachial) artery', 'a', pb, [0.1, 0.05], bk, s, term=1)
    add('suca' + S, LR(s) + ' superior ulnar collateral artery', 'a', [at(bk, 0.45), bcl(hu, s, (1.05, 0.3, 0.2)), bcl(hu, s, (1.1, 0.08, 0.1)), bcl(hu, s, (1.15, 0.02, 0.15))], 0.05, bk, s, term=1)
    add('iuca' + S, LR(s) + ' inferior ulnar collateral artery', 'a', [at(bk, 0.82), bcl(hu, s, (1.05, 0.1, 0.6)), bcl(hu, s, (1.15, 0.03, 0.6))], 0.04, bk, s, term=1)
    add('radrec' + S, LR(s) + ' radial recurrent artery', 'a', [at('rad' + S, 0.05), bcl('# radius', s, (0.0, 0.95, 0.8)), bcl(hu, s, (-0.05, 0.08, 0.7))], 0.045, 'rad' + S, s, term=1)
    add('ulnrec' + S, LR(s) + ' ulnar recurrent artery', 'a', [at('uln' + S, 0.05), bcl('# ulna', s, (0.9, 0.93, 0.6)), bcl(hu, s, (1.1, 0.06, 0.3))], 0.045, 'uln' + S, s, term=1)
    ci0 = at('uln' + S, 0.08); ci1 = (bcl('# radius', s, (0.9, 0.86, 0.6)) + bcl('# ulna', s, (0.1, 0.86, 0.6))) / 2
    add('cint' + S, LR(s) + ' common interosseous artery', 'a', [ci0, ci1], 0.08, 'uln' + S, s)
    def memb(fy, fz): return (bcl('# radius', s, (0.95, fy, fz)) + bcl('# ulna', s, (0.05, fy, fz))) / 2
    add('aint' + S, LR(s) + ' anterior interosseous artery', 'a', [ci1, memb(0.7, 0.62), memb(0.45, 0.62), memb(0.2, 0.62), memb(0.08, 0.6)], [0.06, 0.04], 'cint' + S, s, term=1)
    add('pint' + S, LR(s) + ' posterior interosseous artery', 'a', [ci1, memb(0.8, 0.3), memb(0.6, 0.15), memb(0.35, 0.15), memb(0.1, 0.2)], [0.06, 0.04], 'cint' + S, s, term=1)
    # ---- arm veins ----
    rv = [p + mir([0.3, 0, -0.3], s) for p in V['rad' + S]['pts'][::-1]]; uv = [p + mir([-0.3, 0, -0.3], s) for p in V['uln' + S]['pts'][::-1]]
    bv0 = V['brv' + S]['pts'][0]
    add('radv' + S, LR(s) + ' radial veins (deep, paired)', 'v', rv[:-1] + [bv0], [0.08, 0.11], 'brv' + S, s)
    add('ulnv' + S, LR(s) + ' ulnar veins (deep, paired)', 'v', uv[:-1] + [bv0], [0.08, 0.11], 'brv' + S, s)
    ce = V['ceph' + S]['pts']; ba = V['bas' + S]['pts']
    dorsum = [onskin(bcl(n_, s, (0.5, 0.5, -0.3)), 0.2) for n_ in ['# second metacarpal bone', '# third metacarpal bone', '# fourth metacarpal bone']]
    add('dvnh' + S, LR(s) + ' dorsal venous network of the hand', 'v', [ba[0] * 0.3 + dorsum[2] * 0.7] + dorsum[::-1] + [ce[0]], 0.08, 'ceph' + S, s)
    add('dvnh2' + S, LR(s) + ' dorsal venous network (ulnar side, into the basilic)', 'v', [dorsum[1], dorsum[2], ba[0]], 0.07, 'bas' + S, s)
    wr = (V['rad' + S]['pts'][-1] + V['uln' + S]['pts'][-1]) / 2
    mav = [onskin(wr + mir([0, 0, 1.0], s), 0.2), onskin(V['rad' + S]['pts'][2] * 0.5 + V['uln' + S]['pts'][2] * 0.5 + mir([0, 0, 1.2], s), 0.2), onskin(V['mcv' + S]['pts'][1] + mir([0, -2.0, 0.4], s), 0.2), V['mcv' + S]['pts'][1]]
    add('mav' + S, LR(s) + ' median antebrachial vein', 'v', mav, [0.07, 0.1], 'mcv' + S, s)
    # ---- face, neck and skull veins ----
    ijn = 'iju' + S; iju = V[ijn]['pts']
    fv = [onskin(mir(q, s), 0.25) for q in [[-1.8, 153.0, 17.4], [-2.6, 151.0, 17.8], [-3.4, 148.6, 17.4], [-4.2, 146.2, 15.8]]] + [mir([-4.0, 145.0, 12.0], s), near(ijn, mir([-4.0, 144.6, 10.2], s))]
    add('facv' + S, LR(s) + ' facial vein', 'v', fv, [0.1, 0.16], ijn, s)
    sov = [mir([-1.9, 153.2, 16.6], s), mir([-2.0, 152.8, 14.8], s), mir([-1.6, 152.4, 13.2], s)]
    cav = [mir([-1.4, 152.2, 13.2], s), mir([-1.5, 152.2, 12.2], s), mir([-1.5, 152.0, 11.2], s)]
    add('sov' + S, LR(s) + ' superior ophthalmic vein', 'v', [fv[0]] + sov, 0.06, 'cav' + S, s, defer=1)
    add('cav' + S, LR(s) + ' cavernous sinus', 'v', cav, 0.16, 'ips' + S, s, defer=1)
    sg = V['sig' + S]['pts']
    add('ips' + S, LR(s) + ' inferior petrosal sinus', 'v', [cav[-1]] + M(s, [-2.4, 151.0, 9.6], [-3.2, 149.8, 8.0]) + [sg[-1]], 0.07, 'sig' + S, s)
    add('sps' + S, LR(s) + ' superior petrosal sinus', 'v', [cav[-1]] + M(s, [-3.0, 152.4, 9.4], [-4.6, 152.6, 6.6]) + [sg[3]], 0.06, 'sig' + S, s)
    add('rmv' + S, LR(s) + ' retromandibular vein', 'v', M(s, [-5.6, 150.6, 10.8], [-5.6, 148.8, 11.0], [-5.0, 146.8, 11.6]) + [fv[-2]], [0.1, 0.13], 'facv' + S, s)
    ajv = [onskin(mir(q, s), 0.3) for q in [[-1.0, 143.0, 14.0], [-1.2, 140.0, 13.6], [-1.4, 137.0, 13.0]]] + [V['ej' + S]['pts'][-2]]
    add('ajv' + S, LR(s) + ' anterior jugular vein', 'v', ajv, [0.07, 0.1], 'ej' + S, s)
    add('sthv' + S, LR(s) + ' superior and middle thyroid veins', 'v', M(s, [-1.8, 140.0, 12.0], [-2.6, 141.4, 11.8]) + [near(ijn, mir([-3.4, 141.6, 11.0], s))], 0.07, ijn, s)
    vv = [p + mir([-0.3, 0, 0.3], s) for p in V['vert' + S]['pts'][::-1][2:-1]] + [near('bcv' + S, V['bcv' + S]['pts'][0] * 0.5 + V['bcv' + S]['pts'][1] * 0.5)]
    add('vertv' + S, LR(s) + ' vertebral vein', 'v', vv, [0.08, 0.12], 'bcv' + S, s)
    ita_ = V['ita' + S]['pts']
    add('itv' + S, LR(s) + ' internal thoracic veins', 'v', [p + mir([0.4, 0, 0], s) for p in ita_[::-1][:-1]] + [near('bcv' + S, ita_[0] + mir([0.2, 0.4, 0.8], s))], [0.08, 0.11], 'bcv' + S, s)
    # bridging veins (cortex to the superior sagittal sinus): torn in subdural haematoma
    for j, q in enumerate([[-4.6, 160.2, 13.0], [-5.0, 161.0, 8.4], [-4.4, 159.6, 4.2]]):
        c0 = oncortex(mir(q, s), 0.08); m_ = oncortex(mir([q[0] * 0.45, q[1] + 1.4, q[2]], s), 0.22); e_ = near('sss', [0, q[1] + 2.0, q[2]])
        add('bridg%d%s' % (j, S), '%s bridging vein %d (cortex to sagittal sinus)' % (LR(s), j + 1), 'v', [c0, m_, e_], [0.06, 0.08], 'sss', s)
    add('labbe' + S, LR(s) + ' vein of Labbé (inferior anastomotic vein)', 'v', [oncortex(mir([-6.6, 155.2, 7.2], s), 0.1), oncortex(mir([-6.0, 154.0, 4.6], s), 0.2), sg[2]], 0.07, 'sig' + S, s)
    add('trol' + S, LR(s) + ' vein of Trolard (superior anastomotic vein)', 'v', [oncortex(mir([-6.6, 156.8, 9.2], s), 0.1), oncortex(mir([-4.6, 160.6, 9.8], s), 0.2), near('sss', [0, 163.0, 9.6])], 0.06, 'sss', s)
    add('icerv' + S, LR(s) + ' internal cerebral vein', 'v', M(s, [-0.5, 155.0, 11.6], [-0.4, 155.3, 9.6], [-0.2, 155.4, 8.0]), 0.06, 'galen', s, defer=1)
# deep cerebral drainage (midline)
add('galen', 'Great cerebral vein (of Galen)', 'v', [np.array([0, 155.4, 8.0]), np.array([0, 155.7, 7.0]), np.array([0, 155.9, 6.4])], 0.1, 'strs', 'M', defer=1)
add('iss', 'Inferior sagittal sinus', 'v', [np.array([0, 158.4, 14.2]), np.array([0, 159.0, 11.6]), np.array([0, 158.6, 8.8]), np.array([0, 156.6, 6.8]), np.array([0, 155.9, 6.4])], 0.07, 'strs', 'M', defer=1)
add('strs', 'Straight sinus', 'v', [np.array([0, 155.9, 6.4]), np.array([0, 155.6, 4.2]), np.array([0, 155.1, 2.4]), np.array([0, 154.6, 0.9])], 0.14, 'sig_R', 'M')
