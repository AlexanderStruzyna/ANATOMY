// Which artery feeds which place of the brain, for the vessel simulator: every point of the brain gets the number of the nearest artery (its fine side branches count too).
//   node tools/inside/brainfeed.mjs        after brain.py; then sort, pack and make the backup copy again (tools/README.md, "Brain")
// The byte of a point is a place in the list `brain` of vessels.json (keys of vessels), so that new vessels do not shift it.
import fs from 'fs'; import {read, write, places, at} from '../fine/model.mjs';
const F = at('vascular/vessels.json'), J = JSON.parse(fs.readFileSync(F)), K = Object.fromEntries(J.v.map(v => [v.k, v]));
const CORTEX = /^(mcb\d+|acb\d|cma|aca|pcb\d|pca|mcas|mcai|mca|achor)_[RL]$/, HIND = /^(sca|scb|aica|pica)_[RL]$/, STEM = /^(basilar|(pont\d|pca|sca|aica|pica|vert)_[RL])$/, DEEP = /^(ica|pcom|achor|aca|thal\d|pca|ophth)_[RL]$/;
const line = P => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 0.15)); for (let k = 0; k < n; k++) o.push([0, 1, 2].map(j => a[j] + (b[j] - a[j]) * k / n)); } o.push(P[P.length - 1]); return o; };
// far: a trunk that only passes by counts as farther away than a branch that ends there
const way = {}; for (const v of J.v) if (CORTEX.test(v.k) || HIND.test(v.k) || STEM.test(v.k) || DEEP.test(v.k)) way[v.k] = {p: [...line(v.pts), ...(v.tw || []).flatMap(t => line(t[2]))].filter(p => p[1] > 149), far: /^(aca|pca|mca|mcas|mcai)_/.test(v.k) ? 1.35 : 1};
const list = Object.keys(way), R = read('vascular', 'vasc.bin'), seen = {}; let n = 0;
for (const p of R.parts) if (p.m.c === 'brain') {
  const P = places(p), use = list.filter(k => (p.m.n === 'Cerebellum' ? HIND : /^(Pons|Medulla|Midbrain|Cerebral ped)/.test(p.m.n) ? STEM : /thalamus|Optic|optic|Pituitary/.test(p.m.n) ? DEEP : CORTEX).test(k)); let mx = 0; for (let i = 0; i < P.length; i += 3) mx += P[i] / (P.length / 3); const side = Math.abs(mx) < 0.4 ? 0 : mx < 0 ? 'R' : 'L';
  for (let i = 0; i < p.m.v; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], s = side || (x < -0.07 ? 'R' : 'L'); let best = 1e9, k = 0;
    for (const a of use) { if (a !== 'basilar' && !a.endsWith(s)) continue; const f = way[a].far ** 2; for (const q of way[a].p) { const d = ((q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2) * f; if (d < best) { best = d; k = a; } } }
    p.a[i] = list.indexOf(k); seen[k] = (seen[k] || 0) + 1; n++;
  }
}
write('vascular', 'vasc.bin', R); J.brain = list; fs.writeFileSync(F, JSON.stringify(J)); console.log(n, 'points,', list.length, 'arteries', seen);
