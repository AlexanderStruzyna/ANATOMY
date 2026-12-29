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
// the whole standing body (the space the body simulators share: soles at 0, crown at 170, +z in front), seen from dir: where to look and from
// how far, so that it reaches from the top of the picture to the bottom. The toes stand nearer to the camera than the head: the middle of the
// body is not the middle of the picture
const BODY = [[0, 169.5, 3], [0, 164, 13], [0, 164, -4], [12, 0.5, 18], [-12, 0.5, 18], [9, 0.5, -3], [-9, 0.5, -3], [27.5, 76, 12], [-27.5, 76, 12], [22, 130, 6], [-22, 130, 6]];
export function wholeBody(dir, fov, aspect, fill = 0.95) {
  const l = Math.hypot(...dir) || 1, n = dir.map(v => v / l), k = Math.hypot(n[0], n[2]), r = k > 1e-3 ? [n[2] / k, 0, -n[0] / k] : [1, 0, 0], u = [n[1] * r[2] - n[2] * r[1], n[2] * r[0] - n[0] * r[2], n[0] * r[1] - n[1] * r[0]];
  const th = Math.tan(fov * Math.PI / 360), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; let t = 85, d = 250;
  for (let i = 0; i < 20; i++) {
    let y0 = 1e9, y1 = -1e9, x = 0; for (const p of BODY) { const q = [p[0], p[1] - t, p[2] - 4], z = Math.max(20, d - dot(q, n)), y = dot(q, u) / z; y0 = Math.min(y0, y); y1 = Math.max(y1, y); x = Math.max(x, Math.abs(dot(q, r)) / z); }
    if (k > 0.3) t += (y1 + y0) / 2 * d; d *= Math.max((y1 - y0) / 2 / th, x / (th * aspect)) / fill;
  }
  return {t:[0, t, 4], d:k > 0.3 ? d : Math.max(d, 230)};      // from above: far enough that the head does not hide everything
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
