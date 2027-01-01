# Makes heart/img/h4/aneur.webp from n.webp: the same heart with a thin, bulging scar at the tip of the left ventricle.
# Same 3 x 3 cells as n.webp (rest, atrial squeeze 50 and 100 %, ventricular squeeze 20 to 100 %); the ninth cell is the wall halfway (weeks after the attack).
# In systole the tip moves OUT while the rest squeezes in. Prints the inner and outer edge of the bulge for walkheart13.js. Run from the repo: python3 tools/heart4/aneur.py
import numpy as np, sys
from PIL import Image
a = np.asarray(Image.open('heart/img/h4/n.webp').convert('RGBA')).astype(np.float32); C = a.shape[0] // 3; k = C / 900
CX, CY = 545, 655; TH = np.radians(np.arange(-180, 180, 1.0))
ss = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
def win(d): return ss(-14, 34, d) * (1 - ss(92, 138, d))
def samp(im, x, y):
    x = np.clip(x, 0, C - 1.001); y = np.clip(y, 0, C - 1.001); x0 = x.astype(int); y0 = y.astype(int); fx = (x - x0)[..., None]; fy = (y - y0)[..., None]
    p = im.copy(); p[..., :3] *= p[..., 3:] / 255
    return (p[y0, x0] * (1 - fx) + p[y0, x0 + 1] * fx) * (1 - fy) + (p[y0 + 1, x0] * (1 - fx) + p[y0 + 1, x0 + 1] * fx) * fy
def edges(im):
    Ri, Ro = [], []
    for t in TH:
        r = np.arange(20, 420, 1.0); q = samp(im, (CX + r * np.cos(t)) * k, (CY + r * np.sin(t)) * k); al = q[:, 3] > 128; out = r[np.argmax(~al)] if (~al).any() else 420
        wall = (q[:, 0] > 172) & (q[:, 0] - q[:, 2] > 105); run = np.convolve(wall, np.ones(14), 'valid') >= 13; inn = r[np.argmax(run)] if run.any() else out - 60
        Ri.append(min(inn, out - 12)); Ro.append(out)
    def sm(v, n):
        v = np.array(v); m = np.array([np.median(np.take(v, range(i - 6, i + 7), mode='wrap')) for i in range(len(v))]); g = np.exp(-np.linspace(-2, 2, n) ** 2); g /= g.sum(); return np.convolve(np.r_[m[-n:], m, m[:n]], g, 'same')[n:-n]
    return sm(Ri, 15), sm(Ro, 9)
rng = np.random.default_rng(4); noise = np.asarray(Image.fromarray((rng.random((90, 90)) * 255).astype(np.uint8)).resize((C, C), Image.BICUBIC)).astype(np.float32) / 255
yy, xx = np.mgrid[0:C, 0:C].astype(np.float32); dx = xx / k - CX; dy = yy / k - CY; rho = np.hypot(dx, dy) + 1e-3; th = np.arctan2(dy, dx); deg = np.degrees(th)
out = np.zeros((C * 3, C * 3, 4), np.uint8); E = {}
for i in range(9):
    src = a[(i // 3) * C:(i // 3 + 1) * C, (i % 3) * C:(i % 3 + 1) * C] if i < 8 else a[:C, :C]; V = [0, 0, 0, .2, .4, .6, .8, 1, 0][i]; B, tw, sc = (16, 46, .45) if i == 8 else (32 + 42 * V, 17 - 3 * V, .86)
    Ri, Ro = edges(src); D = np.degrees(TH); w1 = win(D); Ro2 = Ro + w1 * B * (1 - .6 * ss(42, 84, D)); Ri2 = Ro2 - ((Ro - Ri) * (1 - w1) + tw * w1)
    f = lambda v: np.interp(deg, np.r_[D, 180], np.r_[v, v[0]]); ri, ro, ri2, ro2, w = f(Ri), f(Ro), f(Ri2), f(Ro2), win(deg)
    # the chamber is stretched mostly near the tip, so the papillary muscles keep their place
    u = np.clip(rho / ri2, 0, 1); inner = ri * (u * (ri2 / ri) * (1 - ss(.15, 1, u)) + u * ss(.15, 1, u)); s = np.where(rho < ri2, np.minimum(inner, ri), np.where(rho < ro2, ri + (rho - ri2) / np.maximum(ro2 - ri2, 1) * (ro - ri), rho - (ro2 - ro)))
    s = np.where(w > .001, s, rho); q = samp(src, (CX + s * np.cos(th)) * k, (CY + s * np.sin(th)) * k); al = q[..., 3:] / 255; rgb = np.where(al > .003, q[..., :3] / np.maximum(al, .003), 0)
    dark = (ss(.35, .9, rho / ri2) * (rho < ri2) * w)[..., None]; rgb = rgb * (1 - .8 * dark) + np.array([104, 22, 24]) * (.9 + .25 * noise[..., None]) * .8 * dark
    wall = ((rho >= ri2 - 1.5) & (rho < ro2 + 1)) * w; fib = .86 + .2 * np.sin(rho * 1.1 + noise * 9) * .5 + .12 * noise; scar = np.stack([236 * fib, 205 * fib, 184 * fib], -1); m = (np.clip(wall, 0, 1) * sc)[..., None]; rgb = rgb * (1 - m) + np.clip(scar, 0, 255) * m
    lin = (ss(.78, 1, rho / ri2) * (rho < ri2) * w * sc * .5)[..., None]; rgb = rgb * (1 - lin) + np.array([196, 142, 126]) * lin
    o = np.concatenate([np.clip(rgb, 0, 255), np.clip(al * 255, 0, 255)], -1).astype(np.uint8); out[(i // 3) * C:(i // 3 + 1) * C, (i % 3) * C:(i % 3 + 1) * C] = o
    if i in (0, 7, 8): E[i] = [[round(float(np.interp(d, D, v)), 1) for d in range(-20, 146, 5)] for v in (Ri2, Ro2, Ri, Ro)]
Image.fromarray(out).save('heart/img/h4/aneur.webp', quality=82, method=6)
print('const AN = {i0: %s, o0: %s, i1: %s, o1: %s, ni: %s, no: %s};' % tuple(str([round(x) for x in E[i][j]]).replace(' ', '') for i, j in ((0, 0), (0, 1), (7, 0), (7, 1), (0, 2), (0, 3))))
