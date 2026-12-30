// Classes: modules (ordered steps that open the simulators, cases and quizzes) and each person's work on them.
// An organization has classes (table classgroup), and a learner can be in several. Its instructors, and admins, build
// modules, assign them (to everyone, to classes or to single learners) and see the results; learners see what is
// assigned to them. Only work done through a module is recorded here: practice outside a module is never shown to anyone.
import { env } from 'cloudflare:workers';
import { postOf, cleanPost } from './posttest.js';

export const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
export const say = (error, status) => json({ error }, status);
const HOUR = 3600_000;

export const CATEGORIES = ['Heart', 'Lungs', 'Kidneys', 'Brain', 'Nerves and spine', 'Blood vessels', 'Blood and labs', 'Hormones', 'Digestive', 'Reproductive', 'Bones and joints', 'Eyes, ears and skin', 'Surgery', 'Whole patient', 'Skills and devices', 'EKG'];
const SIMS = ['heart', 'lungs', 'renal', 'brain-sim', 'nervous-system', 'vascular', 'blood', 'endocrine', 'digestive', 'reproductive', 'musculoskeletal', 'senses', 'surgery', 'whole'];
// what a step may point at: a case with questions, a simulator, one case in a simulator ("heart:hfref"), or a quiz from a simulator's questions
const REF = { case: /^[a-z0-9-]{1,40}$/, sim: new RegExp(`^(${SIMS.join('|')})$`), simcase: new RegExp(`^(${SIMS.join('|')}):[\\w.-]{1,80}$`), quiz: new RegExp(`^(${SIMS.join('|')})$`) };
const MAX_STEPS = 40, MAX_MODULES = 800, MAX_DETAIL = 6000;
const DAY = /^20\d\d-\d\d-\d\d$/, isDay = d => DAY.test(d) && !isNaN(Date.parse(d));
const MAX_GROUPS = 100;
export const newId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 12);

