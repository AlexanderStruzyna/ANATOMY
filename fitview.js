// How far away the camera stands so that what a view is about fills the picture (2026-12-29).
// The views were framed by the diagonal of their box, with a wide margin for narrow screens: on a phone held upright the body
// took up half of the height and a close-up a third of the width, so most points of the screen showed background.
// min, max: the box ([x, y, z], cm); dir: from its middle to the camera; fov: up and down, in degrees; fill: how much of the width or
// the height the box may take up, whichever is reached first.
export function fitDist(min, max, dir, fov, aspect, fill = 0.92) {
  const l = Math.hypot(dir[0], dir[1], dir[2]) || 1, n = [dir[0] / l, dir[1] / l, dir[2] / l], k = Math.hypot(n[0], n[2]);
  const r = k > 1e-3 ? [n[2] / k, 0, -n[0] / k] : [1, 0, 0], u = [n[1] * r[2] - n[2] * r[1], n[2] * r[0] - n[0] * r[2], n[0] * r[1] - n[1] * r[0]];
  const th = Math.tan(fov * Math.PI / 360) * fill, tw = th * aspect, h = [0, 1, 2].map(i => (max[i] - min[i]) / 2); let d = 0;
  for (let i = 0; i < 8; i++) {
    const p = [i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]], dot = q => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], z = dot(n);
    d = Math.max(d, Math.abs(dot(r)) / tw + z, Math.abs(dot(u)) / th + z);
  }
  return d;
}
// for a frame made from a box and a margin (pad 1.25 = the usual one): never farther than before (old), closer where there is room.
// Upright screens: always; wide ones: only the whole body, close-ups keep their surroundings there
export function closer(old, min, max, dir, pad, cam) {
  const A = v => v.isVector3 ? [v.x, v.y, v.z] : v; min = A(min); max = A(max); dir = A(dir); const tall = max[1] - min[1] > 100; if (cam.aspect >= 1 && !tall) return old;
  return Math.min(old, fitDist(min, max, dir, cam.fov, cam.aspect, tall ? 0.93 : Math.min(0.93, 0.8 * 1.25 / pad)));
}
// for the preset views that were set by eye on a wide screen (32 degrees up and down): the distance on an upright screen at which it
// shows the same height across its width, or less where the part is slim. w: how wide the part is compared with that height
export function upright(d, cam, w = 0.92) {
  if (cam.aspect >= 1) return d; const k = 0.28675 / Math.tan(cam.fov * Math.PI / 360); return d * k * Math.max(1.04, w / Math.max(0.4, cam.aspect));
}
