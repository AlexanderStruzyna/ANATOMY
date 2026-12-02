import sys, numpy as np, body, spine, skin, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
P = body.load(); sp = spine.build(P); D, C, DS = skin.label(P, sp)
np.save('/tmp/claude-0/-home-user/7ed1772d-6271-5b77-95a8-bf507f07482a/scratchpad/skinlab.npy', np.stack([D, C]))
v = body.find(P, 'skin', 'M').v
cm = plt.get_cmap('tab20')
for which, lab, names in [('derm', D, skin.DERM), ('cut', C, skin.CUT)]:
    fig, axs = plt.subplots(1, 3, figsize=(24, 14))
    for ax, (vw, sel, xy) in zip(axs, [('front', v[:, 2] > 3, (0, 1)), ('back', v[:, 2] < 6, (0, 1)), ('side', v[:, 0] < -0, (2, 1))]):
        o = np.argsort(v[sel, 2] if vw == 'front' else -v[sel, 2] if vw == 'back' else v[sel, 0] * -1)
        pts = v[sel][o]; l = lab[sel][o]
        x = pts[:, xy[0]] * (-1 if vw == 'back' else 1)
        ax.scatter(x, pts[:, xy[1]], c=[cm((i * 7) % 20) for i in l], s=1.2)
        # label centroids
        for i in np.unique(l):
            q = pts[l == i]; xx = x[l == i]
            ax.text(np.median(xx), np.median(q[:, xy[1]]), names[i][:14], fontsize=7)
        ax.set_aspect('equal'); ax.set_title(vw)
    plt.tight_layout(); plt.savefig('/tmp/claude-0/-home-user/7ed1772d-6271-5b77-95a8-bf507f07482a/scratchpad/%s.png' % which, dpi=60)
