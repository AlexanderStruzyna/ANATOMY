// The anatomy of this simulator comes from a man (BodyParts3D). When the patient is a woman, the parts she does not have are
// left out and her urethra is 4 cm long, on the whole body, on the cut bladder and for every catheter that goes through it.
// woman(C, true or false) switches between the two; a lesson that knows its patient can fix it with S.sexFixed = 'F' or 'M'.
const BODY = ['prostate', 'svR', 'svL', 'tesR', 'tesL'], CUT = ['ptz', 'pcz', 'ppz', 'bsv', 'bveru', 'bejd'], END = 75.6;
export const female = (C, c) => { const s = C.S.sexFixed; if (s) return s === 'F'; const m = /\b(woman|girl|man|boy)\b/i.exec(c?.story || ''); return !!m && /woman|girl/i.test(m[1]); };
// names that stand at other places in a woman
export const NAMES_F = [[[0, -1.2, -2.35], 'Trigone'], [[-1.25, -0.95, -2.4], 'Ureteric orifice'], [[0, -1.8, 0], 'Bladder neck'], [[0.3, -2.9, 0.1], 'Urethra (4 cm in a woman)'], [[-0.62, -4.0, 0.1], 'External sphincter']];
let short = null, tube = null;
/** The female urethra cut open like the bladder above it: a thick soft wall around a narrow canal, and the muscle that closes it around its middle. */
function urethra(T, mat, red) {
  const g = new T.Group(), R = 0.46, r = 0.12, y0 = -1.66, y1 = -5.75, prof = [[r, y0], [r, y1], [r + 0.1, y1 - 0.1], [R - 0.08, y1 - 0.1], [R, y1 + 0.06], [R + 0.05, -3.9], [R, -2.4], [R + 0.08, y0], [r, y0]].map(p => new T.Vector2(...p));
  const wall = mat.clone(); wall.color = new T.Color(0xd98f80); wall.side = T.DoubleSide; g.add(new T.Mesh(new T.LatheGeometry(prof, 28, Math.PI / 2, Math.PI), wall));
  const cut = mat.clone(); cut.color = new T.Color(0xe7aa98); cut.side = T.DoubleSide;
  for (const s of [-1, 1]) { const sh = new T.Shape(prof.slice(0, -1).map(p => new T.Vector2(p.x * s, p.y))); g.add(new T.Mesh(new T.ShapeGeometry(sh), cut)); }
  const ring = [[R + 0.02, -3.35], [R + 0.02, -4.75], [R + 0.16, -4.68], [R + 0.27, -4.3], [R + 0.29, -3.9], [R + 0.22, -3.5], [R + 0.02, -3.35]].map(p => new T.Vector2(...p)), sph = [new T.Mesh(new T.LatheGeometry(ring, 28, Math.PI / 2, Math.PI), red)];
  for (const s of [-1, 1]) sph.push(new T.Mesh(new T.ShapeGeometry(new T.Shape(ring.slice(0, -1).map(p => new T.Vector2(p.x * s, p.y)))), red));
  g.position.z = 0.1; g.traverse(o => { if (o.isMesh) o.userData.info = {n: 'Urethra of a woman', txt: 'About 4 cm long and almost straight. In a man it is about 20 cm. This is why bacteria from the skin reach the bladder of a woman more easily, and why a bladder catheter has a short way in.'}; });
  for (const o of sph) { o.userData.info = {n: 'External sphincter', txt: 'The muscle that you squeeze when you hold urine back. In a woman it lies around the middle of the urethra, and the pelvic floor and the front wall of the vagina carry it from below.'}; g.add(o); }
  return g;
}
export function woman(C, on) {
  const S = C.S, T = C.THREE, B = S?.byK, u = B?.urethra; if (!u?.mesh || !!S.woman === !!on) return;
  S.woman = !!on; const part = k => S.parts.find(p => p.c === k && p.mesh);
  for (const k of BODY) if (B[k]?.mesh) { B[k].kz = on ? 'none' : undefined; B[k].mesh.visible = false; }
  if (!short) {
    const g = u.geo, p = g.attributes.position, a = g.index ? g.index.array : Array.from({length: p.count}, (_, i) => i), keep = [];
    for (let i = 0; i < a.length; i += 3) if (Math.min(p.getY(a[i]), p.getY(a[i + 1]), p.getY(a[i + 2])) > END) keep.push(a[i], a[i + 1], a[i + 2]);
    short = g.clone(); short.setIndex(keep);
  }
  u.mesh.geometry = on ? short : u.geo;
  S.urPath = on ? [[79.4, 8.3], [78.3, 8.45], [77.2, 8.65], [76.3, 8.9], [END, 9.2]].map(([y, z]) => new T.Vector3(0, y, z)) : null;   // the way of a catheter; for a man it is measured on his urethra
  for (const k of CUT) { const p = part(k); if (p) p.mesh.visible = !on; }
  const sph = part('bsph')?.mesh, host = part('ptz')?.mesh; if (sph) sph.visible = !on;
  if (on && !tube && host && sph) { const red = sph.material.clone(); red.side = T.DoubleSide; tube = urethra(T, host.material, red); host.parent.add(tube); } if (tube) tube.visible = !!on;
  C.applyLayers(); if (S.devs?.length) C.setDevices(S.devs); S.dirty = true;
}
