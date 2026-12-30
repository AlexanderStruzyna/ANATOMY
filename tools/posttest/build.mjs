// Writes the question bank of the post tests, posttest/bank/, from the raw files of harvest.mjs and the simulators' exam banks (qx.js).
// The server (accounts/src/posttest.js) picks the questions of a post test from these files and grades the answers, so the
// files are never sent to a browser (accounts/src/index.js answers 404 for /posttest/).
//   node tools/posttest/build.mjs <folder of raw files>
//   node tools/posttest/build.mjs <folder of raw files> --changed     after some lessons were rewritten: the folder holds only the raw files of
//     those lessons (harvest.mjs <new empty folder> heart:svt heart:mat …); their bank files are written again, all others stay as they are
// One file for each lesson: posttest/bank/<simulator>/<case>.json, posttest/bank/case/<lesson>.json, and posttest/bank/<simulator>/_bank.json
// for the exam bank of a simulator (steps that open a simulator or a quiz). A file: {name, about?: the diagnosis of a case that does not tell it, q: [question, …]}. A question:
//   {id, k: 'one', t: topic, q, o: [[choice, reason], …], pic?}                 the first choice is the right one
//   {id, k: 'multi', t, q, o: [[choice, 1 or 0, reason], …], pic?}              select all that apply
//   {id, k: 'order', t, q, o: [[item, reason], …], pic?}                        in the right order
//   {id, k: 'match', t, q, o: [[left, right, reason], …], pic?}
// pic: {ekg: rhythm} a live strip, {leads: ref} the 12 leads (heart/ekg12.js), {img: address} a picture.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '../..'), raw = process.argv[2], CHANGED = process.argv.includes('--changed'), OUT = path.join(ROOT, 'posttest/bank');
if (!raw || !fs.existsSync(raw)) { console.error('Give the folder of raw files (see harvest.mjs).'); process.exit(1); }

const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };
const txt = t => String(t ?? '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, m => ENT[m] ?? m).replace(/\s+/g, ' ').trim();
const hash = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) + c | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const low = t => /^[A-Z][a-z ]/.test(t) && !/^(I |P |PR|QRS|QT|ST|AV|SA)/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
const dot = t => /[.!?]$/.test(t) ? t : t + '.';

// a question that points at a picture of the lesson cannot stand alone, unless the post test can draw that picture (EKG)
const NEEDS_PIC = /on the screen|which rhythm is this|this (picture|view|strip|scan|image|film|tracing|model|close-up|cutaway)|the (picture|3D model|strip|close-up|cutaway) (shows|above|here)|you just saw|shown here|highlighted|lit up|in color|another patient|^and this|^one more|look at the|see here|marked/i;
const picOf = show => { for (const s of Array.isArray(show) ? show : []) { const o = s?.[1]; if (o?.x === 'ekg' && typeof o.n === 'string') return { ekg: o.n.split('-')[0] }; if (o?.x === 'leads' && typeof o.n === 'string') return { leads: o.n.split('-')[0] }; } return null; };
// words of a lesson that make no sense in a test
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const stem = q => cap(txt(q).replace(/^Put what you just saw in order: ?/i, 'Put these steps in order: ').replace(/^Before you compare: ?/i, '').replace(/^Go back to before [^.]*\. ?/i, '').replace(/^(Another patient\. |One more: |The last one: |Next: |Now )/i, '').replace(/^And this strip\?$/i, 'Which rhythm is this?').replace(/^And (this|here)\b/i, '$1'));

