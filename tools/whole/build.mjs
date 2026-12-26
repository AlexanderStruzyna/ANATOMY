// Builds the detailed whole-body model of the whole-patient simulator: whole/body.mpk + whole/body.json.
//   cd tools && npm i meshoptimizer@1.3.0 && node whole/build.mjs
// Every part comes from the other simulators' BodyParts3D models, which share one body (cm, y up, z forward, +x = the
// patient's left). The lung and heart simulators keep their models around their own centers and are moved back here.
// body.json = {parts:[{id, n, c, v, t, lo, hi}], lines:{key:{n, a|v, r, p}}, cord:[[x,y,z]...]}
import {MeshoptSimplifier as S} from 'meshoptimizer';
import {execFileSync} from 'child_process';
import fs from 'fs'; import os from 'os'; import path from 'path'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url)), root = path.join(here, '../..');
await S.ready;
const rd = (sim, bin) => {
  const meta = JSON.parse(fs.readFileSync(path.join(root, sim, 'meta.json'))), arr = Array.isArray(meta), list = arr ? meta : meta.parts;
  const b = fs.readFileSync(path.join(root, sim, bin)), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), lay2 = arr && 'w' in meta[0], al = x => lay2 ? (x + 3) & ~3 : x, out = []; let off = 0;
  for (const m of list) {
    const q = new Uint16Array(ab.slice(off, off + m.v * 6)); off = al(off + m.v * 6); const w = m.w ? 12 : 6;
    const ix = Uint32Array.from(m.w ? new Uint32Array(ab.slice(off, off + m.t * w)) : new Uint16Array(ab.slice(off, off + m.t * w))); off = al(off + m.t * w);
    if (m.a) { off += m.v * m.a; if (lay2) off = al(off); else if (off % 2) off++; }
    const pos = new Float32Array(m.v * 3); for (let i = 0; i < m.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = m.lo[k] + q[i * 3 + k] * (m.hi[k] - m.lo[k]) / 65535;
    out.push({...m, pos, idx: ix});
  }
  if (off !== b.length) throw new Error(sim + ' meta does not match bin ' + off + ' ' + b.length);
  return out;
};
const V = rd('vascular', 'vasc.bin'), N = rd('nervous-system', 'ns.bin'), P = rd('reproductive', 'repro.bin'), L = rd('lungs', 'lungs.bin'), H = rd('heart', 'heart.bin'), D = rd('digestive', 'gi.bin'), R = rd('renal', 'renal.bin');
const by = (A, re, c) => A.filter(p => re.test(p.n) && (!c || c.test(p.c)));
const one = (A, re) => { const r = by(A, re); if (!r.length) throw new Error('missing ' + re); return r[0]; };
const shift = (A, a, b) => { const d = [0, 1, 2].map(k => ((b.lo[k] - a.lo[k]) + (b.hi[k] - a.hi[k])) / 2); for (const p of A) { for (let i = 0; i < p.pos.length; i++) p.pos[i] += d[i % 3]; p.lo = p.lo.map((x, k) => x + d[k]); p.hi = p.hi.map((x, k) => x + d[k]); } console.log('shift', d.map(x => x.toFixed(2)).join()); };
shift(L, one(L, /^Heart$/), one(V, /^Heart$/)); shift(H, one(H, /^Ascending aorta$/), one(V, /^Ascending aorta$/));
const cx = p => (p.lo[0] + p.hi[0]) / 2, cy = p => (p.lo[1] + p.hi[1]) / 2;
const bone = N.filter(p => p.c === 'bone' || p.c === 'cartilage'), mus = N.filter(p => (p.c === 'muscle' || p.c === 'connective') && !/^Diaphragm$/.test(p.n));
const side = (p, s) => s === 'R' ? /\bright\b/i.test(p.n) || (!/\bleft\b/i.test(p.n) && cx(p) < 0) : /\bleft\b/i.test(p.n) || (!/\bright\b/i.test(p.n) && cx(p) >= 0);
const B = (re, s) => bone.filter(p => re.test(p.n) && (!s || side(p, s)));
const hand = /carp|phalanx of (right|left) .*(finger|thumb)|scaphoid|lunate|triquetral|pisiform|trapez|capitate|hamate/i, foot = /tarsal|toe|talus|calcaneus|navicular|cuneiform|cuboid|sesamoid/i;
const mArm = p => Math.abs(cx(p)) > 15.5 && cy(p) > 62 && cy(p) < 133 && p.hi[1] < 137, mLeg = p => p.hi[1] < 96 && cy(p) < 80 && !/levator ani|coccyg|perine|sphincter|obturator|piriformis|gemellus|iliacus|psoas/i.test(p.n), mHead = p => p.lo[1] > 133 && Math.abs(cx(p)) < 12;
// the triangles of a part whose centre x passes f (to give each lung its own airways and vessels)
const cutX = (p, f) => { const ix = []; for (let i = 0; i < p.idx.length; i += 3) { const a = p.idx[i], b = p.idx[i + 1], c = p.idx[i + 2]; if (f((p.pos[a * 3] + p.pos[b * 3] + p.pos[c * 3]) / 3)) ix.push(a, b, c); } return {...p, idx: Uint32Array.from(ix)}; };
const G = [
  ['skin', 'Skin', 'skin', V.filter(p => p.c === 'skin'), 52000],
  ['mHead', 'Muscles of the head and neck', 'muscle', mus.filter(mHead), 16000],
  ['mTorso', 'Muscles of the trunk', 'muscle', mus.filter(p => !mHead(p) && !mArm(p) && !mLeg(p)), 46000],
  ['mArmR', 'Muscles of the right arm', 'muscle', mus.filter(p => mArm(p) && cx(p) < 0), 13000], ['mArmL', 'Muscles of the left arm', 'muscle', mus.filter(p => mArm(p) && cx(p) > 0), 13000],
  ['mLegR', 'Muscles of the right leg', 'muscle', mus.filter(p => mLeg(p) && cx(p) < 0), 20000], ['mLegL', 'Muscles of the left leg', 'muscle', mus.filter(p => mLeg(p) && cx(p) > 0), 20000],
  ['cranium', 'Skull (cranial vault and base)', 'bone', B(/frontal|occipital|sphenoid|temporal bone|ethmoid|parietal/i), 14000],
  ['face', 'Facial bones', 'bone', B(/zygomatic|lacrimal|nasal bone|maxilla|palatine|concha|vomer|upper .*(incisor|canine|molar)|nasal cartilage/i), 9000],
  ['mandible', 'Mandible', 'bone', B(/mandible|hyoid|lower .*(incisor|canine|molar)/i), 5000],
  ['cspine', 'Cervical spine', 'bone', B(/^atlas$|^axis$|cervical vertebra|disk of (axis|.*cervical)/i), 7000],
  ['tspine', 'Thoracic spine', 'bone', B(/thoracic vertebra/i), 10000],
  ['lspine', 'Lumbar spine', 'bone', B(/lumbar vertebra/i), 7000],
  ['sacrum', 'Sacrum and coccyx', 'bone', B(/sacrum|coccyx/i), 3000],
  ['sternum', 'Sternum', 'bone', B(/manubrium|body of sternum|xiphoid/i), 2400],
  ...['R', 'L'].flatMap(s => { const w = s === 'R' ? 'Right' : 'Left', l = w.toLowerCase(); return [
    ['ribs' + s, w + ' ribs', 'bone', B(/\brib$|costal cartilage/i, s), 11000],
    ['clav' + s, w + ' clavicle', 'bone', B(/clavicle/i, s), 1200], ['scap' + s, w + ' scapula', 'bone', B(/scapula/i, s), 2400],
    ['hip' + s, w + ' hip bone', 'bone', B(/hip bone/i, s), 4000], ['fem' + s, w + ' femur', 'bone', B(/femur/i, s), 3200],
    ['tib' + s, w + ' tibia', 'bone', B(/tibia/i, s), 2600], ['fib' + s, w + ' fibula', 'bone', B(/fibula/i, s), 1200], ['pat' + s, w + ' patella', 'bone', B(/patella/i, s), 400],
    ['foot' + s, w + ' foot', 'bone', B(foot, s), 5000], ['hum' + s, w + ' humerus', 'bone', B(/humerus/i, s), 2600],
    ['rad' + s, w + ' radius', 'bone', B(/radius/i, s), 1500], ['uln' + s, w + ' ulna', 'bone', B(/ulna/i, s), 1500], ['hand' + s, w + ' hand', 'bone', B(hand, s).concat(B(/metacarpal/i, s)), 5000],
  ]; }),
  ['cerebR', 'Right cerebral hemisphere', 'brain', N.filter(p => p.c === 'gyr' && /right/i.test(p.n)), 22000],
  ['cerebL', 'Left cerebral hemisphere', 'brain', N.filter(p => p.c === 'gyr' && !/right/i.test(p.n)), 22000],
  ['wm', 'White matter', 'brain', N.filter(p => p.c === 'wm' || p.c === 'deep'), 9000],
  ['cbl', 'Cerebellum', 'brain', by(N, /^Cerebellum$/), 7000], ['stem', 'Brainstem', 'stem', N.filter(p => p.c === 'bs'), 4500],
  ['vent', 'Lateral ventricles', 'csf', N.filter(p => p.c === 'vent'), 2400], ['eyes', 'Eyes', 'eye', by(N, /^Eyeball$/), 1200],
  ['larynx', 'Larynx', 'cart', by(N, /^Thyroid cartilage$/), 700], ['trachea', 'Trachea', 'air', by(L, /^Trachea$/), 3000],
  ...L.filter(p => p.c === 'lobe').map(p => [({'Right upper lobe': 'rul', 'Right middle lobe': 'rml', 'Right lower lobe': 'rll', 'Left upper lobe': 'lul', 'Left lower lobe': 'lll'})[p.n], p.n, 'lung', [p], 7000]),
  ['pleuraR', 'Right pleural space', 'pleura', by(L, /^Right pleural space$/), 3600], ['pleuraL', 'Left pleural space', 'pleura', by(L, /^Left pleural space$/), 3600],
  ['diaphragm', 'Diaphragm', 'diaph', by(L, /^Diaphragm$/), 6000],
  ['heart', 'Heart', 'heart', by(V, /^Heart$/), 16000], ['peri', 'Pericardium', 'peri', by(H, /^Pericardium/), 5000], ['coronary', 'Coronary arteries', 'cor', V.filter(p => p.c === 'cor'), 7000],
  ['art', 'Arteries', 'art', V.filter(p => p.c === 'ves' && !/vein|vena/i.test(p.n)), 24000], ['vein', 'Veins', 'vein', V.filter(p => p.c === 'ves' && /vein|vena/i.test(p.n)), 16000],
  ...[['pa', 'Pulmonary arteries', 'vein', V.filter(p => p.c === 'pa'), 9000], ['pv', 'Pulmonary veins', 'art', V.filter(p => p.c === 'pv'), 7000], ['bronchi', 'Bronchial tree', 'air', by(L, /^Bronchial tree$/), 15000]].flatMap(([id, n, c, src, max]) =>
    [['R', 'Right ', x => x < -2.4], ['M', '', x => x >= -2.4 && x <= 3], ['L', 'Left ', x => x > 3]].map(([sx, w, f]) => [id + sx, (w + n).replace(/^(\w+ )(\w)/, (m, a, b) => a + b.toLowerCase()), c, src.map(p => cutX(p, f)), Math.round(max * (sx === 'M' ? .3 : .45))])),
  ['liver', 'Liver', 'liver', by(D, /^Liver$/), 9000], ['gb', 'Gallbladder', 'gb', by(V, /^Gallbladder$/), 900], ['stomach', 'Stomach', 'gut', by(V, /^Stomach$/), 3000],
  ['spleen', 'Spleen', 'spleen', by(V, /^Spleen$/), 2400], ['pancreas', 'Pancreas', 'panc', by(V, /^Pancreas$/), 2400], ['eso', 'Esophagus', 'gut', by(V, /^Esophagus$/), 1200],
  ['kidR', 'Right kidney', 'kidney', by(R, /^Right kidney$/), 5000], ['kidL', 'Left kidney', 'kidney', by(R, /^Left kidney$/), 5000], ['adrenal', 'Adrenal glands', 'adr', by(R, /adrenal gland$/), 1600],
  ['ureter', 'Ureters', 'uro', by(R, /ureter$/), 1600], ['bladder', 'Urinary bladder', 'uro', by(R, /^Urinary bladder$/), 2200],
  ['bowel', 'Small intestine', 'bowel', by(V, /^(Jejunum|Ileum|Duodenum)$/), 14000], ['colon', 'Colon and rectum', 'colon', by(V, /^(Colon|Rectum|Appendix)$/), 10000],
  ['perit', 'Peritoneal cavity', 'perit', by(D, /^Peritoneal cavity$/), 5000],
  ['uterus', 'Uterus and ovaries', 'uterus', by(P, /^Uterus|ovary$|fallopian tube$/i), 5000], ['prostate', 'Prostate', 'pros', by(P, /^Prostate$/), 700], ['breast', 'Breasts', 'breast', by(P, /breast$/i), 5000],
];
// limb, neck and head vessels: tubes made from the centre lines of the vascular simulator, added to the artery and vein parts
const VS = JSON.parse(fs.readFileSync(path.join(root, 'vascular/vessels.json'))).v;
const tube = v => {
  const n = v.pts.length, K = 7, pos = [], idx = []; let up = [0, 0, 1];
  for (let i = 0; i < n; i++) { const a = v.pts[Math.max(0, i - 1)], b = v.pts[Math.min(n - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], tl = Math.hypot(...t) || 1; t.forEach((x, k) => t[k] = x / tl);
    let u = [up[1] * t[2] - up[2] * t[1], up[2] * t[0] - up[0] * t[2], up[0] * t[1] - up[1] * t[0]], ul = Math.hypot(...u); if (ul < .05) { up = [1, 0, 0]; u = [0, t[2], -t[1]]; ul = Math.hypot(...u) || 1; } u = u.map(x => x / ul); const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]; up = w;
    const r = Math.max(.07, v.r[i] * .95); for (let k = 0; k < K; k++) { const an = k / K * 6.2832, c = Math.cos(an) * r, s = Math.sin(an) * r; pos.push(v.pts[i][0] + u[0] * c + w[0] * s, v.pts[i][1] + u[1] * c + w[1] * s, v.pts[i][2] + u[2] * c + w[2] * s); } }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K; idx.push(a, b, a + K, b, b + K, a + K); }
  return {n: v.n, pos: Float32Array.from(pos), idx: Uint32Array.from(idx)};
};
const big = v => !v.mesh && v.r.reduce((x, y) => x + y, 0) / v.r.length > .085 && !/coronary|cardiac|pulmonary|bronchial/i.test(v.n);
const ta = VS.filter(v => v.kind === 'a' && big(v)).map(tube), tv = VS.filter(v => v.kind !== 'a' && big(v)).map(tube);
G.find(g => g[0] === 'art')[3].push(...ta); G.find(g => g[0] === 'vein')[3].push(...tv); G.find(g => g[0] === 'art')[4] = 60000; G.find(g => g[0] === 'vein')[4] = 52000; console.log('vessel tubes', ta.length, tv.length);
const parts = [], chunks = []; let tris = 0;
for (const [id, n, c, src, max] of G) {
  if (!src.length) throw new Error('no parts for ' + id);
  let nv = 0, ni = 0; for (const s of src) { nv += s.pos.length / 3; ni += s.idx.length; }
  const pos = new Float32Array(nv * 3), idx = new Uint32Array(ni); let a = 0, b = 0;
  for (const s of src) { pos.set(s.pos, a * 3); for (const i of s.idx) idx[b++] = i + a; a += s.pos.length / 3; }
  let ix = idx; if (ni > max * 3) ix = S.simplify(idx, pos, 3, max * 3, 0.02, [])[0];
  const map = new Map(), out = [], q = new Uint16Array(ix.length); for (let i = 0; i < ix.length; i++) { let k = map.get(ix[i]); if (k === undefined) { k = map.size; map.set(ix[i], k); out.push(pos[ix[i] * 3], pos[ix[i] * 3 + 1], pos[ix[i] * 3 + 2]); } q[i] = k; }
  if (map.size > 65535) throw new Error(id + ' too many vertices ' + map.size);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; out.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x); });
  const u = new Uint16Array(out.length); out.forEach((x, i) => { u[i] = Math.round((x - lo[i % 3]) / (hi[i % 3] - lo[i % 3] || 1) * 65535); });
  chunks.push(Buffer.from(u.buffer), Buffer.from(q.buffer)); const f = x => +x.toFixed(3); tris += q.length / 3;
  parts.push({id, n, c, v: map.size, t: q.length / 3, lo: lo.map(f), hi: hi.map(f)}); console.log(id.padEnd(9), String(src.length).padStart(3), 'parts', String(ni / 3).padStart(7), '->', String(q.length / 3).padStart(6), lo.map(x => x.toFixed(0)).join(), hi.map(x => x.toFixed(0)).join());
}
// centre lines kept for devices and flow (arterial line, central line, aortic balloon, tourniquet sites)
const keep = /^(asc|arch|desc|bct|(cca|sub|ax|brach|rad|uln|ica|cia|eia|cfa|sfa|pop|ata|pta|iju|ij|scv|axv|civ|eiv|cfv|fv|popv|bas|ceph)_[RL]|svc|ivc)$/;
const lines = {}; for (const v of VS) if (keep.test(v.k)) { const m = v.pts.length, st = Math.max(1, Math.floor(m / 16)), p = v.pts.filter((_, i) => i % st === 0 || i === m - 1).map(q => q.map(x => +x.toFixed(2))); lines[v.k] = {n: v.n, [v.kind === 'a' ? 'a' : 'v']: 1, r: +(v.r.reduce((x, y) => x + y, 0) / v.r.length).toFixed(2), p}; }
// spinal cord: a line through the canal, just behind each vertebral body
const vert = bone.filter(p => /vertebra$|^atlas$|^axis$/i.test(p.n)).sort((a, b) => cy(b) - cy(a)), cord = vert.filter(p => cy(p) > one(bone, /^First lumbar vertebra$/).lo[1]).map(p => [0, +cy(p).toFixed(2), +(p.lo[2] + (p.hi[2] - p.lo[2]) * .52).toFixed(2)]);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'whole-'));
fs.writeFileSync(path.join(tmp, 'body.bin'), Buffer.concat(chunks)); fs.writeFileSync(path.join(tmp, 'meta.json'), JSON.stringify({parts}));
console.log(execFileSync('node', [path.join(here, '../meshpack.mjs'), tmp, 'body.bin']).toString().trim());
fs.copyFileSync(path.join(tmp, 'body.mpk'), path.join(root, 'whole/body.mpk')); fs.writeFileSync(path.join(root, 'whole/body.json'), JSON.stringify({parts, lines, cord, len: Buffer.concat(chunks).length}));
console.log('triangles', tris, 'lines', Object.keys(lines).length, 'cord', cord.length);
