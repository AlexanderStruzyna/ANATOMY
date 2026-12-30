// Post tests: when every step of a module is finished, a test of 10 to 30 questions on its lessons, graded here on the server.
// The questions come from posttest/bank/ (made by tools/posttest/, one file for each lesson). A browser never gets that folder,
// only the questions of its own test without the answers, so a score cannot be made up or read from the page.
// Instructors use the suggested questions (spread over the lessons, a mix of kinds) or choose their own (module.post.picks).
// A passed test gives a certificate: the row of the try, read by welcome/certificate.js.
import { env } from 'cloudflare:workers';
import { json, say, who, isOpen, mine, FOR_ME } from './classes.js';

export const POST = { on: true, n: 25, pass: 80, tries: 3, picks: null };
const SIZES = [10, 15, 20, 25, 30], TRIES = [0, 1, 2, 3, 5], QID = /^q[a-z0-9]{6,24}$/, MAX_PICKS = 60, MIN_PICKS = 5;
/** The post test settings of a module as stored, with the usual ones filled in. */
export const postOf = m => { try { return { ...POST, ...(m.post ? JSON.parse(m.post) : {}) }; } catch { return { ...POST }; } };
/** Checks settings sent by an instructor. Gives the text to store, or null when they are not allowed. */
export function cleanPost(p) {
  if (p === undefined || p === null) return JSON.stringify(POST);
  if (typeof p !== 'object' || typeof p.on !== 'boolean' || !SIZES.includes(p.n) || !Number.isInteger(p.pass) || p.pass < 50 || p.pass > 100 || !TRIES.includes(p.tries)) return null;
  const picks = p.picks ?? null;
  if (picks !== null && !(Array.isArray(picks) && picks.length >= MIN_PICKS && picks.length <= MAX_PICKS && picks.every(x => typeof x === 'string' && QID.test(x)) && new Set(picks).size === picks.length)) return null;
  return JSON.stringify({ on: p.on, n: p.n, pass: p.pass, tries: p.tries, picks });
}

// ---------- the bank ----------
const FILL = 40;   // under this many questions of its own, a module also gets general questions of its simulators
const fileOf = s => s.kind === 'simcase' ? s.ref.replace(':', '/') + '.json' : s.kind === 'case' ? `case/${s.ref}.json` : `${s.ref}/_bank.json`;
async function bank(file) {
  try { const r = await env.ASSETS.fetch(new Request('https://assets.local/posttest/bank/' + file.split('/').map(encodeURIComponent).join('/'))); return r.ok ? await r.json() : null; } catch { return null; }
}
/** Every question the lessons of these steps have, each once, with the step it came from: [{...question, from, step}]. */
export async function poolOf(steps) {
  const files = [...new Set(steps.map(fileOf))], got = new Map(await Promise.all(files.map(async f => [f, await bank(f)])));
  const seen = new Set(), pool = [];
  steps.forEach((s, i) => { const lesson = s.kind === 'simcase' || s.kind === 'case', f = got.get(fileOf(s)), from = lesson ? s.name + (f?.about && !s.name.includes(f.about) ? ` (${f.about})` : '') : ''; for (const q of f?.q || []) { if (seen.has(q.id)) continue; seen.add(q.id); pool.push({ ...q, from, step: i }); } });
  // a module with few lessons: general questions of the same simulators fill the test up, after the lessons' own
  if (pool.length < FILL) {
    const sims = [...new Set(steps.filter(s => s.kind === 'simcase').map(s => s.ref.split(':')[0] + '/_bank.json'))].filter(f => !got.has(f));
    for (const f of await Promise.all(sims.map(bank))) for (const q of f?.q || []) { if (seen.has(q.id)) continue; seen.add(q.id); pool.push({ ...q, from: '', step: steps.length }); }
  }
  return pool;
}

