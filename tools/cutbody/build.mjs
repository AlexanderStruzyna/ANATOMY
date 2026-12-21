// Builds the light whole-body model behind "View in body" on the insertion cutaways: root cutbody.mpk + cutbody.json.
//   cd tools && npm i meshoptimizer@1.3.0 && node cutbody/build.mjs
// Parts come from the simulators' own BodyParts3D models (all in the same body coordinates: cm, y up, z forward,
// x to the patient's left), merged into a few groups and simplified. The trachea is moved over from the lung model.
// cutbody.json = {parts:[...pack layout 1...], lines:{vessel key:{a:1 artery | v:1 vein, p:[[x,y,z]...], r}}}.
import {MeshoptSimplifier as S} from 'meshoptimizer';
import {execFileSync} from 'child_process';
import fs from 'fs'; import os from 'os'; import path from 'path'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url)), root = path.join(here, '../..');
await S.ready;
const rd = (sim, bin) => {   // every part of a simulator's .bin as {id, n, c, pos, idx}
  const meta = JSON.parse(fs.readFileSync(path.join(root, sim, 'meta.json'))), arr = Array.isArray(meta), list = arr ? meta : meta.parts;
  const b = fs.readFileSync(path.join(root, sim, bin)), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), lay2 = arr && 'w' in meta[0], al = x => lay2 ? (x + 3) & ~3 : x, out = []; let off = 0;
  for (const m of list) {
    const q = new Uint16Array(ab.slice(off, off + m.v * 6)); off = al(off + m.v * 6); const w = m.w ? 12 : 6;
    const ix = Uint32Array.from(m.w ? new Uint32Array(ab.slice(off, off + m.t * w)) : new Uint16Array(ab.slice(off, off + m.t * w))); off = al(off + m.t * w);
    if (m.a) { off += m.v * m.a; if (lay2) off = al(off); else if (off % 2) off++; }
    const pos = new Float32Array(m.v * 3); for (let i = 0; i < m.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = m.lo[k] + q[i * 3 + k] * (m.hi[k] - m.lo[k]) / 65535;
    out.push({...m, pos, idx:ix});
  }
  if (off !== b.length) throw new Error(sim + ' meta does not match bin');
  return out;
};
const V = rd('vascular', 'vasc.bin'), N = rd('nervous-system', 'ns.bin'), P = rd('reproductive', 'repro.bin'), L = rd('lungs', 'lungs.bin');
const by = (A, re, c) => A.filter(p => re.test(p.n) && (!c || c.test(p.c)));
// lung model -> body coordinates, from the same larynx in both
{ const a = by(L, /^Thyroid cartilage/)[0], b = by(N, /^Thyroid cartilage$/)[0], d = [0, 1, 2].map(k => ((b.lo[k] - a.lo[k]) + (b.hi[k] - a.hi[k])) / 2);
  for (const p of L) for (let i = 0; i < p.pos.length; i++) p.pos[i] += d[i % 3]; }
