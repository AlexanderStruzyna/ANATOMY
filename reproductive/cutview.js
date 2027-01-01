// cutview.js: the stage "Cut through at the problem" of the step by step (timeline.js), 2026-12-31. The whole body is shown solid and a third
// cut plane (core.js PLANES[3]) goes through the diseased part, in the direction that shows it best: down the middle for the womb, the prostate
// and a pregnancy, straight across like a CT slice for the ovaries and tubes, from side to side for the testes and the vulva, front to back for a
// breast. ../cutcap.js paints the faces, ../cutmuscle.js adds the muscles that this model lacks, ../cutstep.js finds the names on the cut.
//   plan(c)      where and how to cut this case: {z, ax, id, d (text), key} or null (nothing to cut: a mood disorder, a headache)
//   on(c, UI)    cut and look;   off(UI)    everything back as it was;   is()    cut now?
import * as C from './core.js?v=1112';
const {S, THREE} = C;
const NONE = /^(ppsych|pnd|pdph|contramig|magtox)$/;
const MID = /^(uterus|endometrium|cervix|cervix_lab|vagina|hymen|f_urethra|eus_f|gravid|placenta|fetus|ucord|clot|bladder_f|perineal_body|FMA45856|usl_|card_|clitoris|rvsept|FMA9600|FMA15900|FMA19667|FMA18247|FMA13075|perineal_m_f)/, SIDE = /^(ovary|tube|ipl|broad|round|uta|ln_|FMA1888|FMA2138|FMA1880|iea|FMA720|FMA7197)/, BREAST = /^(breast|nipple|lobes)/, BALLS = /^(FMA721[12]|FMA1825[67]|rete|apptes|scrotum|tvag|cord_|pamp|tsv|FMA1923|dartos)/, SHAFT = /^(FMA19618|FMA19617|tunalb|buck|dpca|ddv)/, VULVA = /^(lmaj|lmin|barth|bulb|skene|mons|prepuce)/;
const SAY = {
  mid: ['cut from front to back right down the middle and seen from the side', 'like the side picture in an anatomy book', {F: 'The spine is at the back, the pubic bone in front, and between them lie the bladder, the womb with its lining, the vagina and the rectum.', M: 'The spine is at the back, the pubic bone in front, and between them lie the bladder, the prostate right under it with the urethra running through, and the rectum behind.'}, ['fat', 'muscle', 'bone', 'gut']],
  preg: ['cut from front to back right down the middle and seen from the side', 'like the side picture in an anatomy book', {F: 'The big womb fills the belly: its muscle wall is cut, and in it lie the placenta and the baby. The spine is behind it, the bladder and the pubic bone are in front below.'}, ['fat', 'muscle', 'bone', 'gut']],
  level: ['cut straight across and seen from above, with the front of the body at the bottom of the picture', 'the way it lies on a CT slice', {F: 'The hip bones and their muscles stand on both sides, the womb is in the middle, the ovaries and tubes lie beside it, and the bowel fills the rest.', M: 'The hip bones and their muscles stand on both sides, with the vessels to the legs along the wall and the bowel in the middle.'}, ['fat', 'muscle', 'bone', 'gut', 'artery', 'veinb']],
  liver: ['cut straight across and seen from above, with the front of the body at the bottom of the picture', 'the way it lies on a CT slice', {F: 'The big liver fills the right side of the upper belly, and the spine is at the back.'}, ['fat', 'muscle', 'bone', 'organ']],
  breast: ['cut from front to back through the breast and seen from the side', 'the way a mammogram taken from the side looks through it', {F: 'Under the skin you see fat with the milk glands in it, behind the breast the chest muscles, and behind those the ribs.', M: 'Under the skin and nipple there is only a little tissue, behind it the chest muscles and the ribs.'}, ['fat', 'muscle', 'bone', 'gland']],
  balls: ['cut from side to side through the testes and seen from the front', 'the way an ultrasound compares both sides', {M: 'Each testis lies in its own bag with the epididymis beside it; above them are the cords that carry the vessels.'}, ['fat', 'muscle', 'bone', 'testis']],
  shaft: ['cut straight across the penis and seen from above', 'the way it looks on an ultrasound or MRI slice', {M: 'Two round bodies lie side by side and fill with blood in an erection, each in a tough white coat. The smaller third one below them carries the urethra.'}, ['fat', 'muscle', 'bone', 'erect']],
  vulva: ['cut from side to side at the vaginal opening and seen from the front', 'the way a surgeon meets the layers', {F: 'The labia lie outside, under them the erectile tissue and the glands, and above them the vagina with the pelvic floor muscles beside it.'}, ['fat', 'muscle', 'bone']],
};
// what to look for in this case, in place of the general sentence
const TXT = {
  previa: 'The dark red placenta lies at the very bottom of the womb, right over the cervix, and keeps the head of the baby high. When the cervix opens, the placenta tears and bleeds.',
  accreta: 'The dark red placenta lies at the bottom of the womb and has grown into its thin wall, so it cannot come loose after the birth.',
  abruption: 'At the top of the womb the red placenta hangs on the wall, and the dark clot between the two has pushed part of it off. That part no longer feeds the baby.',
  mole: 'There is no baby in this womb: it is packed with small sacs of fluid, like a bunch of grapes.',
  inversion: 'The womb has turned inside out like a sock: its top hangs down through the cervix into the vagina, and the place behind the bladder where it should stand is almost empty.',
  miscarriage: 'The womb is still small. Tissue of the pregnancy is stuck in the cervix and holds it open, and this keeps the bleeding going.',
  twins: 'Two babies share the womb: the first lies with the head down at the cervix, the second sits upright beside it. Each has a placenta of its own.',
  breech: 'The bottom of the baby lies at the cervix and the head is up under the ribs.',
  vasaprevia: 'The placenta lies low, and vessels of the baby run bare through the membranes right over the cervix. When the membranes break, these vessels can tear, and the blood lost is the blood of the baby.',
  iudperf: 'The womb is cut lengthwise with its narrow cavity, where the device should sit. Here it has gone through the muscle wall and lies outside, in the belly.',
  hernia: 'The bladder and the hip joints lie at this level. In front of the pubic bone on the right, a loop of bowel lies in the groin canal beside the spermatic cord; on the left there is only the cord.',
  cordprolapse: 'The bottom of the baby lies at the cervix, and a loop of the cord has slipped down past it, where it gets squeezed.',
};
const SHORT = {lobes: 'milk glands and ducts', buck: 'Deep fascia of the penis', tunalb: 'White coat of the erectile bodies', denon: 'Fascia between prostate and rectum', uterus: 'Womb', bladder_f: 'Bladder', FMA15900: 'Bladder', nipple: 'nipple'};
const NAME = {gravid: 'pregnant womb', placenta: 'placenta', fetus: 'baby', ucord: 'umbilical cord', clot: 'clot behind the placenta', cervix_lab: 'cervix'};
const low = t => String(t || '').replace(/\s*\([^)]*\)/g, '').replace(/^(Right|Left)\b/, s => s.toLowerCase()).replace(/^[A-Z](?=[a-z])/, s => s.toLowerCase());
const OWN = {endometriosis: ['level', 'ovary_L'], syphilis: ['preg', 'gravid'], hernia: ['level', 'cord_R', 81.5], iudperf: ['mid', 'uterus', 1.4, 'IUD outside the womb'], vasaprevia: ['preg', 'ucord']};      // the first highlighted part is not the one to cut through; a third entry is the place of the plane, a fourth the name
function zone(c) {
  if (OWN[c.id]) return OWN[c.id];
  const h = (c.hl || []).filter(x => !/^ln_/.test(x)), id = h[0] || (c.hl || [])[0]; if (!id) return (c.ov || []).some(o => o.t === 'mass') ? ['breast', null] : null;
  const pr = c.preg && (c.preg.week >= 7 || c.preg.pp); if (pr && !/^(FMA7197|breast|lmaj|barth|perineal_body)/.test(id)) return ['preg', id];
  return [id === 'FMA7197' ? 'liver' : BREAST.test(id) ? 'breast' : SHAFT.test(id) ? 'shaft' : BALLS.test(id) ? 'balls' : VULVA.test(id) ? 'vulva' : SIDE.test(id) ? 'level' : MID.test(id) ? 'mid' : 'level', id];
}
export function plan(c) {
  if (NONE.test(c.id)) return null; const q = zone(c); if (!q) return null; const [z, id] = q, s = SAY[z], sex = c.sex === 'M' ? 'M' : 'F', n = NAME[id] || low(S.byId[id]?.n || S.lineK[id]?.n) || 'problem';
  if (!s[2][sex] && !s[2].F && !s[2].M) return null;
  const P = z === 'preg' && c.preg, txt = TXT[c.id] || (P && P.pp ? `Just after the birth the womb is still big: its thick muscle wall is cut, and ${P.retained ? 'a piece of the placenta is still in it' : 'blood lies where the baby was'}. The spine is behind it, the bladder and the pubic bone are in front below.` : P && P.week < 14 ? `At ${P.week} weeks the womb is still small and lies deep in the pelvis, between the bladder in front and the rectum behind.` : s[2][sex] || s[2].F || s[2].M);
  return {z, id, d: `The 3D body is ${s[0]}, ${s[1]}. The cut goes through the ${n}, where the problem is. ${txt} Turn the body to look from other angles.`, key: s[3].concat(sex === 'F' && /mid|preg|level/.test(z) ? ['womb'] : z === 'mid' ? ['prost'] : [])};
}
const mesh = id => { const p = C.pregGroup(), g = p && p.g.visible ? {gravid: p.wall, placenta: p.plac, fetus: p.fet, ucord: p.cord, clot: p.clot, cervix_lab: p.ring}[id] : null; return g || (S.byId[id === 'gravid' ? 'uterus' : id === 'cervix_lab' ? 'cervix' : id] || S.lineK[id])?.mesh; };
const mid = o => { const b = new THREE.Box3().setFromObject(o); return b.isEmpty() ? null : {c: b.getCenter(new THREE.Vector3()), s: b.getSize(new THREE.Vector3())}; };
const solidOf = o => { let r = null; o.traverse(m => { if (m.isMesh && !r && m.geometry.attributes.position?.count > 20) r = m; }); return r; };
// a long name is ended at a whole word
const brief = t => { if (t.length > 44) t = t.replace(/\s*\([^)]*\)/g, ''); if (t.length > 46) t = t.slice(0, 47).replace(/\s+\S*$/, ''); let u; do { u = t; t = t.replace(/[\s,;:]+(and|or|of|the|with|through|to|a|an|in|into|from|by)?$/i, ''); } while (t !== u); return t; };
let was = null, own = null;
export const is = () => !!was;
// ---- what is changed on the model for this moment, and put back afterwards ----
const FIX = new Map();
// a skin that is open or inside out can't be filled: close its holes and turn it the right way round
function closed(g) {
  if (FIX.has(g)) return FIX.get(g); const P = Array.from(g.attributes.position.array), I = Array.from(g.index ? g.index.array : [...Array(P.length / 3).keys()]), id = [], K = new Map(), E = new Map();
  for (let i = 0; i < P.length / 3; i++) { const k = Math.round(P[i * 3] * 1e3) + ',' + Math.round(P[i * 3 + 1] * 1e3) + ',' + Math.round(P[i * 3 + 2] * 1e3); if (!K.has(k)) K.set(k, i); id.push(K.get(k)); }
  let vol = 0; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3]; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]);
    for (let q = 0; q < 3; q++) { const u = id[I[t + q]], v = id[I[t + (q + 1) % 3]]; if (u === v) continue; const r = v + '|' + u; if (E.get(r)) E.set(r, E.get(r) - 1); else E.set(u + '|' + v, (E.get(u + '|' + v) || 0) + 1); } }
  const nx = new Map(); for (const [e, n] of E) if (n > 0) { const [u, v] = e.split('|').map(Number); nx.set(v, u); }      // the edges that only one triangle has, walked the other way round
  while (nx.size) { const a = nx.keys().next().value, L = []; let v = a; while (nx.has(v) && L.length < 4000) { L.push(v); const w = nx.get(v); nx.delete(v); v = w; } if (L.length < 3) continue; const m = [0, 0, 0]; for (const q of L) for (let k = 0; k < 3; k++) m[k] += P[q * 3 + k] / L.length; const n = P.length / 3; P.push(...m); L.forEach((q, i) => I.push(q, L[(i + 1) % L.length], n)); }
  if (vol < 0) for (let t = 0; t < I.length; t += 3) { const x = I[t]; I[t] = I[t + 1]; I[t + 1] = x; }
  const o = new THREE.BufferGeometry(), n = P.length / 3; o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setIndex(I); o.computeVertexNormals(); for (const k in g.attributes) if (!/position|normal/.test(k)) { const a = g.attributes[k], b = new a.array.constructor(n * a.itemSize); b.set(a.array.subarray(0, Math.min(a.array.length, b.length))); o.setAttribute(k, new THREE.BufferAttribute(b, a.itemSize, a.normalized)); }
  FIX.set(g, o); return o;
}
// a body whose triangles look inward is turned round
function outward(g) {
  const p = g.attributes.position.array, o = g.clone(), I = o.index.array; let v = 0; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3]; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); }
  if (v < 0) { for (let t = 0; t < I.length; t += 3) { const x = I[t]; I[t] = I[t + 1]; I[t + 1] = x; } o.computeVertexNormals(); } return o;
}
// the back of the breast is pushed into the chest wall, so that no gap shows between them on the cut
function seat(g) {
  const o = g.clone(), p = o.attributes.position; g.computeBoundingBox(); const a = g.boundingBox.min.z, h = g.boundingBox.max.z - a; for (let i = 0; i < p.count; i++) { const f = 1 - (p.getZ(i) - a) / (h * 0.4); if (f > 0) p.setZ(i, p.getZ(i) - 5 * Math.min(1, f * 3)); }
  o.computeVertexNormals(); o.computeBoundingBox(); o.computeBoundingSphere(); return o;
}
// the belly of a pregnancy: this body is not pregnant, so its skin and belly wall are pushed out in front of the womb
function bulge(g, fr, gap) {
  const o = g.clone(), p = o.attributes.position, m = fr.I.clone().addScaledVector(fr.ax, fr.H * 0.5), r = new THREE.Vector3(), R = [fr.rx + gap, fr.H * 0.5 + gap, fr.rz + gap];
  for (let i = 0; i < p.count; i++) { r.fromBufferAttribute(p, i).sub(m); const u = r.dot(fr.X) / R[0], v = r.dot(fr.ax) / R[1], w = r.dot(fr.Z) / R[2], f = Math.min(1, Math.max(0, (w + 0.25) / 0.5)); if (!f) continue; const q = Math.hypot(u, v, w); if (q > 2.2) continue; const k = 1 + (Math.pow(1 + Math.pow(Math.max(q, 0.05), -6), 1 / 6) - 1) * f * f * (3 - 2 * f); r.multiplyScalar(k).add(m); p.setXYZ(i, r.x, r.y, r.z); }
  o.computeVertexNormals(); o.computeBoundingBox(); o.computeBoundingSphere(); return o;
}
// the room inside the womb: the inner half of its wall, as a body of its own
function room(g, blood) {
  const nU = 48, P = g.attributes.position.array, a0 = 21, n = nU + 1, rows = P.length / 3 / n - a0, Q = Array.from(P.slice(a0 * n * 3)), I = []; for (let j = 0; j < rows - 1; j++) for (let i = 0; i < nU; i++) { const a = j * n + i, b = a + 1, c = a + n + 1, d = a + n; I.push(a, b, d, b, c, d); }
  // its two ends are closed with a fan of their own (the wall is pressed flat against the skin in places, so its edges can't be followed)
  const Z = Q.length / 3, end = r => { const m = [0, 0, 0]; for (let i = 0; i < nU; i++) for (let k = 0; k < 3; k++) m[k] += Q[(r * n + i) * 3 + k] / nU; Q.push(...m); }; end(0); end(rows - 1); for (let i = 0; i < nU; i++) I.push(Z, i + 1, i, Z + 1, (rows - 1) * n + i, (rows - 1) * n + i + 1);
  let vol = 0; const c = Q.slice(Z * 3, Z * 3 + 3), q = (a, k) => Q[a * 3 + k] - c[k]; for (let t = 0; t < I.length; t += 3) { const [a, b, d] = [I[t], I[t + 1], I[t + 2]]; vol += q(a, 0) * (q(b, 1) * q(d, 2) - q(b, 2) * q(d, 1)) - q(a, 1) * (q(b, 0) * q(d, 2) - q(b, 2) * q(d, 0)) + q(a, 2) * (q(b, 0) * q(d, 1) - q(b, 1) * q(d, 0)); }
  if (vol < 0) for (let t = 0; t < I.length; t += 3) { const x = I[t]; I[t] = I[t + 1]; I[t + 1] = x; }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); f.setIndex(I); f.computeVertexNormals(); f.userData._closed = true;
  const m = new THREE.Mesh(f, new THREE.MeshPhysicalMaterial({color: blood ? 0x5a0c14 : 0xd9cf9c, roughness: 0.4})); m.userData.cutKind = blood ? ['organ', 0x6a0f18, 0x2c0408] : ['organ', 0xd6cda0, 0xc9be8c]; m.raycast = () => {}; return m;
}
// a molar pregnancy: the womb is packed with sacs of fluid. The case draws some forty of them; here the cut itself is filled, as one body
function sacs(fr) {
  let h = 7; const rnd = () => (h = (h * 16807) % 2147483647) / 2147483647, L = [], P = [], I = [], ball = new THREE.IcosahedronGeometry(1, 2), B = ball.attributes.position, K = new Map(), id = []; const V = []; for (let i = 0; i < B.count; i++) { const k = [B.getX(i), B.getY(i), B.getZ(i)].map(v => v.toFixed(3)).join(); if (!K.has(k)) { K.set(k, V.length / 3); V.push(B.getX(i), B.getY(i), B.getZ(i)); } id.push(K.get(k)); } ball.dispose();
  for (let n = 0; n < 2600 && L.length < 170; n++) { const ph = Math.acos(1 - 2 * rnd()), s = rnd() < 0.5 ? -1 : 1, w = C.wallPt(fr, new THREE.Vector3(0, -Math.cos(ph), Math.sin(ph) * s), 1.1), m = C.wallPt(fr, new THREE.Vector3(0, -Math.cos(ph), -Math.sin(ph) * s), 1.1), q = w.lerp(m, rnd() * 0.5), r = 0.28 + 0.5 * rnd() * rnd() + (n < 300 ? 0.22 : 0); q.x = (rnd() - 0.5) * 0.3; if (L.every(o => o.q.distanceTo(q) > (o.r + r) * 0.94)) L.push({q, r}); }
  for (const o of L) { const b = P.length / 3; for (let i = 0; i < V.length; i += 3) P.push(o.q.x + V[i] * o.r, o.q.y + V[i + 1] * o.r, o.q.z + V[i + 2] * o.r); for (const k of id) I.push(b + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.userData._closed = true; const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({color: 0xdfe6e4, roughness: 0.25})); m.userData.cutKind = ['organ', 0xd9e2dd, 0xaebfc0]; m.userData.capV = 2; m.raycast = () => {}; return m;
}
// how the parts look on the cut: a finding in its own color, a sick part in the color the case gives it
const dark = h => new THREE.Color(h).multiplyScalar(0.55).getHex();
const LOOK = {breast: ['fat', 0xe8c77a, 0xd9a58c], gland2: ['lob', 0xd08a86, 0x9c4f52], scrotum: ['organ', 0xb9766a, 0x7f443f], testis: ['organ', 0xdcb478, 0xa87c4a], cord: ['organ', 0xc98d7c, 0x8a4a44], tunica: ['organ', 0xdfe6da, 0xb9c6b4]};
// findings by their name (first match): what the inside of each really looks like
const FIND = [[/ascites|subchorionic fluid/i, 0xd8cf9a], [/blood|hemat|clot|hemorr|ruptured|tear|products of|twisted/i, 0x6a0f18], [/absc|pus/i, 0xd2c054], [/inverted uter/i, 0xc47a7e, 'myo'], [/testis in/i, 0xdcb478], [/dermoid/i, 0xd8b04e], [/chocolate/i, 0x4a2417], [/scar|plaque|foreskin|teeth|calcium|IUD/i, 0xe6ddd2], [/gland|polyp|urethral opening/i, 0xd39a92], [/villi|cyst|follicle|sac|membranes/i, 0xc9cfae], [/ectopic/i, 0x8a3038], [/fibroid|leiomyo|myoma|adenoma/i, 0xdcae9c], [/bowel/i, 0xa85a58], [/./, 0x8f5474]];
function kind(m) {
  if (m.userData.cutKind) return m.userData.cutKind; const p = m.userData.p, id = m.userData.part;
  if (p && p.c === 'ov') { const o = p.ov || {}, t = p.n + ' ' + o.t, h = (FIND.find(f => f[0].test(t)) || FIND[FIND.length - 1]); return [h[2] || 'organ', h[1], dark(h[1])]; }
  if (id === 'gravid') return ['myo', 0xc47a7e, 0x7a2a34]; if (id === 'placenta') return ['organ', 0x84262c, 0x4a0f18]; if (id === 'clot') return ['organ', 0x3a0710, 0x1c0206];
  const k = p && (LOOK[p.c] || window.CutCap?.look(p.c)), t = m.material.userData.tint?.value; if (k && t && t.w > 0.05 && k[0] !== 'bone') { const a = new THREE.Color(k[1]).lerp(new THREE.Color(t.x, t.y, t.z), Math.min(0.75, t.w)); return [k[0], a.getHex(), new THREE.Color(k[2]).lerp(new THREE.Color(t.x, t.y, t.z).multiplyScalar(0.6), Math.min(0.75, t.w)).getHex()]; }
  return p && LOOK[p.c] || null;
}
window.__CUTCAP = {kind};
function solid(q) {
  const w = was, PG = C.pregGroup(), pr = PG && PG.g.visible, geo = (m, g) => { if (!m || g === m.geometry) return; if (!w.geo.has(m)) w.geo.set(m, m.geometry); m.geometry = g; window.CutCap?.forget(m); };      // forget: the painted face is made from the shape, so a new shape needs a new face
  const L = [...S.parts.filter(p => p.id !== 'fetus').map(p => p.mesh), ...S.lines.map(l => l.mesh), ...S.ov]; if (pr) L.push(PG.wall, PG.plac, PG.plac2, PG.clot, PG.cord, PG.ring);
  for (const id of ['FMA3784', 'mons', 'scrotum', 'eus_m']) { const m = S.byId[id]?.mesh; if (m) geo(m, closed(m.geometry)); }
  if (pr) for (const m of [PG.plac, PG.plac2, PG.clot]) if (m.visible) geo(m, outward(m.geometry));
  if (q.z === 'breast' && S.sex !== 'M') for (const p of S.parts) if (/^breast_/.test(p.id) && p.mesh) geo(p.mesh, seat(p.mesh.geometry));
  for (const o of L) o?.traverse?.(x => { const m = x.isMesh && x.material; if (!m || Array.isArray(m) || w.mats.has(m) || x.userData.cutcap) return; const v = S.ov.includes(o); if (v && m.transparent && !/^(cyst|cysts|blood|grapes)$/.test(o.userData.ov?.t)) return;   // (a pocket of fluid or blood is a full body on the cut; a stream or a ring stays as it is)
    w.mats.set(m, [m.opacity, m.depthWrite, m.side, m.clippingPlanes, m.transparent]); m.opacity = 1; m.depthWrite = true; if (m.side !== THREE.FrontSide || (v && m.transparent)) { if (v) m.transparent = false; m.side = THREE.FrontSide; m.needsUpdate = true; } });
  for (const p of S.parts) { const t = p.mesh?.material.userData.tint?.value, x = t && t.w > 0.05 ? t.toArray().map(v => v.toFixed(2)).join() : ''; if (p.mesh && (p.mesh.userData._cutTint || '') !== x) { p.mesh.userData._cutTint = x; window.CutCap?.forget(p.mesh); } }
  const sk = S.byId.skin.mesh; sk.userData.capHole = S.sex === 'F' ? [-3.6, 60, 7.2, 3.6, 80, 99, 0, -1.5, 1, -97] : null;      // (core.js leaves the male parts of this skin out in the same box)
  for (const o of S.ov) if (o.userData.ov?.t === 'mass') o.traverse(x => { if (x.isMesh && !x.userData.cutcap) { x.userData.capV = 1; window.CutCap?.forget(x); } });      // a tumor or a cyst is painted over the organ it sits in, also when it is the bigger one
  if (pr && PG.memb.visible) { w.memb = PG.memb; PG.memb.visible = false; }      // (the thin sac between twins lies right in the plane)
  if (!pr) return; const fr = PG.fr, own1 = [C.PLANES[3]]; for (const m of [PG.wall, PG.plac, PG.plac2, PG.clot, PG.cord, PG.ring]) { m.material.clippingPlanes = own1; m.material.needsUpdate = true; }
  geo(sk, bulge(sk.geometry, fr, 2.6)); for (const p of S.parts) if (p.layer === 'wall' && p.mesh) geo(p.mesh, bulge(p.mesh.geometry, fr, 0.9)); w.extra = room(PG.wall.geometry, !!S.preg?.pp || !!S.preg?.mole); for (const m of [PG.wall, w.extra]) { m.userData.capV = 3000; window.CutCap?.forget(m); }      // painted over the liver and the stomach, which this body still has in the place of the big womb
  w.extra.material.clippingPlanes = own1; C.get().root.add(w.extra); if (S.preg?.mole) { w.sacs = sacs(fr); w.sacs.material.clippingPlanes = own1; C.get().root.add(w.sacs); }
}
function loose() {
  const w = was; for (const [m, g] of w.geo) { if (!FIX.has(w.geo.get(m)) || m.geometry !== FIX.get(g)) m.geometry.dispose(); m.geometry = g; window.CutCap?.forget(m); } for (const [m, [o, d, s, c, t]] of w.mats) { m.opacity = o; m.depthWrite = d; m.clippingPlanes = c; m.transparent = t; if (m.side !== s) m.side = s; m.needsUpdate = true; }
  if (w.memb) w.memb.visible = true;
  if (w.sacs) { C.get().root.remove(w.sacs); w.sacs.geometry.dispose(); w.sacs.material.dispose(); }
  S.byId.skin.mesh.userData.capHole = null; if (w.extra) { C.get().root.remove(w.extra); w.extra.geometry.dispose(); w.extra.material.dispose(); }
}
export function on(c, UI) {
  const q = plan(c); if (!q) return; if (was) off(UI);
  was = {layer: {...S.layer}, cut: S.cut, hide: S.viewHide, geo: new Map(), mats: new Map(), extra: null}; C.setFocus(null);
  for (const [k] of C.LAYERS) if (!/^(nerves|nodes)$/.test(k)) S.layer[k] = true; S.viewHide = q.z === 'preg' ? new Set(['urachus', 'mul_L', 'mul_R', 'FMA14543nsn', 'FMA7208', 'FMA7207', 'FMA14542'].concat(S.preg?.week > 24 ? ['FMA7197', 'FMA7196'] : [])) : null; C.setSkin(2);
  // the point: the part itself, or the finding in it (a tumor, a cyst, an abscess) when that is what the plane should meet
  const o = q.id && mesh(q.id), m = o && mid(o), p = m ? m.c.clone() : new THREE.Vector3(0, 82, 8); let best = null;
  for (const v of S.ov) { const t = v.userData.ov?.t; if (!/^(mass|cyst|cysts|grapes)$/.test(t) && !(t === 'tube' && OWN[c.id])) continue; const b = mid(v); if (!b || (m && b.c.distanceTo(p) > (c.id === 'inversion' || OWN[c.id] ? 20 : 8))) continue; const r = b.s.length(); if (!best || r > best.r) best = {r, t, o: v, c: b.c, s: b.s, n: v.userData.ov.n2 || v.userData.ov.n}; }
  let ax = 'y', dir = [0, 0.9, 0.52], d = 46, t = null, k = 1; const z = q.z, P = p.clone();
  if (best && (z !== 'mid' && z !== 'preg' || Math.abs(best.c.x) < 2.6 || best.s.x / 2 > Math.abs(best.c.x))) { if (z === 'mid' || z === 'preg') { if (Math.abs(best.c.x) > best.s.x * 0.4) P.x = best.c.x * 0.6; else P.x = 0; } else P.copy(best.c); } else if (z === 'mid' || z === 'preg') P.x = 0;
  if (z === 'mid') { ax = 'x'; dir = [-1, 0.17, 0.33]; const tip = q.id === 'FMA18247', pen = q.id === 'FMA19667'; d = tip ? 27 : 36; t = tip ? [P.x, p.y + 4, p.z - 3.5] : [P.x, Math.min(82, (p.y + 82) / 2) - (pen ? 2 : 0), pen ? 11.5 : 8.5]; P.x = OWN[c.id]?.[2] ?? (Math.abs(P.x) < 0.3 ? -0.02 : P.x); }
  else if (z === 'preg') { ax = 'x'; dir = [-1, 0.1, 0.3]; const big = Math.max(0, Math.min(1, ((C.pregGroup().fr?.H || 30) - 9) / 16)); d = 38 + 22 * big; t = [0, 82 + big * (8 + Math.max(-3, Math.min(11, (p.y - 92) * 0.55))), 9]; P.x = Math.abs(P.x) < 0.3 ? -0.02 : P.x; }
  else if (z === 'level') { if (OWN[c.id]?.[2]) P.y = OWN[c.id][2]; t = [P.x * 0.2, P.y, 8]; }
  else if (z === 'liver') { t = [-2, P.y, 8]; d = 52; }
  else if (z === 'breast') { ax = 'x'; const s = P.x < 0 ? -1 : 1; k = s; const nip = S.byId['nipple_' + (s < 0 ? 'R' : 'L')]?.mesh, b = nip && mid(nip); if (b) P.x = best ? b.c.x + Math.max(-1.2, Math.min(1.2, best.c.x - b.c.x)) : b.c.x; S.viewHide = new Set(S.parts.filter(x => { if (!x.mesh || x.sex !== 'F') return false; const b = mid(x.mesh); return b && b.c.x * s < -2 && b.c.z > 17 && b.c.y > 112; }).map(x => x.id));   /* near the nipple the cut shows the breast sitting on the chest wall */ dir = [s, 0.12, 0.5]; d = 34; t = [P.x, P.y, P.z - 1]; }
  else if (z === 'balls') { ax = 'z'; dir = [0, 0.16, 1]; d = 30; const b = mesh('FMA7211'), e = mesh('FMA7212'), B = b && mid(b), E = e && mid(e); if (!best && B) P.z = q.id === 'FMA7212' && E ? E.c.z : q.id === 'FMA7211' || !E ? B.c.z : (B.c.z + E.c.z) / 2; t = [0, (B ? B.c.y : P.y) + 3, P.z]; }
  else if (z === 'shaft') { const b = mesh('FMA18247'), g = b && mid(b); P.y = best ? best.c.y : g ? g.c.y + g.s.y * 0.5 + 1.2 : P.y; if (g) { P.x = g.c.x; P.z = g.c.z; } t = [P.x, P.y, P.z - 2]; d = 22; dir = [0, 0.86, 0.6]; }
  else { ax = 'z'; dir = [0, 0.1, 1]; d = 30; t = [0, P.y + 3, P.z]; }
  // keep the side away from the viewer
  const N = ax === 'x' ? new THREE.Vector3(dir[0] < 0 ? 1 : -1, 0, 0) : ax === 'y' ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 0, -1), at = P[ax]; C.PLANES[3].set(N, -N.dot(P)); C.setCut(3); C.applyLayers(); if (z === 'breast') for (const l of S.lines) if (l.k.startsWith('coop_' + (k < 0 ? 'L' : 'R'))) l.mesh.visible = false; solid(q); window.CutCap?.set(true);
  const a = C.get().camera.aspect || 1.6, kd = a < 1.25 ? Math.min(1.7, Math.pow(1.25 / a, 0.75)) : 1, v = new THREE.Vector3(...dir).normalize().multiplyScalar(d * kd); was.cam = [t, v]; frame();
  const n = best && typeof best.n === 'string' ? best.n.split(/:\s/)[0] : null, title = OWN[c.id]?.[3] || n || (q.id && S.preg?.pp && /^(gravid|uterus)$/.test(q.id) ? 'Womb after the birth' : NAME[q.id] ? NAME[q.id].replace(/^./, x => x.toUpperCase()) : SHORT[q.id] ? SHORT[q.id].replace(/^./, x => x.toUpperCase()) : String(S.byId[q.id]?.n || S.lineK[q.id]?.n || 'The problem').replace(/\s*\([^)]*\)/g, '')), W = best && n ? best.c.clone() : z === 'shaft' ? P.clone() : p.clone(); W[ax] = at; const bag = best && n && m && best.t === 'cyst' && best.c.distanceTo(p) < best.s.length() * 0.2; if (bag) W.y -= best.s.y * 0.38;      // fluid all around a part: name the fluid, not the part in it
 
  own = own || {test: x => own.set.has(x.toLowerCase()), set: new Set(S.parts.filter(x => x.c === 'muscle').map(x => x.n.toLowerCase()))};
  const PG = C.pregGroup(), more = PG && PG.g.visible ? [...(/^(gravid|uterus)$/.test(q.id) && !n ? [] : [['Womb wall (muscle)', PG.wall, 'uterus']]), ...(q.id === 'placenta' ? [] : [['Placenta', PG.plac, 'organ']])].map(([x, y, w]) => ({n: x, mesh: y, c: w})) : [];
  const eye = new THREE.Vector3(t[0] + v.x, t[1] + v.y, t[2] + v.z), kids = PG && PG.g.visible ? [PG.fet, PG.fet2].filter(x => x.visible) : [], ray = new THREE.Raycaster(), hid = a => { if (!kids.length) return false; const e = new THREE.Vector3(...a), u = e.clone().sub(eye), l = u.length(); ray.set(eye, u.divideScalar(l)); return ray.intersectObjects(kids, false).some(h => h.distance < l - 0.4); };   // no name for what lies behind the baby
  window.CutStep?.show({id: c.id, nopic: true, mw: true, hid, ax, at, p: [W.x, W.y, W.z], R: z === 'preg' ? 18 : /mid|level|liver/.test(z) ? 12 : 9, marks: [[brief(title), W, bag ? null : n ? solidOf(best.o) : o, n ? 4 : z === 'shaft' ? 3 : q.id === 'gravid' ? 40 : 6, n ? 1 : 0], ...(z === 'preg' && PG.fet.visible && q.id !== 'fetus' ? [['Baby', mid(PG.fet).c]] : [])], parts: () => S.parts.filter(x => x.id !== 'fetus').map(x => SHORT[x.id.replace(/_[LR]$/, '')] ? {n: (/_[LR]$/.test(x.id) ? (x.id.endsWith('L') ? 'Left ' : 'Right ') : '') + SHORT[x.id.replace(/_[LR]$/, '')], mesh: x.mesh, c: x.c} : x).concat(more), onnames: () => UI.cutLabels?.(window.CutStep.names())});
  UI.cutLabels?.(window.CutStep ? window.CutStep.names() : []);
  window.CutMuscle?.show({unpack: () => import('./meshpack.js?v=1112'), root: C.get().root, ax, at, own, clip: C.CLIP}).catch(e => console.warn('muscles', e));
}
// On a phone the step bar lies over the top of the picture: the body is then centered in what is left below it. (also called by timeline.js once the bar is filled)
export function frame() {
  if (!was?.cam) return; const [t, v] = was.cam, st = document.getElementById('stage')?.getBoundingClientRect(), b = document.getElementById('tlbar')?.getBoundingClientRect(); let f = 0;
  if (st && b && b.width > st.width * 0.7 && b.top < st.top + st.height * 0.2) f = Math.min(0.55, Math.max(0, b.bottom - st.top) / st.height);
  const cam = C.get().camera, k = f > 0.12 ? Math.min(1.5, 1 / (1 - f * 0.75)) : 1, w = v.clone().multiplyScalar(k), h = 2 * w.length() * Math.tan(cam.fov * Math.PI / 360), r = new THREE.Vector3(0, 1, 0).cross(w).normalize(), u = w.clone().cross(r).normalize().multiplyScalar(f > 0.12 ? h * f / 2 : 0), T = [t[0] + u.x, t[1] + u.y, t[2] + u.z];
  C.flyTo(T, [T[0] + w.x, T[1] + w.y, T[2] + w.z]);
}
export function off(UI) {
  if (!was) return; loose(); const w = was; was = null; window.CutStep?.off(); window.CutMuscle?.hide(); Object.assign(S.layer, w.layer); S.viewHide = w.hide; C.setSkin(UI.skin || 0); Object.assign(S.layer, w.layer); C.setCut(w.cut === 3 ? 0 : w.cut || 0); C.applyLayers(); UI.cutLabels?.(null);
}
