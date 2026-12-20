// Plain keyword search over the scenario library (no AI): synonyms, stemming, prefix and typo-tolerant matching.
const STOP = new Set('the of a an and or in to with for on at by is from as into vs'.split(' '));
const SYN = {
  broken:'fracture', break:'fracture', breaks:'fracture', fx:'fracture', fractured:'fracture', crack:'fracture', cracked:'fracture',
  dislocated:'dislocation', dislocate:'dislocation', popped:'dislocation', subluxation:'dislocation',
  sprain:'sprain ligament', sprained:'sprain ligament', torn:'tear', rupture:'tear rupture', ruptured:'tear rupture', strain:'strain muscle', pulled:'strain',
  acl:'anterior cruciate', pcl:'posterior cruciate', mcl:'medial collateral', lcl:'lateral collateral', ucl:'ulnar collateral', atfl:'anterior talofibular',
  kneecap:'patella', collarbone:'clavicle', shin:'tibia', heel:'calcaneus calcaneal', shoulderblade:'scapula', tailbone:'coccyx', thighbone:'femur', breastbone:'sternum', jaw:'mandible',
  achilles:'achilles calcaneal', hamstring:'hamstring biceps femoris semitendinosus', quad:'quadriceps', quads:'quadriceps', calf:'calf gastrocnemius soleus', rotator:'rotator cuff supraspinatus',
  back:'spine lumbar back', neck:'cervical neck', whiplash:'whiplash cervical', disc:'disc herniation', slipped:'herniation disc', sciatica:'sciatica radiculopathy',
  ortho:'', injury:'', pain:'pain', hurt:'pain', swollen:'swelling effusion', swelling:'swelling', numb:'numbness nerve', tingling:'paresthesia nerve',
  ckd:'kidney', cpk:'ck creatine kinase', ck:'ck creatine kinase', rhabdo:'rhabdomyolysis', compartment:'compartment syndrome', nec:'necrotizing', nf:'necrotizing fasciitis',
  footdrop:'foot drop peroneal', wristdrop:'wrist drop radial', clawhand:'ulnar claw', gout:'gout crystal', oa:'osteoarthritis', ra:'rheumatoid',
  peds:'pediatric child', kid:'pediatric child', kids:'pediatric child', child:'pediatric child', children:'pediatric child', elderly:'older osteoporosis', fall:'fall',
  mva:'motor vehicle collision', mvc:'motor vehicle collision', crash:'motor vehicle collision', car:'motor vehicle', icu:'icu critical', ortho2:'',
  orif:'orif plate', cast:'cast', splint:'splint', surgery:'surgery operative', xray:'x-ray radiograph', ct:'ct', mri:'mri',
  hip:'hip', nof:'femoral neck', hipfracture:'femoral neck intertrochanteric', boxer:'boxer', boxers:'boxer', jersey:'jersey', mallet:'mallet', skier:'skier gamekeeper', gamekeeper:'gamekeeper',
  tennis:'tennis lateral epicondyl', golfer:'golfer medial epicondyl', golfers:'golfer medial', nursemaid:'nursemaid radial head subluxation', frozen:'adhesive capsulitis frozen', carpal:'carpal',
};
// British and American spellings are made the same by smartfind.js when it is loaded (haemorrhage = hemorrhage)
export function norm(s) { s = (s || '').toLowerCase().replace(/[’']/g, ''); return window.SMARTFIND ? SMARTFIND.norm(s) : s.replace(/[^a-z0-9]+/g, ' ').trim(); }
export function stem(w) {
  if (w.length <= 3) return w;
  return w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '').replace(/(al|ic|e|y)$/, '') || w;
}
function toks(s) { return norm(s).split(' ').filter(w => w && !STOP.has(w)); }
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({length:b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let mn = i;
    for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j-1] + 1, prev[j-1] + (a[i-1] === b[j-1] ? 0 : 1)); mn = Math.min(mn, cur[j]); }
    if (mn > max) return max + 1; prev = cur;
  }
  return prev[b.length];
}
export function buildIndex(docs, fields) {
  const inv = new Map(); const terms = [];
  docs.forEach((d, i) => {
    for (const [f, w] of fields) {
      const v = typeof f === 'function' ? f(d) : d[f]; if (!v) continue;
      for (const t of toks(Array.isArray(v) ? v.join(' ') : v)) { const s = stem(t); let m = inv.get(s); if (!m) { inv.set(s, m = new Map()); terms.push(s); } m.set(i, (m.get(i) || 0) + w); }
    }
  });
  return {inv, terms, docs};
}
function expand(q) {
  const out = [];
  for (const t of toks(q)) { const s = SYN[t]; if (s === '') continue; const g = s ? {alts:[t], phrases:[toks(s)]} : {alts:[t]};
    // shared medical synonyms and abbreviations (smartfind.js): single words become alternatives, longer ones phrases
    const u = window.SMARTFIND && SMARTFIND.prep(t)[0];
    // (added as exact phrases, so the typo matching below is not applied to them: "decompression" must not find "compression")
    if (u) for (const a of u.alts.slice(0, 24)) { const w = toks(a); if (w.length && !(w.length === 1 && w[0].length < 3)) (g.phrases ||= []).push(w); }
    out.push(g); }
  // two-word synonyms
  const n = norm(q);
  if (/foot drop/.test(n)) out.push({alts:['peroneal', 'fibular']});
  if (/wrist drop/.test(n)) out.push({alts:['radial']});
  return out;
}
export function search(ix, q, filter) {
  const groups = expand(q); const scores = new Map(); const hitTerms = new Set();
  if (!groups.length) return ix.docs.map((d, i) => ({d, i, s:0})).filter(r => !filter || filter(r.d));
  let need = 0;
  const per = groups.map(g => {
    const got = new Map(); need++;
    for (const raw of g.alts) {
      const s = stem(raw);
      const add = (term, k) => { const m = ix.inv.get(term); if (!m) return; hitTerms.add(term); for (const [i, w] of m) got.set(i, Math.max(got.get(i) || 0, w * k)); };
      add(s, 1);
      if (s.length >= 2) for (const term of ix.terms) if (term !== s && term.startsWith(s)) add(term, s.length >= 4 ? 0.8 : 0.55);
      if (s.length >= 4) for (const term of ix.terms) { if (term[0] !== s[0] && s.length < 7) continue; const d = lev(s, term, s.length >= 8 ? 2 : 1); if (d > 0 && d <= (s.length >= 8 ? 2 : 1)) add(term, 0.45); }
    }
    for (const ph of g.phrases || []) {
      let inter = null;
      for (const w of ph) { const m = ix.inv.get(stem(w)); const set = new Map(); if (m) for (const [i, wt] of m) set.set(i, wt); inter = inter ? new Map([...inter].filter(([i]) => set.has(i)).map(([i, wt]) => [i, Math.min(wt, set.get(i))])) : set; }
      if (inter) for (const [i, w] of inter) { got.set(i, Math.max(got.get(i) || 0, w)); }
      if (inter && inter.size) ph.forEach(w => hitTerms.add(stem(w)));
    }
    return got;
  });
  per.forEach(got => { for (const [i, w] of got) { const r = scores.get(i) || {s:0, n:0}; r.s += w; r.n++; scores.set(i, r); } });
  let res = [...scores].map(([i, r]) => ({d:ix.docs[i], i, s:r.s * (r.n === need ? 3 : 1) * r.n / need, all:r.n === need}));
  if (res.some(r => r.all)) res = res.filter(r => r.all);
  const nq = norm(q);
  for (const r of res) if (norm(r.d.t).includes(nq)) r.s += 40;
  if (filter) res = res.filter(r => filter(r.d));
  res.sort((a, b) => b.s - a.s || a.d.t.localeCompare(b.d.t));
  res.terms = hitTerms;
  return res;
}
export function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]); }
export function highlight(text, terms) {
  const e = esc(text); if (!terms || !terms.size) return e;
  return e.replace(/[A-Za-z0-9]+/g, w => terms.has(stem(w.toLowerCase())) ? '<mark>' + w + '</mark>' : w);
}
