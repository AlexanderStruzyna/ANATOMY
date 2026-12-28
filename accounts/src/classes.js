// Classes: modules (ordered steps that open the simulators, cases and quizzes) and each person's work on them.
// An organization is one class. Its instructors, and admins, build its modules and see its results; everyone in it
// sees the modules. Only work done through a module is recorded here: practice outside a module is never shown to anyone.
import { env } from 'cloudflare:workers';

const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
const say = (error, status) => json({ error }, status);
const HOUR = 3600_000;

export const CATEGORIES = ['Heart', 'Lungs', 'Kidneys', 'Brain', 'Nerves and spine', 'Blood vessels', 'Blood and labs', 'Hormones', 'Digestive', 'Reproductive', 'Bones and joints', 'Eyes, ears and skin', 'Surgery', 'Whole patient'];
const SIMS = ['heart', 'lungs', 'renal', 'brain-sim', 'nervous-system', 'vascular', 'blood', 'endocrine', 'digestive', 'reproductive', 'musculoskeletal', 'senses', 'surgery', 'whole'];
// what a step may point at: a case with questions, a simulator, one case in a simulator ("heart:hfref"), or a quiz from a simulator's questions
const REF = { case: /^[a-z0-9-]{1,40}$/, sim: new RegExp(`^(${SIMS.join('|')})$`), simcase: new RegExp(`^(${SIMS.join('|')}):[\\w.-]{1,80}$`), quiz: new RegExp(`^(${SIMS.join('|')})$`) };
const MAX_STEPS = 40, MAX_MODULES = 200, MAX_DETAIL = 6000;
const DAY = /^20\d\d-\d\d-\d\d$/, isDay = d => DAY.test(d) && !isNaN(Date.parse(d));
const newId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 12);

/** The signed-in person with their organization and whether they teach. */
async function who(me) {
  const u = await env.DB.prepare('SELECT orgId, instructor FROM user WHERE id = ?').bind(me.id).first();
  const admin = me.role === 'admin';
  return { ...me, orgId: u.orgId, admin, staff: admin || (!!u.instructor && u.orgId !== null) };
}
export const isStaff = async me => (await who(me)).staff;

/** Which organization a request from staff is about. Instructors: always their own. Admins: any ("none" = people without one). */
async function scope(w, asked) {
  if (!w.admin || asked === null || asked === undefined || asked === '') return { orgId: w.orgId };
  if (asked === 'none') return { orgId: null };
  const o = await env.DB.prepare('SELECT id FROM organization WHERE id = ?').bind(String(asked)).first();
  return o ? { orgId: o.id } : { error: say('That organization is not there any more. Reload the page.', 404) };
}
const orgsFor = async w => w.admin
  ? [{ id: 'none', name: 'People without an organization' }, ...(await env.DB.prepare('SELECT id, name FROM organization ORDER BY name').all()).results]
  : (await env.DB.prepare('SELECT id, name FROM organization WHERE id = ?').bind(w.orgId).all()).results;

const out = m => ({ id: m.id, name: m.name, category: m.category, goal: m.goal, opensOn: m.opensOn, dueOn: m.dueOn, steps: JSON.parse(m.steps) });
// a day starts earlier east of here, so the server opens a module half a day early; the page itself goes by the reader's own calendar
const isOpen = m => !m.opensOn || Date.now() >= Date.parse(m.opensOn + 'T00:00:00Z') - 14 * HOUR;
const mine = (w, m) => w.admin || (w.staff && m.orgId === w.orgId);

