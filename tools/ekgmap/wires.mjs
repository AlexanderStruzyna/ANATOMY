// Writes heart/ekgwires.json: the wiring of the heart as lines that lie on the inner surface of the model, for the EKG section
// (drawn by heart/ekgwire.js). The two bundle branches and their fibers are grown over the lining of the ventricles like a real
// tree: every new branch leaves the nearest older one and runs to the place that is farthest from all of them.
// Run after tools/ekgmap/make.mjs:   node tools/ekgmap/wires.mjs
import fs from 'fs';
import {H, lmk, parts, isOuter} from './model.mjs';
import {N, N3, unpack, places, spread, posOf, voxOf, lining, chamber} from '../../heart/ekgwave.js';
const f = fs.readFileSync(new URL('ekgmap.bin', H)), G = unpack(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)), P = places(lmk), {b, list} = G;
const wall = parts.find(p => p.cat === 'wall'), {pos, ix, n} = wall, add = (a, c, k = 1) => a.map((x, i) => x + c[i] * k), dist = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]), lerp = (a, c, t) => a.map((x, i) => x + (c[i] - x) * t);
// the direction out of the muscle at each point of the surface
const nor = new Float32Array(3 * n); for (let t = 0; t < ix.length; t += 3) { const [A, B, C] = [0, 1, 2].map(k => 3 * ix[t + k]), u = [0, 1, 2].map(k => pos[B + k] - pos[A + k]), v = [0, 1, 2].map(k => pos[C + k] - pos[A + k]), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [A, B, C]) for (let k = 0; k < 3; k++) nor[q + k] += c[k]; }
for (let i = 0; i < n; i++) { const l = Math.hypot(nor[3 * i], nor[3 * i + 1], nor[3 * i + 2]) || 1; for (let k = 0; k < 3; k++) nor[3 * i + k] /= l; }
const here = {}; for (let i = 0; i < n; i++) if (!isOuter(i)) (here[voxOf([pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]])] ||= []).push(i);
const papV = new Set(); for (const p of parts) if (p.cat === 'pap') for (let i = 0; i < p.n; i++) papV.add(voxOf([p.pos[3 * i], p.pos[3 * i + 1], p.pos[3 * i + 2]]));
const chan = (...c) => v => b[v] > 0 && lining(b[v]) && c.includes(chamber(b[v])) && !!here[v];
const LV = chan(3), RV = chan(1), RA = chan(0), ATR = chan(0, 2);
const near = (p, ok) => { let best = -1, bd = 1e9; for (const v of list) if (ok(v)) { const d = dist(posOf(v), p); if (d < bd) { bd = d; best = v; } } return best; };
// a point on the inner surface next to p, lifted a little into the chamber
const onto = (p, lift, ch) => { let best = -1, bd = 1e9; const c = voxOf(p); for (let z = -2; z <= 2; z++) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) for (const i of here[c + x + y * N + z * N * N] || []) { if (ch && !ch.includes(wall.a[4 * i])) continue; const d = (pos[3 * i] - p[0]) ** 2 + (pos[3 * i + 1] - p[1]) ** 2 + (pos[3 * i + 2] - p[2]) ** 2; if (d < bd) { bd = d; best = i; } } return best < 0 ? p : [0, 1, 2].map(k => pos[3 * best + k] + lift * nor[3 * best + k]); };
function smooth(l, ch, lift) {   // from a chain of cubes to an even line on the surface
  let p = l.map(q => onto(q, lift, ch)); for (let r = 0; r < 4; r++) { p = p.map((q, i) => i && i < p.length - 1 ? q.map((x, k) => (p[i - 1][k] + 2 * x + p[i + 1][k]) / 4) : q); if (r === 1 || r === 3) p = p.map((q, i) => i && i < p.length - 1 ? lerp(q, onto(q, lift, ch), 0.7) : q); }
  const out = [p[0]]; for (let i = 1; i < p.length - 1; i++) if (dist(p[i], out[out.length - 1]) > 0.34 && dist(p[i], p[p.length - 1]) > 0.2) out.push(p[i]); out.push(p[p.length - 1]); return out;
}
const back = (prev, v) => { const l = [v]; while (prev[v] >= 0) l.push(v = prev[v]); return l.reverse(); };
const lines = [];   // {k: kind, d: way from the bundle of His to its start (cm), p: points, n: how many fibers it carries}
function tree(kind, ok, ch, root, firsts, count, minGap) {
  const D = new Map([[root, 0]]), prev = new Int32Array(N3), L = [], grow = v => { const T = spread([...D].map(([u, d]) => [u, d * 0.55]), () => 1, ok, prev), way = back(prev, v); if (way.length < 2) return; let d = D.get(way[0]); const l = {k:kind, d, v:way, from:way[0]}; for (let i = 1; i < way.length; i++) { d += dist(posOf(way[i]), posOf(way[i - 1])); D.set(way[i], d); } l.end = d; L.push(l); return T; };
  for (const p of firsts) grow(near(p, ok));
  for (let c = 0; c < count; c++) { const T = spread([...D.keys()].map(u => [u, 0]), () => 1, ok); let best = -1, m = 0; for (const v of list) if (ok(v) && !papV.has(v) && T[v] < 1e8 && T[v] > m) { m = T[v]; best = v; } if (best < 0 || m < minGap) break; grow(best); }
  // a branch is as thick as the number of branches it feeds
  const own = new Map(); L.forEach((l, i) => l.v.forEach((v, j) => { if (j || !i) own.set(v, i); })); const kids = L.map(() => 0); L.forEach((l, i) => { let q = own.get(l.from), g = 0; while (q != null && q !== i && g++ < 40) { kids[q]++; i = q; q = own.get(L[q].from); } });
  L.forEach((l, i) => lines.push({k:kind, d:+l.d.toFixed(2), n:kids[i] + 1, p:[...(i ? [] : [P.sept(0.03, 0.1)]), ...smooth(l.v.map(posOf), ch, 0.02)]}));
}
const papAt = re => { const p = parts.find(q => q.cat === 'pap' && re.test(q.name)), c = [0, 0, 0]; let m = []; for (let i = 0; i < p.n; i++) m.push([p.pos[3 * i], p.pos[3 * i + 1], p.pos[3 * i + 2]]); m.sort((x, y) => dist(x, lmk.apex) - dist(y, lmk.apex)); m = m.slice(0, m.length / 5 | 0); for (const q of m) for (let k = 0; k < 3; k++) c[k] += q[k] / m.length; return c; };   // the foot of a papillary muscle
const rootL = near(P.sept(0.03, 0.75), LV), rootR = near(P.sept(0.05, -0.55), RV);
tree('lbb', LV, [3], rootL, [papAt(/Anterior.*LV/), papAt(/Posterior.*LV/), P.sept(0.9, 0.7)], 21, 1.0);
tree('rbb', RV, [1], rootR, [papAt(/Anterior.*RV/), P.sept(0.93, -0.6)], 17, 1.1);
// the atria: three ways from the sinus node to the AV node, and one over the roof to the left atrium
const prev = new Int32Array(N3), go = (a, c, ok, ch, speed = () => 1, kind = 'atr') => { spread([[near(a, ok), 0]], speed, ok, prev); lines.push({k:kind, d:0, n:1, p:smooth(back(prev, near(c, ok)).map(posOf), ch, 0.02)}); };
const bias = (c, r) => v => dist(posOf(v), c) < r ? 3 : 1, avTop = add(P.avn, [-0.1, 0.75, -0.1]);
go(P.sa, avTop, RA, [0], bias(add(P.cRA, [0.9, 2.0, 1.4]), 1.6)); go(P.sa, avTop, RA, [0], bias(add(P.cRA, [0.4, 1.9, -1.6]), 1.5)); go(P.sa, add(P.avn, [-0.95, -0.55, 0.1]), RA, [0], bias(add(P.cRA, [-1.0, 0.4, -0.6]), 1.6)); go(P.sa, P.la, ATR, [0, 2], () => 1, 'bach');
// The AV node and its two entrances. They lie in the wall of the right atrium inside the triangle of Koch: below it the opening of
// the coronary sinus, in front of it the ring of the tricuspid valve, at its tip the place where the bundle of His passes through.
// Given as (to the right, up, deep) in the view from the right side, with the drawn AV node of the simulator as the center.
const ex = [0.819, 0, 0.574], sn = lmk.sn, see = (x, y, z = 0.3) => onto(add(add(add(P.avn, ex, x), [0, 1, 0], y), sn, z), 0.03, [0]);
const J = [-0.86, 0.5], E = [-0.66, 1.02];   // where the entrances meet the node, and where the node becomes the bundle of His
const strand = (kind, pts, w = 1) => lines.push({k:kind, d:0, n:w, p:pts});
const way = (a, m, c) => { const o = []; for (let i = 0; i <= 7; i++) { const t = i / 7, u = 1 - t; o.push(see(u * u * a[0] + 2 * u * t * m[0] + t * t * c[0], u * u * a[1] + 2 * u * t * m[1] + t * t * c[1])); } return o.map((p, i) => i && i < o.length - 1 ? p.map((x, k) => (o[i - 1][k] + 2 * x + o[i + 1][k]) / 4) : p); };
for (const [a, m] of [[[-0.62, -1.0], [-0.62, -0.1]], [[-0.8, -0.86], [-0.68, -0.05]], [[-0.98, -0.95], [-0.72, 0]], [[-0.5, -0.78], [-0.58, -0.1]]]) strand('slow', way(a, m, J));
for (const [a, m] of [[[-1.55, 1.75], [-1.25, 0.95]], [[-1.8, 1.45], [-1.35, 0.8]], [[-1.25, 1.95], [-1.05, 1.0]], [[-1.95, 1.1], [-1.4, 0.65]]]) strand('fast', way(a, m, J));
strand('node', way(J, [-0.8, 0.8], E));
const hisTop = see(...E), crest = P.sept(0.03, 0.1); strand('his', [hisTop, lerp(hisTop, crest, 0.35).map((x, i) => x + [0, 0.12, 0][i]), lerp(hisTop, crest, 0.7), crest]);
// The sinus node lies under the outer surface of the heart, in the groove where the large upper vein enters the right atrium: a
// crescent, thick in its upper part, with a long tail. Around it is a sleeve of tough tissue, and only a few bridges lead out into
// the muscle. From above come the nerves: the vagus (brake) beside the vein, the nerve that carries norepinephrine (gas) in front
// of it. The artery of the node comes around the front of the vein. Given as [angle around the vein, height].
const outer = []; for (let i = 0; i < n; i++) if (isOuter(i) && wall.a[4 * i] === 0) outer.push(i);
const skin = (p, lift) => { let bd = 1e9; const l = []; for (const i of outer) { const d = (pos[3 * i] - p[0]) ** 2 + (pos[3 * i + 1] - p[1]) ** 2 + (pos[3 * i + 2] - p[2]) ** 2; if (d < bd) bd = d; if (d < 4) l.push([d, i]); } l.sort((a, c) => a[0] - c[0]); const m = l.slice(0, 26), nn = [0, 0, 0], c = [0, 0, 0]; for (const [, i] of m) for (let k = 0; k < 3; k++) { nn[k] += nor[3 * i + k]; c[k] += pos[3 * i + k] / m.length; } const s = Math.hypot(...nn), u = nn.map(x => x / s); let top = 0; for (const [, i] of l) { const r = [0, 1, 2].map(k => pos[3 * i + k] - c[k]), h = r[0] * u[0] + r[1] * u[1] + r[2] * u[2]; if (Math.hypot(...r.map((x, k) => x - h * u[k])) < 0.22 && h < 0.4) top = Math.max(top, h); } return {p:c.map((x, k) => x + u[k] * (top + lift)), n:u}; };   // top: above every bump of the surface close by
const vein = (a, y, r = 1.3) => [-3.75 + r * Math.cos(a * Math.PI / 180), y, -0.4 + r * Math.sin(a * Math.PI / 180)], curve = (P, m) => { const o = []; for (let i = 0; i <= m; i++) { const t = i / m * (P.length - 1), j = Math.min(P.length - 2, Math.floor(t)), u = t - j, a = P[Math.max(0, j - 1)], c = P[j], d = P[j + 1], e = P[Math.min(P.length - 1, j + 2)]; o.push(c.map((x, k) => 0.5 * (2 * x + (d[k] - a[k]) * u + (2 * a[k] - 5 * x + 4 * d[k] - e[k]) * u * u + (3 * x - a[k] - 3 * d[k] + e[k]) * u * u * u))); } return o; };
const even = l => { for (let r = 0; r < 2; r++) l = l.map((o, i) => i && i < l.length - 1 ? {p:o.p.map((x, k) => (l[i - 1].p[k] + 2 * x + l[i + 1].p[k]) / 4), n:o.n} : o); return l; }, onSkin = (P, m, lift) => even(curve(P, m).map(p => skin(p, lift))), nodeC = onSkin([vein(94, 4.72), vein(112, 4.52), vein(132, 4.15), vein(150, 3.62), vein(163, 3.02), vein(171, 2.45)], 22, 0), nodeAt = k => nodeC[Math.round(k * 22)].p;
const lay = (kind, l, n = 1, from = 0) => lines.push({k:kind, d:from, n, p:l.map(o => o.p || o), nn:l.map(o => o.n || [0, 0, 0])});
lay('sa', nodeC);
for (const [a, b, c, f] of [[0.24, [104, 3.95], [101, 3.45], [[92, 3.2], [108, 3.05]]], [0.42, [158, 4.45], [172, 4.62], [[184, 4.8], [186, 4.45]]], [0.62, [128, 3.3], [122, 2.85], [[112, 2.65], [126, 2.45]]], [0.78, [180, 3.25], [194, 3.3], [[205, 3.55], [206, 3.05]]]]) { lay('exit', onSkin([nodeAt(a), vein(...b), vein(...c)], 8, 0.03)); for (const e of f) lay('exit', onSkin([vein(...c), vein(...e)], 5, 0.02), 1, 1); }
const over = (P, tail) => [...curve(P, 14).map(p => ({p})), ...onSkin(tail, 8, 0.08)];
for (const [i, k] of [0.2, 0.46, 0.72].entries()) lay('vagus', over([[-4.95, 9.4, -1.2], [-4.92, 7.6, -0.85], [-4.9, 6.2, -0.55], [-4.92, 5.3, -0.3]], [[-4.95, 5.1, -0.2], vein(150 + i * 9, 4.55 - i * 0.35), nodeAt(k)]).slice(i ? 13 : 0));
for (const [i, k] of [0.08, 0.32].entries()) lay('symp', over([[-3.2, 9.4, 0.55], [-3.2, 7.6, 0.66], [-3.3, 6.2, 0.68], [-3.45, 5.4, 0.68]], [[-3.5, 5.2, 0.62], vein(100 + i * 10, 4.85), nodeAt(k)]).slice(i ? 13 : 0));
lay('artery', [...onSkin([[-2.2, 3.7, 1.1], [-2.55, 4.2, 0.95], vein(78, 4.62), vein(94, 4.72)], 12, 0.06), ...nodeC.slice(1, 19).map(o => ({p:o.p.map((x, j) => x + 0.1 * o.n[j]), n:o.n}))]);
const q = v => v.map(x => Math.round(x * 100)), out = {about:'made by tools/ekgmap/wires.mjs', at:{node:q(see((J[0] + E[0]) / 2, (J[1] + E[1]) / 2)), fast:q(see(-1.55, 1.5)), slow:q(see(-0.72, -0.55)), his:q(crest), cs:q(see(-1.0, -0.62)), sa:q(nodeAt(0.42)), exit:q(skin(vein(101, 3.45), 0.05).p), vagus:q([-4.9, 5.7, -0.42]), symp:q([-3.38, 5.75, 0.68]), artery:q(skin([-2.55, 4.2, 0.95], 0.08).p)}, lines:lines.map(l => ({k:l.k, d:l.d, n:l.n, p:l.p.flatMap(q), ...(l.nn ? {nn:l.nn.flatMap(q)} : {})}))};
fs.writeFileSync(new URL('ekgwires.json', H), JSON.stringify(out)); const c = {}; for (const l of lines) (c[l.k] ||= [0, 0, 0]), c[l.k][0]++, c[l.k][1] += l.p.length, c[l.k][2] = Math.max(c[l.k][2], l.d + l.p.slice(1).reduce((s, x, i) => s + dist(x, l.p[i]), 0)); console.log(JSON.stringify(c), fs.statSync(new URL('ekgwires.json', H)).size, 'bytes');