const bone = V.filter(p => p.c === 'bone' || p.c === 'cart'), cx = p => (p.lo[0] + p.hi[0]) / 2, cy = p => (p.lo[1] + p.hi[1]) / 2;
const isRib = p => /\brib\b|stern|manubri|xiphoid|costal/i.test(p.n), isSpine = p => /vertebra|sacrum|coccyx|disk|axis|atlas/i.test(p.n) && !/rib/i.test(p.n), isGirdle = p => /clavicle|scapula/i.test(p.n);
const isArm = p => !isRib(p) && !isSpine(p) && !isGirdle(p) && Math.abs(cx(p)) > 12 && cy(p) > 65, isPelvis = p => /hip bone|ilium|pubi|ischi/i.test(p.n), rest = p => !isRib(p) && !isSpine(p) && !isGirdle(p) && !isArm(p) && !isPelvis(p);
const G = [   // id, name, class, parts, most triangles
  ['skin', 'Skin', 'skin', V.filter(p => p.c === 'skin'), 26000],
  ['skull', 'Skull and jaw', 'bone', bone.filter(p => rest(p) && cy(p) > 139), 9000],
  ['spine', 'Spine and sacrum', 'bone', bone.filter(isSpine), 9000],
  ['ribs', 'Ribs and sternum', 'rib', bone.filter(isRib), 8000],
  ['girdle', 'Clavicle and scapula', 'bone', bone.filter(isGirdle), 2600],
  ['pelvis', 'Pelvis (hip bones)', 'bone', bone.filter(isPelvis), 3200],
  ['arms', 'Arm and hand bones', 'bone', bone.filter(isArm), 7000],
  ['legs', 'Leg and foot bones', 'bone', bone.filter(p => rest(p) && cy(p) < 100), 8000],
  ['brain', 'Brain', 'brain', V.filter(p => p.c === 'brain'), 9000],
  ['vent', 'Lateral ventricles', 'csf', by(N, /lateral ventricle$/), 1800],
  ['larynx', 'Larynx (thyroid cartilage)', 'air', by(N, /^Thyroid cartilage$/), 700],
  ['trachea', 'Trachea and main bronchi', 'air', by(L, /^(Trachea|Bronchial tree)$/), 6000],
  ['eso', 'Esophagus', 'gut', by(V, /^Esophagus$/), 700],
  ['lungR', 'Right lung', 'lung', by(V, /^Right .* lobe$/, /lung/), 3000],
  ['lungL', 'Left lung', 'lung', by(V, /^Left .* lobe$/, /lung/), 2600],
  ['heart', 'Heart', 'heart', V.filter(p => p.c === 'heart'), 5000],
  ['liver', 'Liver', 'liver', by(V, /^Liver$/), 2600],
  ['gb', 'Gallbladder', 'gb', by(V, /^Gallbladder$/), 600],
  ['stomach', 'Stomach', 'gut', by(V, /^Stomach$/), 1400],
  ['pancreas', 'Pancreas', 'panc', by(V, /^Pancreas$/), 1000],
  ['spleen', 'Spleen', 'spleen', by(V, /^Spleen$/), 700],
  ['bowel', 'Small bowel', 'bowel', by(V, /^(Jejunum|Ileum|Duodenum)$/), 6000],
  ['colon', 'Colon and rectum', 'bowel', by(V, /^(Colon|Rectum)$/), 4500],
  ['kidR', 'Right kidney', 'kidney', by(V, /^Right kidney$/), 1200],
  ['kidL', 'Left kidney', 'kidney', by(V, /^Left kidney$/), 1200],
  ['ureter', 'Ureters', 'uro', by(P, /ureter$/), 900],
  ['bladder', 'Urinary bladder', 'uro', by(V, /^Urinary bladder$/), 900],
  ['prostate', 'Prostate', 'pros', by(P, /^Prostate$/), 500],
  ['urethra', 'Urethra', 'uro', by(P, /^Urethra \(male\)$/), 500],
  ['uterus', 'Uterus', 'uterus', by(P, /^(Uterus|Cervix)/), 2400],
  ['tubes', 'Fallopian tubes and ovaries', 'ovary', by(P, /fallopian tube$|ovary$/), 1800],
  ['vagina', 'Vagina', 'vagina', by(P, /^Vagina$/), 1200],
];
// only the windpipe and the main bronchi: the small branches would hide the path of the devices
for (const p of L) if (/^Bronchial tree$/.test(p.n)) { const ok = i => p.pos[i * 3 + 1] > 125.5 && Math.abs(p.pos[i * 3]) < 5.5, ix = []; for (let i = 0; i < p.idx.length; i += 3) if (ok(p.idx[i]) && ok(p.idx[i + 1]) && ok(p.idx[i + 2])) ix.push(p.idx[i], p.idx[i + 1], p.idx[i + 2]); p.idx = Uint32Array.from(ix); }
const parts = [], chunks = []; let tris = 0;
for (const [id, n, c, src, max] of G) {
  if (!src.length) throw new Error('no parts for ' + id);
  let nv = 0, ni = 0; for (const s of src) { nv += s.pos.length / 3; ni += s.idx.length; }
  const pos = new Float32Array(nv * 3), idx = new Uint32Array(ni); let a = 0, b = 0;
  for (const s of src) { pos.set(s.pos, a * 3); for (const i of s.idx) idx[b++] = i + a; a += s.pos.length / 3; }
  let ix = idx; if (ni > max * 3) ix = S.simplify(idx, pos, 3, max * 3, 0.05, [])[0];
  const map = new Map(), out = [], q = new Uint16Array(ix.length); for (let i = 0; i < ix.length; i++) { let k = map.get(ix[i]); if (k === undefined) { k = map.size; map.set(ix[i], k); out.push(pos[ix[i] * 3], pos[ix[i] * 3 + 1], pos[ix[i] * 3 + 2]); } q[i] = k; }
  if (map.size > 65535) throw new Error(id + ' too many vertices');
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; out.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x); });
  const u = new Uint16Array(out.length); out.forEach((x, i) => { u[i] = Math.round((x - lo[i % 3]) / (hi[i % 3] - lo[i % 3] || 1) * 65535); });
  chunks.push(Buffer.from(u.buffer), Buffer.from(q.buffer)); const f = x => +x.toFixed(3); tris += q.length / 3;
  parts.push({id, n, c, v:map.size, t:q.length / 3, lo:lo.map(f), hi:hi.map(f)}); console.log(id.padEnd(9), src.length, 'parts', ni / 3, '->', q.length / 3, lo.map(x => x.toFixed(0)).join(), hi.map(x => x.toFixed(0)).join());
}
// vessel centre lines (drawn as tubes in the browser)
const VS = JSON.parse(fs.readFileSync(path.join(root, 'vascular/vessels.json'))).v;
const keep = /^(asc|arch|desc|bct|(cca|sub|vert|ax|brach|rad|uln|ica|cia|eia|cfa|sfa|pop|ra|bcv|iju|ij|scv|axv|bas|ceph|brv|rv|civ|eiv|cfv|fv|popv|ptv|pta|ata)_[RL]|svc|ivc|sss|pv|smv|splv)$/;
const lines = {}; for (const v of VS) if (keep.test(v.k)) { const m = v.pts.length, st = Math.max(1, Math.floor(m / 14)), p = v.pts.filter((_, i) => i % st === 0 || i === m - 1).map(q => q.map(x => +x.toFixed(2))); lines[v.k] = {n:v.n, [v.kind === 'a' ? 'a' : 'v']:1, r:+(v.r.reduce((x, y) => x + y, 0) / v.r.length).toFixed(2), p}; }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cutbody-'));
fs.writeFileSync(path.join(tmp, 'cutbody.bin'), Buffer.concat(chunks)); fs.writeFileSync(path.join(tmp, 'meta.json'), JSON.stringify({parts}));
console.log(execFileSync('node', [path.join(here, '../meshpack.mjs'), tmp, 'cutbody.bin']).toString().trim());
fs.copyFileSync(path.join(tmp, 'cutbody.mpk'), path.join(root, 'cutbody.mpk')); fs.writeFileSync(path.join(root, 'cutbody.json'), JSON.stringify({parts, lines}));
console.log('triangles', tris, 'vessels', Object.keys(lines).length, Object.keys(lines).join(' '));
