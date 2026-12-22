// Builds the models of the Surgery simulator: surgery/<pack>.mpk + surgery/parts.json + surgery/lines.json.
//   cd tools && npm i meshoptimizer@1.3.0 && node surgery/build.mjs
// Every part comes from the other simulators' models (BodyParts3D body coordinates: cm, y up, z forward, x to the
// patient's left). The heart and lung simulators use their own origin, so their parts are moved back by OFF.
// parts.json = {pack:[pack layout 1 entries: id, n name, c tissue, v, t, lo, hi]}; an operation loads only its packs.
import {MeshoptSimplifier as S} from 'meshoptimizer';
import {execFileSync} from 'child_process';
import fs from 'fs'; import os from 'os'; import path from 'path'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url)), root = path.join(here, '../..'), out = path.join(root, 'surgery');
await S.ready;
const OFF = {heart:[2, 123.7, 12.2], lungs:[0, 124, 10.6]};
const rd = (sim, bin) => {
  const meta = JSON.parse(fs.readFileSync(path.join(root, sim, 'meta.json'))), arr = Array.isArray(meta), list = arr ? meta : meta.parts;
  const b = fs.readFileSync(path.join(root, sim, bin)), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), lay2 = arr && 'w' in meta[0], al = x => lay2 ? (x + 3) & ~3 : x, res = []; let off = 0; const o = OFF[sim] || [0, 0, 0];
  for (const m of list) {
    const q = new Uint16Array(ab.slice(off, off + m.v * 6)); off = al(off + m.v * 6); const w = m.w ? 12 : 6;
    const ix = Uint32Array.from(m.w ? new Uint32Array(ab.slice(off, off + m.t * w)) : new Uint16Array(ab.slice(off, off + m.t * w))); off = al(off + m.t * w);
    if (m.a) { off += m.v * m.a; if (lay2) off = al(off); else if (off % 2) off++; }
    const pos = new Float32Array(m.v * 3); for (let i = 0; i < m.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = o[k] + m.lo[k] + q[i * 3 + k] * (m.hi[k] - m.lo[k]) / 65535;
    res.push({n:m.n, c:m.c, sex:m.sex, g:m.g, id:m.id, pos, idx:ix, t:m.t});
  }
  if (off !== b.length) throw new Error(sim + ' meta does not match bin');
  return res;
};
const SRC = {D:rd('digestive', 'gi.bin'), K:rd('renal', 'renal.bin'), M:rd('musculoskeletal', 'body.bin'), P:rd('reproductive', 'repro.bin'), E:rd('endocrine', 'endo.bin'), H:rd('heart', 'heart.bin'), L:rd('lungs', 'lungs.bin'), N:rd('nervous-system', 'ns.bin'), V:rd('vascular', 'vasc.bin')};
// [source, name regex, tissue in the Surgery simulator, share of triangles kept, new name (or null), extra filter]
const PACKS = {
  skin: [['V', /^Skin$/, 'skin', .6]],
  belly: [
    ['D', /^(Stomach)$/, 'stomach', 1], ['D', /^Duodenum$/, 'bowel', 1], ['D', /^(Jejunum|Ileum|Appendix)$/, 'bowel', 1], ['D', /^Colon$/, 'colon', 1], ['D', /^Rectum/, 'colon', 1, 'Rectum'],
    ['D', /^Liver$/, 'liver', 1], ['D', /^Gallbladder$/, 'gb', 1], ['D', /^Pancreas$/, 'panc', 1], ['D', /^Main pancreatic duct$/, 'duct', .6], ['D', /^Spleen$/, 'spleen', 1], ['D', /^Esophagus$/, 'eso', 1], ['L', /^Diaphragm$/, 'diaph', .3],
    ['K', /^(Right|Left) kidney$/, 'kidney', .7], ['K', /^(Right|Left) ureter$/, 'ureter', 1], ['K', /adrenal gland$/, 'adrenal', .6], ['K', /^Urinary bladder$/, 'bladder', 1], ['K', /perirenal fat$/, 'fat', 1], ['K', /Gerota/, 'fascia', .6],
    ['K', /^(Aorta|Celiac trunk|(Superior|Inferior) mesenteric artery|(Right|Left) (renal|common iliac|external iliac|internal iliac|common femoral) artery)$/, 'artery', 1],
    ['K', /^(Inferior vena cava|Superior mesenteric vein|Splenic vein|Portal vein|(Right|Left) (renal|common iliac|external iliac|internal iliac|common femoral) vein)$/, 'vein', 1],
    ['D', /^(Common hepatic|Left gastric|Splenic) artery$/, 'artery', 1], ['D', /^(Right|Left) (psoas major|iliacus|quadratus lumborum)$/, 'muscle', 1], ['D', /inguinal ligament$/, 'ligament', 1]],
  pelvis: [
    ['P', /^(Uterus|Cervix)/, 'uterus', 1], ['P', /^Vagina$/, 'vagina', 1], ['P', /fallopian tube$/, 'tube', 1], ['P', /ovary$/, 'ovary', 1], ['P', /broad ligament$/, 'peri', 1], ['P', /^Urinary bladder$/, 'bladder', 1, 'Bladder (female)', p => p.sex === 'F'], ['P', /^Rectum$/, 'colon', 1, 'Rectum (female)', p => p.sex === 'F'], ['P', /^Urethra \(female\)$/, 'ureter', 1],
    ['P', /^(Prostate)$/, 'prostate', 1], ['P', /seminal vesicle$/, 'prostate', 1], ['P', /ductus \(vas\)/, 'duct', 1], ['P', /^Urethra \(male\)$/, 'ureter', 1], ['P', /testis$/, 'testis', .7, null, p => !/appendix|rete/.test(p.n)], ['P', /epididymis$/, 'epid', .7, null, p => !/appendix/.test(p.n)], ['P', /spermatic cord/, 'cord', 1], ['P', /tunica vaginalis$/, 'peri', 1], ['P', /^Scrotum/, 'skin', 1], ['P', /^(Glans penis|Buck fascia)/, 'skin', .7], ['P', /^Perineal body$/, 'muscle', 1], ['P', /^(Left|Right) labium/, 'skin', 1], ['P', /^Fetus$/, 'fetus', 1]],
  chest: [
    ['L', /lobe$/, 'lung', .3], ['L', /^Trachea$/, 'airway', .5], ['L', /^Bronchial tree$/, 'airway', .25], ['L', /^Esophagus$/, 'eso', 1, 'Thoracic esophagus'], ['L', /^Thymus/, 'thymus', 1],
    ['H', /^Heart wall/, 'heart', .32, 'Heart'], ['H', /valve$/, 'valve', .35], ['H', /papillary/, 'heart', .5], ['H', /coronary artery|LAD\)$|LCx\)$|marginal|Posterior descending|Posterolateral/, 'coronary', .5], ['H', /^(Great cardiac|Middle cardiac) vein|^Coronary sinus/, 'vein', .5],
    ['H', /^(Ascending aorta|Aortic arch|Descending aorta|Brachiocephalic artery|Right common carotid artery|Right subclavian artery|Left common carotid artery|Left subclavian artery)$/, 'artery', .7], ['H', /vena cava$|brachiocephalic vein$|subclavian vein$/, 'vein', .7], ['H', /^Pulmonary trunk and arteries$/, 'pa', .8], ['H', /^Pulmonary veins$/, 'pv', .8], ['H', /^Pericardium/, 'peri', .3],
    ['L', /^Diaphragm$/, 'diaph', .3, 'Diaphragm (chest)'], ['M', /^(Manubrium|Body of sternum|Xiphoid process)$/, 'bone', 1], ['M', /(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth) rib$/, 'bone', .6], ['M', /costal cartilage$/, 'cartilage', .6],
    ['M', /pectoralis (major|minor)$|serratus anterior$|latissimus dorsi$/, 'muscle', .5], ['P', /^(Left|Right) breast$/, 'fat', 1], ['P', /mammary glandular/, 'gland', .7], ['P', /nipple/, 'skin', 1]],
  neck: [
    ['E', /thyroid lobe$|^Thyroid isthmus$|^Pyramidal/, 'thyroid', .7], ['E', /^Thyroid cartilage$/, 'cartilage', 1], ['L', /^Trachea$/, 'airway', .5, 'Trachea (neck)'], ['D', /^Esophagus$/, 'eso', 1, 'Cervical esophagus'],
    ['M', /(sternohyoid|omohyoid|sternothyroid|thyrohyoid|sternocleidomastoid|digastric|mylohyoid|stylohyoid|platysma|masseter|scalenus (anterior|medius|posterior)|longus colli)$/, 'muscle', .8], ['M', /^(Mandible|Hyoid bone|Manubrium)$|clavicle$/, 'bone', .6], ['M', /(cervical vertebra|^Atlas|^Axis|First thoracic vertebra)$/, 'bone', .6], ['M', /disk of (axis|\w+ cervical vertebra)$/, 'disk', 1],
    ['H', /^(Right|Left) common carotid artery$/, 'artery', .6, null], ['H', /^Aortic arch$|^Brachiocephalic artery$/, 'artery', .5]],
  head: [
    ['M', /^(Frontal|Occipital|Sphenoid) bone$|parietal bone$|temporal bone$|zygomatic bone$|nasal bone$|maxilla$|^Mandible$|^Ethmoid$/, 'bone', .5], ['M', /temporalis$/, 'muscle', 1],
    ['N', /gyrus|insula|lobule|gyri/, 'brain', .5, null, p => p.c === 'gyr'], ['N', /^Cerebellum$/, 'brain', .5], ['N', /^(Pons|Medulla oblongata|Midbrain|Cerebral peduncle)$/, 'brainstem', .5], ['N', /lateral ventricle$/, 'csf', .6], ['M', /^Eyeball$/, 'eye', 1], ['E', /^Pituitary gland$/, 'gland', .6], ['N', /optic (nerve|chiasm|tract)|Optic chiasm/, 'nerve', .6]],
  spine: [
    ['M', /(thoracic|lumbar) vertebra$/, 'bone', .75, null, p => !/disk/.test(p.n)], ['M', /^Sacrum$/, 'bone', .5], ['M', /disk of \w+ (thoracic|lumbar) vertebra$/, 'disk', .8], ['M', /multifidus$|longissimus thoracis$|iliocostalis lumborum$|spinalis thoracis$|quadratus lumborum$/, 'muscle', .6], ['M', /hip bone$/, 'bone', .5]],
  leg: [
    ['M', /^(Right|Left) hip bone$|^Sacrum$/, 'bone', .8], ['M', /^Right (femur|tibia|fibula|patella|talus|calcaneus)$/, 'bone', 1], ['M', /of right foot$|^Right (first|second|third|fourth|fifth) metatarsal|^Right .*(cuneiform|cuboid) bone$|phalanx of right (big|second|third|fourth|little) toe$/, 'bone', .7, null, p => p.c === 'bone'],
    ['M', /^Right (gluteus maximus|gluteus medius|gluteus minimus|tensor fasciae latae|piriformis|gemellus superior|gemellus inferior|quadratus femoris|obturator internus|sartorius|rectus femoris|vastus lateralis|vastus medialis|vastus intermedius|gracilis|adductor longus|adductor brevis|adductor magnus|pectineus|semitendinosus|semimembranosus|tibialis anterior|extensor hallucis longus|extensor digitorum longus|fibularis longus|fibularis brevis|soleus|popliteus|flexor hallucis longus|flexor digitorum longus|tibialis posterior|iliacus|psoas major)$|of right (biceps femoris|gastrocnemius)$/, 'muscle', .6], ['M', /^Right (calcaneal tendon|iliotibial tract)$/, 'tendon', .6]],
  arm: [
    ['M', /^Right (clavicle|scapula|humerus|radius|ulna|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate)$|^Right \w+ metacarpal bone$|phalanx of right (thumb|index finger|middle finger|ring finger|little finger)$/, 'bone', .8, null, p => p.c === 'bone'],
    ['M', /right deltoid$|^Right (supraspinatus|infraspinatus|subscapularis|teres minor|teres major|coracobrachialis|brachialis|brachioradialis|flexor carpi radialis|palmaris longus|flexor digitorum profundus|flexor pollicis longus|pronator quadratus|extensor carpi radialis longus|extensor carpi radialis brevis|extensor digitorum|supinator|abductor pollicis brevis|opponens pollicis)$|right (biceps brachii|triceps brachii|pronator teres|flexor digitorum superficialis|flexor carpi ulnaris)$|^Set of lumbricals of right hand$/, 'muscle', .6], ['M', /^Flexor retinaculum of right wrist$/, 'ligament', 1]],
};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'surg-')), all = {}; const f = x => +x.toFixed(3); let total = 0;
for (const [pk, rows] of Object.entries(PACKS)) {
  const parts = [], chunks = []; let tris = 0;
  for (const [s, re, tis, keep, nn, flt] of rows) {
    const src = SRC[s].filter(p => re.test(p.n) && (!flt || flt(p))); if (!src.length) throw new Error(pk + ': nothing matches ' + re);
    for (const p of src) {
      let ix = p.idx; const want = Math.max(400, Math.round(ix.length / 3 * keep));
      if (ix.length / 3 > want) ix = S.simplify(ix, p.pos, 3, want * 3, 0.02, [])[0];
      const map = new Map(), o = [], q = new Uint16Array(ix.length);
      for (let i = 0; i < ix.length; i++) { let k = map.get(ix[i]); if (k === undefined) { k = map.size; map.set(ix[i], k); o.push(p.pos[ix[i] * 3], p.pos[ix[i] * 3 + 1], p.pos[ix[i] * 3 + 2]); } q[i] = k; }
      if (map.size > 65535) throw new Error(p.n + ' too many vertices');
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; o.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x); });
      const u = new Uint16Array(o.length); o.forEach((x, i) => { u[i] = Math.round((x - lo[i % 3]) / (hi[i % 3] - lo[i % 3] || 1) * 65535); });
      chunks.push(Buffer.from(u.buffer), Buffer.from(q.buffer)); tris += q.length / 3;
      const name = nn || p.n; parts.push({id:p.id, n:name, c:tis, v:map.size, t:q.length / 3, lo:lo.map(f), hi:hi.map(f), ...(Math.max(...hi) > 220 || Math.min(...lo) < -40 ? {mm:1} : {})});
    }
  }
  fs.writeFileSync(path.join(tmp, pk + '.bin'), Buffer.concat(chunks)); fs.writeFileSync(path.join(tmp, 'meta.json'), JSON.stringify({parts}));
  const log = execFileSync('node', [path.join(here, '../meshpack.mjs'), tmp, pk + '.bin']).toString().trim(); if (/MISMATCH/.test(log)) throw new Error(log);
  fs.copyFileSync(path.join(tmp, pk + '.mpk'), path.join(out, pk + '.mpk')); all[pk] = parts; const kb = fs.statSync(path.join(out, pk + '.mpk')).size / 1024 | 0; total += kb;
  console.log(pk.padEnd(7), parts.length, 'parts', tris, 'triangles', kb, 'KB');
}
fs.writeFileSync(path.join(out, 'parts.json'), JSON.stringify(all));
// vessel and nerve centre lines (drawn as tubes in the browser); nerve roots, cord and dura included
const VS = JSON.parse(fs.readFileSync(path.join(root, 'vascular/vessels.json'))).v, NS = JSON.parse(fs.readFileSync(path.join(root, 'nervous-system/nerves.json')));
const thin = (p, max) => { const st = Math.max(1, Math.ceil(p.length / max)); return p.filter((_, i) => i % st === 0 || i === p.length - 1).map(q => q.map(x => +x.toFixed(2))); };
const V = {}, N = {};
for (const v of VS) V[v.k] = {n:v.n, a:v.kind === 'a' ? 1 : 0, r:+(v.r.reduce((x, y) => x + y, 0) / v.r.length).toFixed(3), p:thin(v.pts, 40)};
for (const n of NS.nerves) if (!/^dr_|_Co1/.test(n.k)) N[n.k] = {n:n.n, r:+(+n.r || .08).toFixed(3), p:thin(n.pts, 30)};
fs.writeFileSync(path.join(out, 'lines.json'), JSON.stringify({v:V, n:N, cord:NS.cord, dura:NS.dura, conusY:NS.conusY}));
console.log('total', total, 'KB; lines', fs.statSync(path.join(out, 'lines.json')).size / 1024 | 0, 'KB', Object.keys(N).filter(k => !/^(root|sn|ic)_/.test(k)).join(' '));