// the same numbers for the same word, so a test can be made again the same way
const seeded = word => { let h = 2166136261; for (const c of word) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const shuffle = (list, rnd) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KINDS = ['one', 'one', 'multi', 'one', 'order', 'one', 'match', 'one'];   // the mix: five in eight with one answer, the others select all, put in order, matching

/** The suggested questions: n of the pool, taken from the steps in turn, in the mix above, with a strip or picture where there is one. */
export function suggest(pool, n, word) {
  const rnd = seeded(word), steps = [...new Set(pool.map(q => q.step))], left = new Map(steps.map(s => [s, shuffle(pool.filter(q => q.step === s), rnd)])), out = [];
  const take = (s, ok) => { const l = left.get(s), i = l.findIndex(ok); return i < 0 ? null : l.splice(i, 1)[0]; };
  for (let i = 0; out.length < n && i < n * 3 && steps.some(s => left.get(s).length); i++) {
    const kind = KINDS[i % KINDS.length], from = [...steps.slice(i % steps.length), ...steps.slice(0, i % steps.length)], pic = kind !== 'one' || i % 4 === 0;
    let q = null;
    for (const s of from) if ((q = (pic && take(s, x => x.k === kind && x.pic)) || take(s, x => x.k === kind))) break;
    if (!q) for (const s of from) if ((q = take(s, () => true))) break;
    if (q) out.push(q);
  }
  return out;
}

// ---------- one try ----------
/** A question as one person gets it: choices in their own order, with the key. */
function serve(q, rnd) {
  const base = { id: q.id, k: q.k, t: q.t, q: q.q, from: q.from, ...(q.pic ? { pic: q.pic } : {}) };
  if (q.k === 'one') { const o = shuffle(q.o.map((x, i) => [x[0], x[1], i === 0]), rnd); return { ...base, o: o.map(x => x[0]), why: o.map(x => x[1]), a: o.findIndex(x => x[2]) }; }
  if (q.k === 'multi') { const o = shuffle(q.o, rnd); return { ...base, o: o.map(x => x[0]), why: o.map(x => x[2]), a: o.map(x => x[1] ? 1 : 0) }; }
  if (q.k === 'order') { const ix = q.o.map((_, i) => i); let p = shuffle(ix, rnd); for (let t = 0; t < 5 && p.every((x, i) => x === i); t++) p = shuffle(ix, rnd); if (p.every((x, i) => x === i)) p.reverse();
    return { ...base, o: p.map(i => q.o[i][0]), why: p.map(i => q.o[i][1]), a: ix.map(i => p.indexOf(i)) }; }   // a: the shown items in the right order
  const p = shuffle(q.o.map((_, i) => i), rnd);   // match: the right sides in another order
  return { ...base, l: q.o.map(x => x[0]), o: p.map(i => q.o[i][1]), why: q.o.map(x => x[2]), a: q.o.map((_, i) => p.indexOf(i)) };
}
const bare = ({ a, why, ...q }) => q;   // what the browser gets
const same = (x, y) => Array.isArray(x) && x.length === y.length && x.every((v, i) => v === y[i]);
/** 1 when the answer to a question is right in every part. */
function mark(q, ans) {
  if (q.k === 'one') return ans === q.a ? 1 : 0;
  if (q.k === 'multi') return Array.isArray(ans) && same(q.a.map((_, i) => ans.includes(i) ? 1 : 0), q.a) ? 1 : 0;
  return same(ans, q.a) ? 1 : 0;
}
const okAnswer = (q, a) => a === null || (q.k === 'one' ? Number.isInteger(a) && a >= 0 && a < q.o.length
  : Array.isArray(a) && a.length <= q.o.length && a.every(x => x === null || (Number.isInteger(x) && x >= 0 && x < q.o.length)) && (q.k === 'multi' || a.length === (q.l || q.o).length));

/** What someone reads about a finished try. open: the right answers are shown too (passed, no tries left, or an instructor is reading). */
function review(paper, answers, open) {
  return paper.map((q, i) => {
    const ans = answers[i] ?? null, right = mark(q, ans) === 1, r = { k: q.k, t: q.t, q: q.q, from: q.from, pic: q.pic, o: q.o, l: q.l, ans, right };
    if (q.k === 'one') { if (ans !== null && !right) r.why = { [ans]: q.why[ans] }; if (open || right) { r.a = q.a; r.why = { ...r.why, [q.a]: q.why[q.a] }; } }
    else if (q.k === 'multi') { const mine = Array.isArray(ans) ? ans : []; r.why = Object.fromEntries(mine.filter(x => !q.a[x]).map(x => [x, q.why[x]])); r.missed = q.a.filter((v, x) => v && !mine.includes(x)).length; if (open || right) { r.a = q.a; r.why = Object.fromEntries(q.why.map((w, x) => [x, w])); } }
    else { const mine = Array.isArray(ans) ? ans : []; r.hits = q.a.filter((v, x) => mine[x] === v).length; if (open || right) { r.a = q.a; r.why = q.why; } }
    return r;
  });
}
const tryOut = t => ({ id: t.id, n: t.n, startedAt: t.startedAt, finishedAt: t.finishedAt, score: t.score, total: t.total, pass: t.pass, passed: !!t.passed });
const newCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(10)); return 'AP' + [...b].map(x => A[x % 32]).join(''); };

