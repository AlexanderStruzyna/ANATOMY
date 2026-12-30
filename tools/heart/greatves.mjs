// The great vessels at the heart of the hormone and digestive simulators. Their hearts are the light copy of the real heart (borrow.mjs), which has
// open holes on top where the great vessels enter: the hormone model lacked the pulmonary arteries and veins, the digestive model also the ascending
// aorta, the arch with its trunk, the superior vena cava and the brachiocephalic veins. This copies them in: the pulmonary vessels from the vessels
// simulator's model (vasc.bin, made lighter), the aorta and veins from the hormone model (endo.bin). All three models share one body frame.
//   cd tools && node heart/greatves.mjs
//   then: STEP=0.001 node meshpack.mjs ../endocrine endo.bin && STEP=0.001 node meshpack.mjs ../digestive gi.bin && node packjs.mjs (see packjs.mjs)
//   and raise the version numbers of endo.bin/endo.mpk/endobin.js/meta.json and gi.bin/gi.mpk/gibin.js/meta.json in the two simulators.
import {MeshoptSimplifier as S} from 'meshoptimizer';
import {read, write, places, index} from '../fine/model.mjs';
await S.ready;
const V = read('vascular', 'vasc.bin'), E = read('endocrine', 'endo.bin'), G = read('digestive', 'gi.bin');
const find = (R, id) => { const p = R.parts.find(p => p.m.id === id); if (!p) throw new Error('no part ' + id); return p; };
// a copy of a part: the points as they are (no attribute bytes), the triangles fewer when a target is given
function copy(src, {target = 0, c, n} = {}) {
  const P = places(src); let I = index(src);
  if (target && P.length / 3 > target) I = S.simplify(I, P, 3, target * 6, 0.01, ['LockBorder'])[0];
  const map = new Int32Array(P.length / 3).fill(-1); let nv = 0; for (const i of I) if (map[i] < 0) map[i] = nv++;
  const Q = new Float32Array(nv * 3); for (let i = 0; i < map.length; i++) if (map[i] >= 0) for (let k = 0; k < 3; k++) Q[map[i] * 3 + k] = P[i * 3 + k];
  const J = (nv > 65535 ? Uint32Array : Uint16Array).from(I, i => map[i]);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < Q.length; i++) { lo[i % 3] = Math.min(lo[i % 3], Q[i]); hi[i % 3] = Math.max(hi[i % 3], Q[i]); }
  const q = new Uint16Array(Q.length); for (let i = 0; i < Q.length; i++) q[i] = Math.round((Q[i] - lo[i % 3]) / ((hi[i % 3] - lo[i % 3]) || 1) * 65535);
  const m = {id:src.m.id, n:n ?? src.m.n, c:c ?? src.m.c, v:nv, t:J.length / 3, lo, hi}; if (nv > 65535) m.w = 1;
  return {m, q:Buffer.from(q.buffer), ix:Buffer.from(J.buffer), a:Buffer.alloc(0)};
}
function putIn(R, p) { const i = R.parts.findIndex(o => o.m.id === p.m.id); if (i >= 0) R.parts[i] = p; else R.parts.push(p); }
const pa = copy(find(V, 'FMA66326'), {target:6000, c:'pa', n:'Pulmonary trunk and arteries'}), pv = copy(find(V, 'FMA66643'), {target:4000, c:'pv', n:'Pulmonary veins'});
for (const R of [E, G]) { putIn(R, pa); putIn(R, pv); }
for (const id of ['FMA3736', 'FMA3768', 'FMA3932nsn', 'FMA4720', 'FMA4751', 'FMA4761']) putIn(G, copy(find(E, id)));
console.log('endocrine', write('endocrine', 'endo.bin', E), 'bytes;', 'digestive', write('digestive', 'gi.bin', G), 'bytes;', 'pulmonary arteries', pa.m.v, 'points, veins', pv.m.v);