// a case with questions tells a story: a short question in the middle of it ("Her pressure is still low. What do you do first?") means nothing without the pages before it
const STORY = /^.{0,75}$/;
const CRITERIA = /^(Rate|Rhythm|P waves|QRS width|PR interval)$/;
function lesson(d) {
  const out = [], seen = new Set(), put = q => { if (!q || seen.has(q.id)) return; seen.add(q.id); out.push(q); };
  const crit = new Map();   // rhythm: the questions about what the strip shows, for one "select all" about the same strip
  for (const s of d.q) {
    const pic = picOf(s.show), q = stem(s.q), t = txt(s.topic) || 'Questions';
    if (!q || (NEEDS_PIC.test(q) && !pic) || (q.length < 24 && s.kind === 'ask' && !pic) || (d.story && STORY.test(q))) continue;
    const base = { t, q, ...(pic ? { pic } : {}) };
    if (s.kind === 'ask') {
      const o = (s.options || []).map(x => [txt(x[0]), txt(x[1])]); if (o.length < 3 || !(s.answer >= 0) || o.some(x => !x[0])) continue;
      const right = o[s.answer], rest = o.filter((_, i) => i !== s.answer);
      put({ id: 'q' + hash(q + '|' + right[0]), k: 'one', ...base, o: [right, ...rest] });
      if (pic?.ekg && CRITERIA.test(t)) (crit.get(pic.ekg) || crit.set(pic.ekg, []).get(pic.ekg)).push({ t, right, rest });
    } else if (s.kind === 'order') {
      const items = (s.items || []).map(txt); if (items.length < 3 || new Set(items).size !== items.length) continue;
      put({ id: 'q' + hash(q + '|' + items.join('>')), k: 'order', ...base, o: items.map((x, i) => [x, txt(s.yes?.[i])]) });
    } else if (s.kind === 'match') {
      const p = (s.pairs || []).map(x => [txt(x[0]), txt(x[1]), txt(x[2])]); if (p.length < 3 || new Set(p.map(x => x[1])).size !== p.length || new Set(p.map(x => x[0])).size !== p.length) continue;
      const id = 'q' + hash(q + '|' + p.map(x => x[0] + '=' + x[1]).join(';')), h = parseInt(id.slice(-3), 36);
      if (h % 2 === 0) { put({ id, k: 'match', ...base, o: p }); continue; }
      // every other matching task becomes "select the pairs that are right": some pairs as they are, the others with their right sides swapped round
      const n = p.length, keep = 1 + h % (n - 2), order = p.map((_, i) => (i + h) % n), yes = order.slice(0, keep), no = order.slice(keep);
      const o = [...yes.map(i => [`${p[i][0]}: ${low(p[i][1])}`, 1, p[i][2]]), ...no.map((i, k) => { const j = no[(k + 1) % no.length]; return [`${p[i][0]}: ${low(p[j][1])}`, 0, `That belongs to ${low(p[j][0])}. ${p[j][2]}`]; })];
      put({ id, k: 'multi', ...base, q: `Which of these pairs are right? ${dot(q.replace(/^Match each /i, 'The task was to match each '))}`, o });
    }
  }
  for (const [ekg, list] of crit) {
    const by = [...new Map(list.map(x => [x.t, x])).values()]; if (by.length < 3) continue;
    const h = parseInt(hash(ekg + by.map(x => x.t).join()).slice(-3), 36), say = (t, x) => x.toLowerCase().startsWith(t.toLowerCase()) ? x.replace(/: /g, ', ') : `${t}: ${low(x).replace(/: /g, ', ')}`;
    // of each thing the strip shows: the true statement, a false one, or both, in turn, so that the number of true ones cannot be guessed
    const o = by.slice(0, 5).flatMap((x, i) => { const w = x.rest[(h + i) % x.rest.length], mode = (h + i) % 3; return [...(mode !== 1 ? [[say(x.t, x.right[0]), 1, x.right[1].replace(/^Yes\. ?/, '')]] : []), ...(mode !== 0 ? [[say(x.t, w[0]), 0, w[1]]] : [])]; });
    put({ id: 'q' + hash('strip|' + ekg + '|' + o.map(x => x[0]).join(';')), k: 'multi', t: 'Reading the strip', q: 'Read the strip. Which of these statements are true?', pic: { ekg }, o });
  }
  return out;
}

if (!CHANGED) fs.rmSync(OUT, { recursive: true, force: true });
const count = { files: 0, one: 0, multi: 0, order: 0, match: 0, pic: 0, empty: [] };
// a case with questions does not tell its diagnosis until the end; in the post test its questions say which case they are about
globalThis.window = {}; (0, eval)(fs.readFileSync(path.join(ROOT, 'institution/cases.js'), 'utf8'));
const cases = Object.fromEntries(Object.entries(window.SCHOOL_CASES).filter(([, c]) => c.diagnosis && !c.first).map(([k, c]) => [k, txt(c.diagnosis)]));
const write = (f, name, q, about) => { if (!q.length) { count.empty.push(f); fs.rmSync(path.join(OUT, f), { force: true }); return; } fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), JSON.stringify({ name, ...(about ? { about } : {}), q })); count.files++; for (const x of q) { count[x.k]++; if (x.pic) count.pic++; } };
for (const dir of fs.readdirSync(raw)) for (const f of fs.readdirSync(path.join(raw, dir))) { const d = JSON.parse(fs.readFileSync(path.join(raw, dir, f), 'utf8')); d.story = dir === 'case' && !!cases[f.replace('.json', '')]; write(`${dir}/${f}`, txt(d.name), lesson(d), dir === 'case' ? cases[f.replace('.json', '')] : null); }

// the exam bank of each simulator, for steps that open the simulator itself or a quiz
(0, eval)(fs.readFileSync(path.join(ROOT, 'caseindex.js'), 'utf8'));
for (const sim of Object.keys(window.CASEINDEX)) {
  window.EXAMX_Q = null; for (const f of ['qx.js', 'qx2.js']) if (fs.existsSync(path.join(ROOT, sim, f))) (0, eval)(fs.readFileSync(path.join(ROOT, sim, f), 'utf8'));
  const q = (window.EXAMX_Q || []).filter(x => Array.isArray(x[2]) && x[2].length === 4).map(x => { const pic = x[5] && fs.existsSync(path.join(ROOT, sim, x[5])) ? { img: `/${sim}/${x[5]}` } : null; if (x[5] && !pic) return null;
    return { id: 'q' + hash(txt(x[1]) + '|' + txt(x[2][0])), k: 'one', t: txt(x[0]), q: txt(x[1]), ...(pic ? { pic } : {}), o: x[2].map((o, i) => [txt(o), i ? txt(x[4]?.[i - 1]) : txt(x[3])]) }; }).filter(Boolean);
  write(`${sim}/_bank.json`, '', q);
}
console.log(`${count.files} files: ${count.one} with one answer, ${count.multi} select all, ${count.order} put in order, ${count.match} matching; ${count.pic} with a strip or picture`);
if (count.empty.length) console.log(`no questions: ${count.empty.join(' ')}`);