/** The module of a request, when this person may take its post test. */
async function moduleFor(me, id) {
  const m = typeof id === 'string' && await env.DB.prepare('SELECT * FROM module WHERE id = ?').bind(id).first();
  if (!m || m.removedAt) return { error: say('That module is not there any more.', 404) };
  const w = await who(me);
  if (w.staff ? !mine(w, m) : m.orgId !== w.orgId || !await env.DB.prepare(`SELECT 1 FROM module m WHERE m.id = ?2 AND ${FOR_ME}`).bind(me.id, m.id).first()) return { error: say('This module is not assigned to you.', 403) };
  if (!w.staff && !isOpen(m)) return { error: say('This module is not open yet.', 403) };
  return { m, w, post: postOf(m), steps: JSON.parse(m.steps) };
}
const triesOf = async (me, m) => (await env.DB.prepare('SELECT id, n, startedAt, finishedAt, score, total, pass, passed FROM posttest WHERE userId = ? AND moduleId = ? ORDER BY n').bind(me.id, m.id).all()).results;
const stepsDone = async (me, m, steps) => { const { results } = await env.DB.prepare('SELECT stepId FROM stepwork WHERE userId = ? AND moduleId = ? AND finishedAt IS NOT NULL').bind(me.id, m.id).all(); const d = new Set(results.map(r => r.stepId)); return steps.every(s => d.has(s.id)); };