export async function classes(route, me, body, url) {
  switch (route) {
    case 'GET /api/classes': {
      const w = await who(me), about = { email: me.email, staff: w.staff, admin: w.admin };
      const one = url.searchParams.get('module');
      if (one) {   // "Preview as a learner": the module as learners see it, with nobody's work
        const m = await env.DB.prepare('SELECT * FROM module WHERE id = ?').bind(one).first();
        if (!m || !mine(w, m)) return say('That module is not there any more.', 404);
        return json({ me: about, preview: true, modules: [out(m)], work: [] });
      }
      const [mods, work] = await env.DB.batch([
        env.DB.prepare('SELECT * FROM module WHERE orgId IS ? ORDER BY createdAt').bind(w.orgId),
        env.DB.prepare('SELECT moduleId, stepId, seconds, finishedAt, score, total FROM stepwork WHERE userId = ?').bind(me.id),
      ]);
      return json({ me: about, modules: mods.results.map(out), work: work.results });
    }
    case 'POST /api/step': return record(me, body);
  }
  if (!/ \/api\/(modules|results)$/.test(route)) return null;
  const w = await who(me);
  if (!w.staff) return say('Only instructors can do this.', 403);
  switch (route) {
    case 'GET /api/modules': {
      const s = await scope(w, url.searchParams.get('org')); if (s.error) return s.error;
      const { results } = await env.DB.prepare('SELECT * FROM module WHERE orgId IS ? ORDER BY createdAt').bind(s.orgId).all();
      return json({ admin: w.admin, orgs: await orgsFor(w), org: s.orgId ?? 'none', modules: results.map(out) });
    }
    case 'POST /api/modules': case 'PATCH /api/modules': return saveModule(w, body, route.startsWith('POST'));
    case 'DELETE /api/modules': {
      const m = typeof body.id === 'string' && await env.DB.prepare('SELECT id, orgId FROM module WHERE id = ?').bind(body.id).first();
      if (!m || !mine(w, m)) return say('Not found.', 404);
      await env.DB.batch([env.DB.prepare('DELETE FROM stepwork WHERE moduleId = ?').bind(m.id), env.DB.prepare('DELETE FROM module WHERE id = ?').bind(m.id)]);
      return json({ ok: true });
    }
    case 'GET /api/results': {
      const s = await scope(w, url.searchParams.get('org')); if (s.error) return s.error;
      const { results: mods } = await env.DB.prepare('SELECT * FROM module WHERE orgId IS ? ORDER BY createdAt').bind(s.orgId).all();
      const m = mods.find(x => x.id === url.searchParams.get('module')) || mods[0];
      const base = { admin: w.admin, orgs: await orgsFor(w), org: s.orgId ?? 'none', modules: mods.map(x => ({ id: x.id, name: x.name, category: x.category })) };
      if (!m) return json({ ...base, module: null, people: [] });
      const [people, work] = await env.DB.batch([
        env.DB.prepare("SELECT id, email, name, studentId, lastSignIn, (role = 'admin' OR instructor = 1) AS staff FROM user WHERE orgId IS ? ORDER BY email").bind(s.orgId),
        env.DB.prepare('SELECT userId, stepId, startedAt, finishedAt, seconds, tries, score, total, detail, updatedAt FROM stepwork WHERE moduleId = ?').bind(m.id),
      ]);
      const by = new Map();
      for (const r of work.results) { const { userId, stepId, detail, ...rest } = r; (by.get(userId) || by.set(userId, {}).get(userId))[stepId] = { ...rest, detail: detail ? JSON.parse(detail) : null }; }
      // instructors and admins are listed only once they have done some of the module themselves
      return json({ ...base, module: out(m), people: people.results.filter(p => !p.staff || by.has(p.id)).map(p => ({ id: p.id, email: p.email, name: p.name, studentId: p.studentId, lastSignIn: p.lastSignIn, work: by.get(p.id) || {} })) });
    }
  }
  return null;
}

/** Adds time to a step and, the first time it is finished, keeps the score and first answers. */
async function record(me, { work, seconds = 0, start, done, score = null, total = null, detail = null }) {
  const [mid, sid] = String(work || '').split('.');
  const m = mid && sid && await env.DB.prepare('SELECT * FROM module WHERE id = ?').bind(mid).first();
  if (!m || !JSON.parse(m.steps).some(s => s.id === sid)) return say('That step is not there any more.', 404);
  const w = await who(me);
  if (m.orgId !== w.orgId) return say('This module belongs to another class, so nothing is saved.', 403);
  if (!isOpen(m)) return say('This module is not open yet.', 403);
  if (!Number.isInteger(seconds) || seconds < 0 || seconds > 300) return say('Not allowed.', 400);
  const now = new Date().toISOString();
  // time can never add up faster than the clock since the step was first opened
  await env.DB.prepare(`INSERT INTO stepwork (userId, moduleId, stepId, startedAt, seconds, tries, updatedAt) VALUES (?1, ?2, ?3, ?4, MIN(?5, 5), ?6, ?4)
    ON CONFLICT (userId, moduleId, stepId) DO UPDATE SET tries = tries + excluded.tries, updatedAt = excluded.updatedAt,
      seconds = MIN(seconds + ?5, CAST((julianday(excluded.updatedAt) - julianday(startedAt)) * 86400 AS INTEGER) + 5)`)
    .bind(me.id, mid, sid, now, seconds, start === true ? 1 : 0).run();
  if (done === true) {
    const n = v => Number.isInteger(v) && v >= 0 && v <= 500;
    if ((score !== null || total !== null) && !(n(score) && n(total) && score <= total)) return say('Not allowed.', 400);
    const text = detail && typeof detail === 'object' ? JSON.stringify(detail) : null;
    if (text && text.length > MAX_DETAIL) return say('Too large.', 413);
    await env.DB.prepare('UPDATE stepwork SET finishedAt = ?, score = ?, total = ?, detail = ? WHERE userId = ? AND moduleId = ? AND stepId = ? AND finishedAt IS NULL')
      .bind(now, score, total, text, me.id, mid, sid).run();
  }
  return json({ ok: true });
}

