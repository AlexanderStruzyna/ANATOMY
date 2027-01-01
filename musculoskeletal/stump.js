// A healed residual limb: skin, muscles and bones of the lower leg are laid over rounded ends, one inside the other; what lies wholly below them is left out.
import {THREE, S, find1} from './core.js?v=1223';

const N = 48, H2 = Math.PI / 2, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The outline of a part at height y: its middle and the distance to its edge in each direction (0 = front). */
function outline(a, y, ok) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const at = [], R = new Float32Array(N);
  for (let w = 0.5; at.length < 60 && w < 4; w *= 1.5) { at.length = 0; for (let i = 0; i < a.length; i += 3) if (Math.abs(a[i+1] - y) < w && ok(a[i], a[i+2])) at.push(i); }
  for (const i of at) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); z0 = Math.min(z0, a[i+2]); z1 = Math.max(z1, a[i+2]); }
  const c = {x:(x0 + x1) / 2, z:(z0 + z1) / 2}, sum = new Float32Array(N), n = new Float32Array(N), rad = Math.max(x1 - x0, z1 - z0) / 2;
  for (const i of at) { const k = ((Math.round(Math.atan2(a[i] - c.x, a[i+2] - c.z) / (2 * Math.PI) * N) % N) + N) % N; sum[k] += Math.hypot(a[i] - c.x, a[i+2] - c.z); n[k]++; }
  for (let k = 0; k < N; k++) { let s = 0, m = 0; for (let j = -3; j <= 3; j++) { const q = (k + j + N) % N, g = 4 - Math.abs(j); s += sum[q] * g; m += n[q] * g; } R[k] = m ? s / m : rad; }
  return {...c, at:th => { const f = ((th / (2 * Math.PI) * N) % N + N) % N, i = Math.floor(f), t = f - i; return R[i % N] * (1 - t) + R[(i + 1) % N] * t; }};
}
/** The points of a part below y go onto a dome of height h: the farther down, the closer to its tip. */
function round(p, base, y, h, o, k, ok) {
  const q = p.geo.attributes.position.array;
  for (let i = 0; i < base.length; i += 3) {
    const d = y - base[i+1]; if (d <= 0 || !ok(base[i], base[i+2])) continue;
    const dx = base[i] - o.x, dz = base[i+2] - o.z, th = Math.atan2(dx, dz), r = Math.hypot(dx, dz), R = o.at(th) * k, f = H2 * (1 - Math.exp(-d / (h * H2))), e = (k === 1 ? r + (R - r) * sm(0, 2.5, d) : Math.min(r, R)) * Math.cos(f);
    q[i] = o.x + Math.sin(th) * e; q[i+1] = y - h * Math.sin(f); q[i+2] = o.z + Math.cos(th) * e;
  }
  p.geo.attributes.position.needsUpdate = true; p.geo.computeVertexNormals(); p.geo.computeBoundingSphere();
  const u = p.geo.userData; u.whole = [u.base, u.nbase]; u.base = q.slice(); u.nbase = p.geo.attributes.normal.array.slice();   // from here on this is the shape of the part, until fx.js puts the whole one back
}
/** down: how many cm below the knee the limb ends. touch: fx.js keeps the original shape of a part. Returns the height of the end and the scar. */
export function stump(down, side, touch) {
  const tb = find1('tibia', side), m = Math.sign(tb.center.x), leg = x => x * m > 0, base = p => { touch(p); return p.geo.userData.base; }, Y = tb.box.max.y - down, sk = S.parts.find(p => p.c === 'skin'), a = base(sk), o = outline(a, Y, leg);
  for (const p of S.parts) {
    if (p === sk || p.side !== side || p.box.min.y > Y + 3 || p.center.y > tb.box.max.y + 30 || !leg(p.center.x)) continue;
    const bone = p.base === 'tibia' || p.base === 'fibula' || /^interosseous/.test(p.base);
    if (p.box.max.y < Y + 3 && !bone) { touch(p); p.forceHide = true; continue; }
    const b = base(p), y = bone ? Y + (p.base === 'tibia' ? 1.6 : 3.2) : Y + 0.4; round(p, b, y, bone ? 0.5 : 2.6, bone ? outline(b, y, () => true) : o, bone ? 1.02 : 0.9, () => true);
  }
  round(sk, a, Y, 4.6, o, 1, leg);
  const pts = []; for (let i = 0; i <= 24; i++) { const th = -1.35 + 2.7 * i / 24, f = 0.75 + 0.1 * Math.cos(th * 2) + 0.02 * Math.sin(i * 2.1), r = o.at(th) * Math.cos(f); pts.push(new THREE.Vector3(o.x + Math.sin(th) * r, Y - 4.6 * Math.sin(f), o.z + Math.cos(th) * r)); }
  return {y:Y, scar:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.075, 8, false)};
}