/** The signed-in person with their organization and whether they teach. */
export async function who(me) {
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

/** SQL: module m is assigned to the person whose id is ?1. */
export const FOR_ME = `(m.toAll = 1 OR EXISTS (SELECT 1 FROM assigned a WHERE a.moduleId = m.id AND (a.target = 'u:' || ?1 OR a.target IN (SELECT 'c:' || groupId FROM groupmember WHERE userId = ?1))))`;
const LEARNERS = "SELECT id, email, name, studentId, lastSignIn, (role = 'admin' OR instructor = 1) AS staff FROM user WHERE orgId IS ? ORDER BY CASE name WHEN '' THEN email ELSE name END COLLATE NOCASE, email";

/** The classes of an organization, each with the ids of its learners. */
async function groupsOf(orgId) {
  const [g, gm] = await env.DB.batch([
    env.DB.prepare('SELECT id, name FROM classgroup WHERE orgId IS ? ORDER BY name COLLATE NOCASE').bind(orgId),
    env.DB.prepare('SELECT groupId, userId FROM groupmember WHERE groupId IN (SELECT id FROM classgroup WHERE orgId IS ?)').bind(orgId),
  ]);
  return g.results.map(x => ({ ...x, people: gm.results.filter(r => r.groupId === x.id).map(r => r.userId) }));
}
/** Adds to each module who it is assigned to: {all, classes, people}. */
async function withTargets(orgId, mods) {
  const { results } = await env.DB.prepare('SELECT moduleId, target FROM assigned WHERE moduleId IN (SELECT id FROM module WHERE orgId IS ?)').bind(orgId).all();
  const of = (m, kind) => results.filter(r => r.moduleId === m.id && r.target.startsWith(kind)).map(r => r.target.slice(2));
  return mods.map(m => ({ ...out(m), to: { all: !!m.toAll, classes: of(m, 'c:'), people: of(m, 'u:') } }));
}
/** The database steps that assign a module, or an answer that says why not. Classes and people must be of its organization. */
async function targets(moduleId, orgId, to) {
  const ids = v => Array.isArray(v) && v.length <= 2000 && v.every(x => typeof x === 'string') ? [...new Set(v)] : null;
  const c = to && ids(to.classes ?? []), u = to && ids(to.people ?? []);
  if (!c || !u || typeof to.all !== 'boolean') return { error: say('Not allowed.', 400) };
  const { n } = await env.DB.prepare('SELECT (SELECT COUNT(*) FROM classgroup WHERE orgId IS ?1 AND id IN (SELECT value FROM json_each(?2))) + (SELECT COUNT(*) FROM user WHERE orgId IS ?1 AND id IN (SELECT value FROM json_each(?3))) AS n')
    .bind(orgId, JSON.stringify(c), JSON.stringify(u)).first();
  if (n !== c.length + u.length) return { error: say('A class or student is not there any more. Reload the page.', 409) };
  const list = to.all ? [] : [...c.map(x => 'c:' + x), ...u.map(x => 'u:' + x)];
  return { run: [
    env.DB.prepare('UPDATE module SET toAll = ? WHERE id = ?').bind(to.all ? 1 : 0, moduleId),
    env.DB.prepare('DELETE FROM assigned WHERE moduleId = ?').bind(moduleId),
    env.DB.prepare('INSERT INTO assigned (moduleId, target) SELECT ?1, value FROM json_each(?2)').bind(moduleId, JSON.stringify(list)),
  ] };
}
/** Takes a person out of every class and single assignment, for when they are removed or move to another organization. */
export const leaveGroups = id => [env.DB.prepare('DELETE FROM groupmember WHERE userId = ?').bind(id), env.DB.prepare("DELETE FROM assigned WHERE target = 'u:' || ?").bind(id)];

const out = m => ({ id: m.id, name: m.name, category: m.category, goal: m.goal, opensOn: m.opensOn, dueOn: m.dueOn, steps: JSON.parse(m.steps), post: postOf(m) });
const forStudent = m => { const { picks, ...post } = m.post; return { ...m, post }; };   // which questions were chosen stays with the instructors
// a day starts earlier east of here, so the server opens a module half a day early; the page itself goes by the reader's own calendar
export const isOpen = m => !m.opensOn || Date.now() >= Date.parse(m.opensOn + 'T00:00:00Z') - 14 * HOUR;
export const mine = (w, m) => w.admin || (w.staff && m.orgId === w.orgId);

export async function classes(route, me, body, url) {
  switch (route) {
    case 'GET /api/classes': {
      const w = await who(me), about = { email: me.email, staff: w.staff, admin: w.admin };
      const one = url.searchParams.get('module');
      if (one) {   // "Preview as a learner": the module as learners see it, with nobody's work
        const m = await env.DB.prepare('SELECT * FROM module WHERE id = ?').bind(one).first();
        if (!m || m.removedAt || !mine(w, m)) return say('That module is not there any more.', 404);
        return json({ me: about, preview: true, modules: [forStudent(out(m))], work: [], tests: [] });
      }
      const [mods, work, tests] = await env.DB.batch([
        env.DB.prepare(`SELECT * FROM module m WHERE orgId IS ?2 AND removedAt IS NULL AND (?3 OR ${FOR_ME}) ORDER BY createdAt`).bind(me.id, w.orgId, w.staff ? 1 : 0),
        env.DB.prepare('SELECT moduleId, stepId, seconds, finishedAt, score, total FROM stepwork WHERE userId = ?').bind(me.id),
        env.DB.prepare('SELECT id, moduleId, n, finishedAt, score, total, pass, passed FROM posttest WHERE userId = ? ORDER BY n').bind(me.id),
      ]);
      return json({ me: about, modules: mods.results.map(m => forStudent(out(m))), work: work.results, tests: tests.results });
    }
    case 'POST /api/step': return record(me, body);
  }
  if (!/ \/api\/(modules|results|groups|assign|restore)$/.test(route)) return null;
  const w = await who(me);
  if (!w.staff) return say('Only instructors can do this.', 403);
  switch (route) {
    case 'GET /api/modules': {
      const s = await scope(w, url.searchParams.get('org')); if (s.error) return s.error;
      const { results: every } = await env.DB.prepare('SELECT * FROM module WHERE orgId IS ? ORDER BY createdAt').bind(s.orgId).all();
      const results = every.filter(m => !m.removedAt), gone = every.filter(m => m.removedAt).map(m => ({ id: m.id, name: m.name, category: m.category, steps: JSON.parse(m.steps).length, removedAt: m.removedAt }));
      // with work=1 also how far everyone is: steps finished and points, first quizzes left out because they come before the teaching
      const [people, work, tests] = await env.DB.batch([
        env.DB.prepare(LEARNERS).bind(s.orgId),
        env.DB.prepare('SELECT userId, moduleId, stepId, finishedAt IS NOT NULL AS done, score, total, seconds, updatedAt FROM stepwork WHERE moduleId IN (SELECT id FROM module WHERE orgId IS ?) AND ?').bind(s.orgId, url.searchParams.get('work') === '1' ? 1 : 0),
        env.DB.prepare('SELECT id, userId, moduleId, n, finishedAt, score, total, pass, passed FROM posttest WHERE finishedAt IS NOT NULL AND moduleId IN (SELECT id FROM module WHERE orgId IS ?) AND ? ORDER BY n').bind(s.orgId, url.searchParams.get('work') === '1' ? 1 : 0),
      ]);
      return json({ admin: w.admin, orgs: await orgsFor(w), org: s.orgId ?? 'none', modules: await withTargets(s.orgId, results), removed: gone, classes: await groupsOf(s.orgId), people: people.results.filter(p => !p.staff).map(({ staff, ...p }) => p), work: work.results, tests: tests.results });
    }
    case 'POST /api/modules': case 'PATCH /api/modules': return saveModule(w, body, route.startsWith('POST'));
    case 'DELETE /api/modules': {   // removed modules keep their results and can be brought back; "forever" erases them
      const m = typeof body.id === 'string' && await env.DB.prepare('SELECT id, orgId, removedAt FROM module WHERE id = ?').bind(body.id).first();
      if (!m || !mine(w, m)) return say('Not found.', 404);
      if (body.forever !== true) { if (!m.removedAt) await env.DB.prepare('UPDATE module SET removedAt = ? WHERE id = ?').bind(new Date().toISOString(), m.id).run(); return json({ ok: true }); }
      await env.DB.batch([env.DB.prepare('DELETE FROM stepwork WHERE moduleId = ?').bind(m.id), env.DB.prepare('DELETE FROM posttest WHERE moduleId = ?').bind(m.id), env.DB.prepare('DELETE FROM assigned WHERE moduleId = ?').bind(m.id), env.DB.prepare('DELETE FROM module WHERE id = ?').bind(m.id)]);
      return json({ ok: true });
    }
    case 'POST /api/restore': {
      const m = typeof body.id === 'string' && await env.DB.prepare('SELECT id, orgId FROM module WHERE id = ?').bind(body.id).first();
      if (!m || !mine(w, m)) return say('That module is not there any more.', 404);
      await env.DB.prepare('UPDATE module SET removedAt = NULL WHERE id = ?').bind(m.id).run();
      return json({ ok: true });
    }
    case 'POST /api/assign': {
      const m = typeof body.id === 'string' && await env.DB.prepare('SELECT id, orgId FROM module WHERE id = ?').bind(body.id).first();
      if (!m || !mine(w, m)) return say('That module is not there any more.', 404);
      const t = await targets(m.id, m.orgId, body.to); if (t.error) return t.error;
      await env.DB.batch(t.run);
      return json({ ok: true });
    }
    case 'POST /api/groups': case 'PATCH /api/groups': return saveGroup(w, body, route.startsWith('POST'));
    case 'DELETE /api/groups': {
      const g = typeof body.id === 'string' && await env.DB.prepare('SELECT id, orgId FROM classgroup WHERE id = ?').bind(body.id).first();
      if (!g || !mine(w, g)) return say('That class is not there any more.', 404);
      await env.DB.batch([env.DB.prepare('DELETE FROM groupmember WHERE groupId = ?').bind(g.id), env.DB.prepare("DELETE FROM assigned WHERE target = 'c:' || ?").bind(g.id), env.DB.prepare('DELETE FROM classgroup WHERE id = ?').bind(g.id)]);
      return json({ ok: true });
    }
    case 'GET /api/results': {
      const s = await scope(w, url.searchParams.get('org')); if (s.error) return s.error;
      const { results: mods } = await env.DB.prepare('SELECT * FROM module WHERE orgId IS ? AND removedAt IS NULL ORDER BY createdAt').bind(s.orgId).all();
      const m = mods.find(x => x.id === url.searchParams.get('module')) || mods[0];
      const base = { admin: w.admin, orgs: await orgsFor(w), classes: await groupsOf(s.orgId), org: s.orgId ?? 'none', modules: mods.map(x => ({ id: x.id, name: x.name, category: x.category })) };
      if (!m) return json({ ...base, module: null, people: [] });
      const [people, work, tests] = await env.DB.batch([
        env.DB.prepare(LEARNERS).bind(s.orgId),
        env.DB.prepare('SELECT userId, stepId, startedAt, finishedAt, seconds, tries, score, total, detail, updatedAt FROM stepwork WHERE moduleId = ?').bind(m.id),
        env.DB.prepare('SELECT id, userId, n, finishedAt, score, total, pass, passed FROM posttest WHERE moduleId = ? AND finishedAt IS NOT NULL ORDER BY n').bind(m.id),
      ]);
      const by = new Map();
      for (const r of work.results) { const { userId, stepId, detail, ...rest } = r; (by.get(userId) || by.set(userId, {}).get(userId))[stepId] = { ...rest, detail: detail ? JSON.parse(detail) : null }; }
      const [module] = await withTargets(s.orgId, [m]), to = module.to, inClass = new Set([...to.people, ...base.classes.filter(c => to.classes.includes(c.id)).flatMap(c => c.people)]);
      // listed: the learners it is assigned to, and anyone who has done some of it
      return json({ ...base, module, people: people.results.filter(p => by.has(p.id) || tests.results.some(t => t.userId === p.id) || (!p.staff && (to.all || inClass.has(p.id)))).map(p => ({ id: p.id, email: p.email, name: p.name, studentId: p.studentId, lastSignIn: p.lastSignIn, work: by.get(p.id) || {}, tests: tests.results.filter(t => t.userId === p.id).map(({ userId, ...t }) => t) })) });
    }
  }
  return null;
}

/** Adds time to a step and, the first time it is finished, keeps the score and first answers. */
async function record(me, { work, seconds = 0, start, done, score = null, total = null, detail = null }) {
  const [mid, sid] = String(work || '').split('.');
  const m = mid && sid && await env.DB.prepare('SELECT * FROM module WHERE id = ?').bind(mid).first();
  if (!m || m.removedAt || !JSON.parse(m.steps).some(s => s.id === sid)) return say('That step is not there any more.', 404);
  const w = await who(me);
  if (m.orgId !== w.orgId) return say('This module belongs to another organization, so nothing is saved.', 403);
  if (!w.staff && !await env.DB.prepare(`SELECT 1 FROM module m WHERE m.id = ?2 AND ${FOR_ME}`).bind(me.id, mid).first()) return say('This module is not assigned to you any more, so nothing is saved.', 403);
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

/** Makes or changes a class: its name, its learners, or both. */
async function saveGroup(w, { id, org, name, people }, isNew) {
  if (name !== undefined || isNew) {
    name = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
    if (!name || name.length > 80) return say('Give the class a name of up to 80 letters.', 400);
  }
  if (people !== undefined && !(Array.isArray(people) && people.length <= 2000 && people.every(x => typeof x === 'string'))) return say('Not allowed.', 400);
  const g = isNew ? null : typeof id === 'string' && await env.DB.prepare('SELECT id, orgId, name FROM classgroup WHERE id = ?').bind(id).first();
  if (!isNew && (!g || !mine(w, g))) return say('That class is not there any more.', 404);
  const s = isNew ? await scope(w, org) : { orgId: g.orgId }; if (s.error) return s.error;
  const { results: had } = await env.DB.prepare('SELECT id, name FROM classgroup WHERE orgId IS ?').bind(s.orgId).all();
  if (name !== undefined && had.some(x => x.id !== id && x.name.toLowerCase() === name.toLowerCase())) return say('There is already a class with that name.', 409);
  if (isNew && had.length >= MAX_GROUPS) return say('That is too many classes. Remove one first.', 409);
  if (isNew) id = newId();
  const run = [isNew ? env.DB.prepare('INSERT INTO classgroup (id, orgId, name, createdAt) VALUES (?, ?, ?, ?)').bind(id, s.orgId, name, new Date().toISOString())
    : env.DB.prepare('UPDATE classgroup SET name = ? WHERE id = ?').bind(name ?? g.name, id)];
  if (people !== undefined) run.push(env.DB.prepare('DELETE FROM groupmember WHERE groupId = ?').bind(id),
    env.DB.prepare('INSERT INTO groupmember (groupId, userId) SELECT ?1, id FROM user WHERE orgId IS ?2 AND id IN (SELECT value FROM json_each(?3))').bind(id, s.orgId, JSON.stringify(people)));
  await env.DB.batch(run);
  return json({ id });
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

async function saveModule(w, { id, org, name, category, goal = '', opensOn = null, dueOn = null, steps, to, post }, isNew) {
  name = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
  goal = typeof goal === 'string' ? goal.trim() : '';
  if (!name || name.length > 120) return say('Give the module a name of up to 120 letters.', 400);
  if (!CATEGORIES.includes(category)) return say('Choose a category.', 400);
  if (goal.length > 600) return say('Keep the goal under 600 letters.', 400);
  if ((opensOn !== null && !isDay(opensOn)) || (dueOn !== null && !isDay(dueOn))) return say('Check the dates.', 400);
  if (opensOn && dueOn && dueOn < opensOn) return say('The due date is before the day it opens.', 400);
  const list = cleanSteps(steps), test = cleanPost(post);
  if (!test) return say('Check the post test settings.', 400);
  if (!list) return say(`A module can have up to ${MAX_STEPS} steps. Reload the page and try again.`, 400);
  const now = new Date().toISOString();
  if (isNew) {
    const s = await scope(w, org); if (s.error) return s.error;
    const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM module WHERE orgId IS ? AND removedAt IS NULL').bind(s.orgId).first();
    if (n >= MAX_MODULES) return say('That is too many modules. Remove one first.', 409);
    id = newId();
    const t = to === undefined ? { run: [] } : await targets(id, s.orgId, to); if (t.error) return t.error;
    await env.DB.batch([env.DB.prepare('INSERT INTO module (id, orgId, name, category, goal, opensOn, dueOn, steps, post, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, s.orgId, name, category, goal, opensOn, dueOn, JSON.stringify(list), test, now, now), ...t.run]);
    return json({ id, steps: list });
  }
  const m = typeof id === 'string' && await env.DB.prepare('SELECT id, orgId, post FROM module WHERE id = ?').bind(id).first();
  if (!m || !mine(w, m)) return say('That module is not there any more.', 404);
  const t = to === undefined ? { run: [] } : await targets(id, m.orgId, to); if (t.error) return t.error;
  // work on a step that was taken out of the module goes with it
  await env.DB.batch([
    env.DB.prepare('UPDATE module SET name = ?, category = ?, goal = ?, opensOn = ?, dueOn = ?, steps = ?, post = ?, updatedAt = ? WHERE id = ?').bind(name, category, goal, opensOn, dueOn, JSON.stringify(list), post === undefined ? m.post : test, now, id),
    env.DB.prepare('DELETE FROM stepwork WHERE moduleId = ?1 AND stepId NOT IN (SELECT value FROM json_each(?2))').bind(id, JSON.stringify(list.map(s => s.id))),
    ...t.run,
  ]);
  return json({ id, steps: list });
}