function cleanSteps(steps) {
  if (!Array.isArray(steps) || steps.length > MAX_STEPS) return null;
  const seen = new Set(), list = [];
  for (const s of steps) {
    if (!s || typeof s !== 'object' || !Object.hasOwn(REF, s.kind) || typeof s.ref !== 'string' || !REF[s.kind].test(s.ref)) return null;
    const name = typeof s.name === 'string' ? s.name.trim().replace(/\s+/g, ' ') : '';
    if (!name || name.length > 200) return null;
    const id = typeof s.id === 'string' && /^[a-z0-9]{6,16}$/.test(s.id) && !seen.has(s.id) ? s.id : newId();
    seen.add(id);
    const step = { id, kind: s.kind, ref: s.ref, name };
    if (s.mins !== undefined && s.mins !== null) { if (!(Number.isInteger(s.mins) && s.mins >= 1 && s.mins <= 600)) return null; step.mins = s.mins; }
    if (s.kind === 'quiz') {
      if (![10, 20, 30].includes(s.n) || !['first', 'last', 'practice'].includes(s.set)) return null;
      step.n = s.n; step.set = s.set;
    }
    list.push(step);
  }
  return list;
}

async function saveModule(w, { id, org, name, category, goal = '', opensOn = null, dueOn = null, steps }, isNew) {
  name = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
  goal = typeof goal === 'string' ? goal.trim() : '';
  if (!name || name.length > 120) return say('Give the module a name of up to 120 letters.', 400);
  if (!CATEGORIES.includes(category)) return say('Choose a category.', 400);
  if (goal.length > 600) return say('Keep the goal under 600 letters.', 400);
  if ((opensOn !== null && !isDay(opensOn)) || (dueOn !== null && !isDay(dueOn))) return say('Check the dates.', 400);
  if (opensOn && dueOn && dueOn < opensOn) return say('The due date is before the day it opens.', 400);
  const list = cleanSteps(steps);
  if (!list) return say(`A module can have up to ${MAX_STEPS} steps. Reload the page and try again.`, 400);
  const now = new Date().toISOString();
  if (isNew) {
    const s = await scope(w, org); if (s.error) return s.error;
    const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM module WHERE orgId IS ?').bind(s.orgId).first();
    if (n >= MAX_MODULES) return say('This class has too many modules. Remove one first.', 409);
    id = newId();
    await env.DB.prepare('INSERT INTO module (id, orgId, name, category, goal, opensOn, dueOn, steps, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, s.orgId, name, category, goal, opensOn, dueOn, JSON.stringify(list), now, now).run();
    return json({ id, steps: list });
  }
  const m = typeof id === 'string' && await env.DB.prepare('SELECT id, orgId FROM module WHERE id = ?').bind(id).first();
  if (!m || !mine(w, m)) return say('That module is not there any more.', 404);
  // work on a step that was taken out of the module goes with it
  await env.DB.batch([
    env.DB.prepare('UPDATE module SET name = ?, category = ?, goal = ?, opensOn = ?, dueOn = ?, steps = ?, updatedAt = ? WHERE id = ?').bind(name, category, goal, opensOn, dueOn, JSON.stringify(list), now, id),
    env.DB.prepare('DELETE FROM stepwork WHERE moduleId = ?1 AND stepId NOT IN (SELECT value FROM json_each(?2))').bind(id, JSON.stringify(list.map(s => s.id))),
  ]);
  return json({ id, steps: list });
}