export async function posttest(route, me, body, url) {
  switch (route) {
    case 'GET /api/posttest': {   // where this person stands with the post test of a module
      const x = await moduleFor(me, url.searchParams.get('module')); if (x.error) return x.error;
      const tries = await triesOf(me, x.m), { picks, ...post } = x.post;
      return json({ module: { id: x.m.id, name: x.m.name, category: x.m.category }, post, staff: x.w.staff, ready: x.w.staff || await stepsDone(me, x.m, x.steps), tries: tries.map(tryOut) });
    }
    case 'POST /api/posttest/start': {
      const x = await moduleFor(me, body.module); if (x.error) return x.error;
      if (!x.post.on) return say('This module has no post test.', 409);
      if (!x.w.staff && !await stepsDone(me, x.m, x.steps)) return say('Finish every step of the module first. Then the post test opens.', 409);
      const tries = await triesOf(me, x.m), open = tries.find(t => !t.finishedAt);
      if (open) { const row = await env.DB.prepare('SELECT paper FROM posttest WHERE id = ?').bind(open.id).first(); return json({ id: open.id, n: open.n, pass: open.pass, questions: JSON.parse(row.paper).map(bare) }); }
      if (!x.w.staff && tries.some(t => t.passed)) return say('You have passed this post test.', 409);
      if (!x.w.staff && x.post.tries && tries.length >= x.post.tries) return say('You have used every try at this post test. Ask your instructor if you need another.', 409);
      const pool = await poolOf(x.steps), n = tries.length + 1, id = newCode();
      let picked = x.post.picks ? x.post.picks.map(p => pool.find(q => q.id === p)).filter(Boolean) : [];
      if (picked.length < MIN_PICKS) picked = suggest(pool, x.post.n, `${x.m.id}:${n}`);   // also when chosen questions are gone from the bank
      if (picked.length < MIN_PICKS) return say('There are not enough questions for a post test of this module yet.', 409);
      const rnd = seeded(id), paper = shuffle(picked, rnd).map(q => serve(q, rnd));
      await env.DB.prepare('INSERT INTO posttest (id, userId, moduleId, orgId, moduleName, category, n, startedAt, paper, pass) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, me.id, x.m.id, x.m.orgId, x.m.name, x.m.category, n, new Date().toISOString(), JSON.stringify(paper), x.post.pass).run();
      return json({ id, n, pass: x.post.pass, questions: paper.map(bare) });
    }
    case 'POST /api/posttest/finish': {
      const t = typeof body.id === 'string' && await env.DB.prepare('SELECT * FROM posttest WHERE id = ? AND userId = ?').bind(body.id, me.id).first();
      if (!t) return say('This post test is not there any more.', 404);
      if (t.finishedAt) return say('This post test is already handed in.', 409);
      const paper = JSON.parse(t.paper), ans = body.answers;
      if (!Array.isArray(ans) || ans.length !== paper.length || !paper.every((q, i) => okAnswer(q, ans[i]))) return say('Not allowed.', 400);
      const score = paper.reduce((a, q, i) => a + mark(q, ans[i]), 0), total = paper.length, passed = score * 100 >= t.pass * total ? 1 : 0;
      await env.DB.prepare('UPDATE posttest SET finishedAt = ?, answers = ?, score = ?, total = ?, passed = ? WHERE id = ? AND finishedAt IS NULL').bind(new Date().toISOString(), JSON.stringify(ans), score, total, passed, t.id).run();
      return json({ id: t.id, score, total, passed: !!passed });
    }
    case 'GET /api/certificate': {   // a finished try: for the person who took it and for the instructors of the organization
      const t = await env.DB.prepare('SELECT * FROM posttest WHERE id = ? AND finishedAt IS NOT NULL').bind(String(url.searchParams.get('id') || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase()).first();
      const w = t && await who(me), own = t && t.userId === me.id;
      if (!t || !(own || (w.staff && mine(w, t)))) return say('There is no certificate with this number, or it is not yours to see.', 404);
      const [u, o, m, time, tries] = await Promise.all([
        env.DB.prepare('SELECT name, email, studentId FROM user WHERE id = ?').bind(t.userId).first(),
        t.orgId ? env.DB.prepare('SELECT name FROM organization WHERE id = ?').bind(t.orgId).first() : null,
        env.DB.prepare('SELECT steps, post FROM module WHERE id = ?').bind(t.moduleId).first(),
        env.DB.prepare('SELECT COALESCE(SUM(seconds), 0) AS s, COUNT(finishedAt) AS n FROM stepwork WHERE userId = ? AND moduleId = ?').bind(t.userId, t.moduleId).first(),
        env.DB.prepare('SELECT id, n, startedAt, finishedAt, score, total, pass, passed FROM posttest WHERE userId = ? AND moduleId = ? AND finishedAt IS NOT NULL ORDER BY n').bind(t.userId, t.moduleId).all(),
      ]);
      const post = m ? postOf(m) : POST, done = tries.results, left = !post.tries || done.length < post.tries, open = !own || !!t.passed || done.some(x => x.passed) || !left;
      return json({ ...tryOut(t), module: { id: t.moduleId, name: t.moduleName, category: t.category, steps: time.n }, person: { name: u?.name || '', email: u?.email || '', studentId: u?.studentId || '' }, organization: o?.name || '',
        seconds: time.s, own, canRetry: own && !done.some(x => x.passed) && left, tries: done.map(tryOut), open, review: review(JSON.parse(t.paper), JSON.parse(t.answers || '[]'), open) });
    }
    case 'POST /api/posttest/pool': {   // for the builder: every question the steps of a module offer, with its answer in words
      const w = await who(me); if (!w.staff) return say('Only instructors can do this.', 403);
      const steps = Array.isArray(body.steps) && body.steps.length <= 40 ? body.steps.filter(s => s && ['case', 'sim', 'simcase', 'quiz'].includes(s.kind) && typeof s.ref === 'string' && /^[\w.:-]{1,120}$/.test(s.ref)).map(s => ({ kind: s.kind, ref: s.ref, name: String(s.name || '').slice(0, 200) })) : null;
      if (!steps) return say('Not allowed.', 400);
      const pool = await poolOf(steps), n = SIZES.includes(body.n) ? body.n : POST.n;
      const answer = q => q.k === 'one' ? q.o[0][0] : q.k === 'multi' ? q.o.filter(o => o[1]).map(o => o[0]).join(' · ') : q.k === 'order' ? q.o.map((o, i) => `${i + 1}. ${o[0]}`).join(' · ') : q.o.map(o => `${o[0]}: ${o[1]}`).join(' · ');
      return json({ pool: pool.map(q => ({ id: q.id, k: q.k, t: q.t, q: q.q, step: q.step, pic: q.pic ? (q.pic.img ? 'picture' : 'EKG') : '', answer: answer(q) })), suggested: suggest(pool, n, `${typeof body.id === 'string' ? body.id : 'new'}:1`).map(q => q.id) });
    }
  }
  return null;
}
