// Anatomy+ with accounts. Every request comes here first: signed-out people get the welcome page and the legal pages,
// signed-in people get the simulators and their class modules, instructors also get results and the module builder,
// EVBOhealth admins also get the admin page, the only place where organizations, people and instructors are changed.
import { env, waitUntil } from 'cloudflare:workers';
import { auth, keyed } from './auth.js';
import { classes, isStaff, FOR_ME, leaveGroups } from './classes.js';
import { posttest } from './posttest.js';

// Exact addresses that need no sign-in. Keep this a list of exact names, never a "starts with" test.
const OPEN = new Set([
  '/welcome/', '/welcome/welcome.css', '/welcome/welcome.js', '/welcome/inter.woff2', '/welcome/icon.png',
  '/welcome/s-brain.jpg', '/welcome/s-heart.jpg', '/welcome/s-lungs.jpg', '/welcome/s-kidney.jpg',
  '/terms', '/terms.html', '/privacy', '/privacy.html', '/disclaimer', '/disclaimer.html', '/support', '/support.html', '/sw.js',
]);
// What may be saved to an account: exam records, the review deck, quiz stats, the home page order and favorite views.
const SAVED = /^(examx:[\w-]{1,40}(:opt)?|qzStats|qzPos|qzN|simOrder|simFavs|mix\.practice|vf:.{1,120})$/;
const MAX_VALUE = 900_000, MAX_KEYS = 300, MAX_ADD = 500;
const EMAIL = /^[^\s@<>"',;:\\()[\]]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const HOUR = 3600_000;
const WORK = /^[a-z0-9]{1,16}\.[a-z0-9]{1,16}$/;   // module id, a dot, step id

const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { 'cache-control': 'no-store', ...headers } });
const say = (error, status) => json({ error }, status);

export default {
  async fetch(request) {
    let res;
    try { res = await handle(request); }
    catch (e) { console.error(e && e.stack || e); res = say('Something went wrong on our side. Please try again.', 500); }
    res = new Response(res.body, res);
    const h = res.headers;
    h.set('x-content-type-options', 'nosniff');
    h.set('referrer-policy', 'strict-origin-when-cross-origin');
    h.set('x-frame-options', 'SAMEORIGIN');
    h.set('x-robots-tag', 'noindex');
    if (env.BASE_URL.startsWith('https:')) h.set('strict-transport-security', 'max-age=31536000');
    return res;
  },
};

/** Where someone starts: instructors, and learners with assigned modules, on their classes; everyone else on the simulators. */
async function home(user) {
  const m = await env.DB.prepare(`SELECT 1 FROM user u LEFT JOIN module m ON m.orgId = u.orgId WHERE u.id = ?1 AND u.orgId IS NOT NULL AND u.role != 'admin' AND (u.instructor = 1 OR (m.id IS NOT NULL AND ${FOR_ME})) LIMIT 1`).bind(user.id).first();
  return m ? '/welcome/classes' : '/';
}

async function handle(request) {
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32) return say('Sign-in is not set up yet.', 503);
  const url = new URL(request.url), path = url.pathname;
  if (path.startsWith('/api/')) return api(request, url, path);
  if (request.method !== 'GET' && request.method !== 'HEAD') return say('Not allowed.', 405);

  const wantsPage = request.headers.get('sec-fetch-mode') === 'navigate' || (request.headers.get('accept') || '').includes('text/html');
  if (path === '/school' || path.startsWith('/school/')) return new Response(null, { status: 301, headers: { location: '/institution/' + path.slice(8) + url.search } });   // the old name of that folder
  if (OPEN.has(path)) {
    const u = path === '/welcome/' && await session(request); if (u) return go(await home(u));
    return open(await env.ASSETS.fetch(request), path);
  }
  // pages are checked against the database every time; the many files behind a page may use a check up to a minute old
  const me = wantsPage ? await session(request) : await recent(request);
  if (!me) {
    if (!wantsPage) return say('Please sign in.', 401);
    return go(path === '/' ? '/welcome/' : '/welcome/?next=' + encodeURIComponent(path + url.search));
  }
  // opening the site itself (typed, bookmarked, from a link elsewhere) starts on the first page; its own links to / always reach the simulators
  if (path === '/' && !url.search && /^(none|same-site|cross-site)$/.test(request.headers.get('sec-fetch-site')) && request.headers.get('cache-control') !== 'max-age=0') {   // max-age=0: a reload
    const h = await home(me); if (h !== '/') return go(h);
  }
  if (path.startsWith('/posttest/')) return say('Not found.', 404);   // the question bank with its answers: only src/posttest.js reads it
  if (/^\/welcome\/account(\.html)?\/?$/.test(path)) return go('/welcome/organization');   // the old name of that page
  if (/^\/welcome\/(admin|people)(\.html)?\/?$/.test(path) && (me.role !== 'admin' || path.includes('people'))) return go(me.role === 'admin' ? '/welcome/admin' : '/welcome/organization');
  if (/^\/welcome\/(results|builder|students)(\.html)?\/?$/.test(path) && !await isStaff(me)) return go('/welcome/classes');
  return page(request, me);
}

const go = to => new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } });

const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
function open(res, path) {
  res = new Response(res.body, res);
  if (path.startsWith('/welcome/')) res.headers.set('content-security-policy', CSP);
  if (path === '/welcome/') res.headers.set('cache-control', 'no-store');
  return res;
}

// ---------- the simulators ----------
async function page(request, me) {
  const headers = new Headers(request.headers);
  const maybeHtml = !/\.(js|css|png|jpe?g|webp|svg|woff2?|bin|mpk|json|wasm|mp3|txt)$/i.test(new URL(request.url).pathname);
  if (maybeHtml) { headers.delete('if-none-match'); headers.delete('if-modified-since'); headers.delete('range'); }
  let res = await env.ASSETS.fetch(new Request(request, { headers }));
  res = new Response(res.body, res);
  const own = new URL(request.url).pathname.startsWith('/welcome/');
  if (!(res.headers.get('content-type') || '').includes('text/html')) {
    res.headers.set('cache-control', (res.headers.get('cache-control') || 'max-age=0, must-revalidate').replace('public', 'private'));
    return res;
  }
  res.headers.set('cache-control', 'private, no-cache');
  if (own) res.headers.set('content-security-policy', CSP);
  if (!res.body || res.status !== 200 || (own && !/\/(organization|admin)(\.html)?$/.test(new URL(request.url).pathname))) return res;
  const { rev } = await env.DB.prepare('SELECT COALESCE(MAX(rev), 0) AS rev FROM progress WHERE userId = ?').bind(me.id).first();
  res.headers.delete('etag'); res.headers.delete('content-length');
  // a page opened as a step of a class module also gets the script that counts time on it (see welcome/track.js)
  const tag = `<script src="/welcome/sync.js?v=8" data-u="${encodeURIComponent(me.id)}" data-rev="${rev}" data-role="${me.role === 'admin' ? 'admin' : 'member'}"></script>`
    + (!own && WORK.test(new URL(request.url).searchParams.get('work') || '') ? '<script src="/welcome/track.js?v=4"></script>' : '');
  return new Response(addToHead(res.body, tag), res);
}

/** Puts one tag at the start of <head>. Only the first piece of the page is read; the rest streams through untouched. */
function addToHead(body, tag) {
  const { readable, writable } = new IdentityTransformStream();
  waitUntil((async () => {
    const reader = body.getReader(), w = writable.getWriter();
    let bytes = new Uint8Array(0), done = false, m = null;
    while (!done && !m && bytes.length < 65536) {
      const r = await reader.read();
      done = r.done;
      if (r.value) { const b = new Uint8Array(bytes.length + r.value.length); b.set(bytes); b.set(r.value, bytes.length); bytes = b; }
      m = /<head[^>]*>/i.exec(new TextDecoder('latin1').decode(bytes));   // one letter per byte, so positions match
    }
    const at = m ? m.index + m[0].length : 0;
    await w.write(bytes.slice(0, at));
    await w.write(new TextEncoder().encode(tag));
    if (at < bytes.length) await w.write(bytes.slice(at));
    if (done) return w.close();
    reader.releaseLock(); w.releaseLock();
    await body.pipeTo(writable);
  })().catch(() => {}));
  return readable;
}

// ---------- who is asking ----------
async function session(request) {
  if (!/anatomyplus\.session_token=/.test(request.headers.get('cookie') || '')) return null;
  const s = await auth().api.getSession({ headers: request.headers, query: { disableRefresh: true } });
  // the database is asked for the organization each time, so an end date works for people who are already signed in
  return s && !await ended(s.user) ? { id: s.user.id, email: s.user.email, role: s.user.role } : null;
}
/** The name of this person's organization if its last day has passed (in every US time zone), else null. Admins always get in. */
async function ended(user) {
  if (user.role === 'admin') return null;
  const o = await env.DB.prepare('SELECT o.name, o.endsOn FROM user u JOIN organization o ON o.id = u.orgId WHERE u.id = ? AND o.endsOn IS NOT NULL').bind(user.id).first();
  return o && Date.now() >= Date.parse(o.endsOn + 'T00:00:00Z') + 36 * HOUR ? o.name : null;
}
const seen = new Map();
async function recent(request) {
  const c = /anatomyplus\.session_token=([^;]+)/.exec(request.headers.get('cookie') || '');
  if (!c) return null;
  const hit = seen.get(c[1]);
  if (hit && hit.until > Date.now()) return hit.me;
  const me = await session(request);
  if (seen.size > 2000) seen.clear();
  if (me) seen.set(c[1], { me, until: Date.now() + 60_000 }); else seen.delete(c[1]);
  return me;
}

/** Counts one use of `name`; false once `max` is passed within `ms`. */
async function allow(name, max, ms) {
  const now = Date.now();
  const r = await env.DB.prepare(`INSERT INTO limits (key, count, resetAt) VALUES (?1, 1, ?2)
    ON CONFLICT (key) DO UPDATE SET count = CASE WHEN resetAt <= ?3 THEN 1 ELSE count + 1 END, resetAt = CASE WHEN resetAt <= ?3 THEN ?2 ELSE resetAt END
    RETURNING count`).bind(await keyed(name), now + ms, now).first();
  if (Math.random() < 0.02) waitUntil(env.DB.prepare('DELETE FROM limits WHERE resetAt < ?').bind(now).run().catch(() => {}));
  return r.count <= max;
}

const inner = (request, path, body) => auth().handler(new Request(env.BASE_URL + '/api/auth' + path, {
  method: 'POST', body: JSON.stringify(body),
  headers: { 'content-type': 'application/json', origin: env.BASE_URL, cookie: request.headers.get('cookie') || '' },
}));

// ---------- the addresses the pages use ----------
async function api(request, url, path) {
  const write = request.method !== 'GET';
  let body = {};
  if (write) {
    if (request.headers.get('origin') !== env.BASE_URL) return say('Please reload the page and try again.', 403);
    if (!(request.headers.get('content-type') || '').startsWith('application/json')) return say('Not allowed.', 415);
    if (+request.headers.get('content-length') > MAX_VALUE * 2) return say('Too large.', 413);
    try { body = await request.json(); } catch { return say('Not allowed.', 400); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return say('Not allowed.', 400);
  }
  const route = request.method + ' ' + path, ip = request.headers.get('cf-connecting-ip') || 'none';

  if (route === 'POST /api/code') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!EMAIL.test(email) || email.length > 254) return say('Check the email address and try again.', 400);
    if (!await allow('code-ip:' + ip, 150, HOUR)) return say('Too many tries from this network. Wait an hour and try again.', 429);
    if (!await allow('code:' + email, 8, HOUR)) return say('Too many codes for this email. Wait an hour and try again.', 429);
    const r = await inner(request, '/email-otp/send-verification-otp', { email, type: 'sign-in' });
    if (r.status >= 500) return say('Something went wrong on our side. Please try again.', 500);
    return json({ ok: true });   // the same answer whether or not the email is on the list
  }
  if (route === 'POST /api/signin') {
    const email = String(body.email || '').trim().toLowerCase(), otp = String(body.code || '').replace(/\D/g, '');
    if (!EMAIL.test(email) || otp.length !== 6) return say('Enter the 6-digit code from the email.', 400);
    if (!await allow('try-ip:' + ip, 300, HOUR) || !await allow('try:' + email, 30, HOUR)) return say('Too many tries. Wait an hour and try again.', 429);
    const r = await inner(request, '/sign-in/email-otp', { email, otp });
    if (!r.ok) return say('That code did not work. Check the email, or ask for a new code.', r.status >= 500 ? 500 : 400);
    const user = await env.DB.prepare('UPDATE user SET lastSignIn = ? WHERE email = ? RETURNING id, role').bind(new Date().toISOString(), email).first();
    const over = await ended(user);
    if (over) {
      await env.DB.prepare('DELETE FROM session WHERE userId = ?').bind(user.id).run();
      return say(`Access for ${over} has ended. Ask your institution, or write to support@evbohealth.com.`, 403);
    }
    const res = json({ ok: true, home: await home(user) });
    for (const c of r.headers.getSetCookie()) res.headers.append('set-cookie', c);
    return res;
  }

  const me = await session(request);
  if (!me) return say('Please sign in.', 401);
  switch (route) {
    case 'POST /api/signout': {
      const r = await inner(request, body.everywhere ? '/revoke-sessions' : '/sign-out', {});
      const res = json({ ok: r.ok }, r.ok ? 200 : 500);
      if (body.everywhere && r.ok) { const o = await inner(request, '/sign-out', {}); for (const c of o.headers.getSetCookie()) res.headers.append('set-cookie', c); }
      else for (const c of r.headers.getSetCookie()) res.headers.append('set-cookie', c);
      return res;
    }
    case 'GET /api/me': {
      // the only place a session is extended, so people who keep using the site stay signed in
      const s = await auth().api.getSession({ headers: request.headers, asResponse: true });
      const [{ results: [u] }, groups] = await env.DB.batch([env.DB.prepare('SELECT u.name, u.studentId, o.name AS orgName, o.endsOn FROM user u LEFT JOIN organization o ON o.id = u.orgId WHERE u.id = ?').bind(me.id),
        env.DB.prepare('SELECT g.name FROM groupmember m JOIN classgroup g ON g.id = m.groupId WHERE m.userId = ? ORDER BY g.name COLLATE NOCASE').bind(me.id)]);
      const res = json({ email: me.email, role: me.role, staff: await isStaff(me), name: u.name, studentId: u.studentId, classes: groups.results.map(g => g.name), org: u.orgName === null ? null : { name: u.orgName, endsOn: u.endsOn } });
      for (const c of s.headers.getSetCookie()) res.headers.append('set-cookie', c);
      return res;
    }
    case 'PATCH /api/me': {
      const line = (v, max) => typeof v === 'string' && v.length <= max * 4 ? v.replace(/[\p{C}\s]+/gu, ' ').trim() : null;
      const name = line(body.name, 100), studentId = line(body.studentId, 40);
      if (name === null || studentId === null || name.length > 100 || studentId.length > 40) return say('Use up to 100 letters for the name and 40 for the ID.', 400);
      await env.DB.prepare('UPDATE user SET name = ?, studentId = ?, updatedAt = ? WHERE id = ?').bind(name, studentId, new Date().toISOString(), me.id).run();
      return json({ name, studentId });
    }
    case 'DELETE /api/me':
      if (me.role === 'admin') return say('An admin account can only be removed by another admin.', 409);
      await remove(me.id);
      return json({ ok: true }, 200, { 'clear-site-data': '"cookies"' });
    case 'GET /api/progress': {
      const since = Math.max(0, parseInt(url.searchParams.get('since'), 10) || 0);
      const { results } = await env.DB.prepare('SELECT key, value, rev FROM progress WHERE userId = ? AND rev > ? ORDER BY rev').bind(me.id, since).all();
      return json({ user: me.id, items: results });
    }
    case 'PUT /api/progress': return save(me, body);
  }
  const cls = await posttest(route, me, body, url) || await classes(route, me, body, url);
  if (cls) return cls;
  if (/ \/api\/(people|orgs)$/.test(route)) {
    if (me.role !== 'admin') return say('Only admins can do this.', 403);
    switch (route) {
      case 'GET /api/people': {
        const [people, orgs] = await env.DB.batch([
          env.DB.prepare('SELECT id, email, name, studentId, role, orgId, instructor, createdAt, lastSignIn FROM user ORDER BY email'),
          env.DB.prepare('SELECT id, name, seats, endsOn FROM organization ORDER BY name'),
        ]);
        return json({ me: me.id, people: people.results, orgs: orgs.results });
      }
      case 'POST /api/people': return add(body);
      case 'PATCH /api/people': return 'orgId' in body ? move(body) : 'instructor' in body ? setInstructor(body) : setRole(me, body);
      case 'DELETE /api/people':
        if (typeof body.id !== 'string') return say('Not allowed.', 400);
        if (body.id === me.id) return say('You cannot remove yourself. Ask another admin.', 409);
        await remove(body.id);
        return json({ ok: true });
      case 'POST /api/orgs': case 'PATCH /api/orgs': return saveOrg(body, request.method === 'POST');
      case 'DELETE /api/orgs': return removeOrg(body);
    }
  }
  return say('Not found.', 404);
}

/** Saves one item if this device has seen the newest copy; otherwise answers 409 with the newest copy to combine with. */
async function save(me, { key, value, base }) {
  if (typeof key !== 'string' || !SAVED.test(key) || typeof value !== 'string' || !Number.isInteger(base) || base < 0) return say('Not allowed.', 400);
  if (value.length > MAX_VALUE || new TextEncoder().encode(value).length > MAX_VALUE * 1.5) return say('Too large.', 413);
  const r = await env.DB.prepare(`INSERT INTO progress (userId, key, value, rev, updatedAt)
    SELECT ?1, ?2, ?3, (SELECT COALESCE(MAX(rev), 0) + 1 FROM progress WHERE userId = ?1), ?4
    WHERE EXISTS (SELECT 1 FROM progress WHERE userId = ?1 AND key = ?2) OR (SELECT COUNT(*) FROM progress WHERE userId = ?1) < ${MAX_KEYS}
    ON CONFLICT (userId, key) DO UPDATE SET value = excluded.value, rev = excluded.rev, updatedAt = excluded.updatedAt WHERE progress.rev = ?5
    RETURNING rev`).bind(me.id, key, value, new Date().toISOString(), base).first();
  if (r) return json({ rev: r.rev });
  const now = await env.DB.prepare('SELECT value, rev FROM progress WHERE userId = ? AND key = ?').bind(me.id, key).first();
  return now ? json(now, 409) : say('Too many saved items.', 413);
}

const orgById = id => env.DB.prepare('SELECT id, name, seats, (SELECT COUNT(*) FROM user WHERE orgId = o.id) AS people FROM organization o WHERE id = ?').bind(id).first();
const room = (org, wanted) => org.seats === null || org.people + wanted <= org.seats ? null
  : say(`${org.name} has ${org.seats} seats and ${org.people} are used, so ${wanted === 1 ? 'one more does' : wanted + ' more do'} not fit. Nothing was changed.`, 409);

/** Adds people, to an organization if one is given. Someone already on the list without one joins it; nobody is moved out of another. */
async function add({ emails, orgId = null }) {
  if (!Array.isArray(emails) || !emails.length || emails.length > MAX_ADD) return say(`Add between 1 and ${MAX_ADD} emails at a time.`, 400);
  const org = orgId === null ? null : typeof orgId === 'string' && await orgById(orgId);
  if (orgId !== null && !org) return say('That organization is not there any more. Reload the page.', 404);
  const good = [], bad = [];
  for (const e of new Set(emails.map(x => String(x).trim().toLowerCase()).filter(Boolean))) (EMAIL.test(e) && e.length <= 254 ? good : bad).push(e.slice(0, 254));
  const { results: had } = await env.DB.prepare('SELECT email, orgId FROM user WHERE email IN (SELECT value FROM json_each(?))').bind(JSON.stringify(good)).all();
  const known = new Map(had.map(u => [u.email, u.orgId]));
  const fresh = good.filter(e => !known.has(e)), joins = org ? good.filter(e => known.get(e) === null) : [];
  const elsewhere = org ? good.filter(e => known.get(e) && known.get(e) !== org.id) : [];
  const full = org && fresh.length + joins.length && room(org, fresh.length + joins.length);
  if (full) return full;
  const now = new Date().toISOString();
  const q = env.DB.prepare("INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt, role, orgId) VALUES (?, '', ?, 1, ?, ?, 'member', ?) ON CONFLICT (email) DO NOTHING");
  const work = fresh.map(e => q.bind(crypto.randomUUID(), e, now, now, org && org.id));
  if (joins.length) work.push(env.DB.prepare('UPDATE user SET orgId = ? WHERE orgId IS NULL AND email IN (SELECT value FROM json_each(?))').bind(org.id, JSON.stringify(joins)));
  if (work.length) await env.DB.batch(work);
  return json({ added: fresh.length, joined: joins.length, elsewhere, already: good.length - fresh.length - joins.length - elsewhere.length, bad });
}

async function move({ id, orgId }) {
  if (typeof id !== 'string' || (orgId !== null && typeof orgId !== 'string')) return say('Not allowed.', 400);
  const u = await env.DB.prepare('SELECT orgId FROM user WHERE id = ?').bind(id).first();
  if (!u) return say('Not found.', 404);
  if (orgId !== null && orgId !== u.orgId) {
    const org = await orgById(orgId);
    if (!org) return say('Not found.', 404);
    const full = room(org, 1);
    if (full) return full;
  }
  await env.DB.batch([env.DB.prepare('UPDATE user SET orgId = ? WHERE id = ?').bind(orgId, id), ...(orgId !== u.orgId ? leaveGroups(id) : [])]);
  return json({ ok: true });
}

async function saveOrg({ id, name, seats = null, endsOn = null }, isNew) {
  name = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
  if (!name || name.length > 120) return say('Give the organization a name of up to 120 letters.', 400);
  if (seats !== null && !(Number.isInteger(seats) && seats >= 1 && seats <= 100000)) return say('Seats must be a whole number, or empty for no limit.', 400);
  if (endsOn !== null && !(/^20\d\d-\d\d-\d\d$/.test(endsOn) && !isNaN(Date.parse(endsOn)))) return say('Check the last day of access.', 400);
  const twin = await env.DB.prepare('SELECT id FROM organization WHERE name = ?').bind(name).first();
  if (twin && twin.id !== id) return say('There is already an organization with that name.', 409);
  if (isNew) {
    id = crypto.randomUUID();
    await env.DB.prepare('INSERT INTO organization (id, name, seats, endsOn, createdAt) VALUES (?, ?, ?, ?, ?)').bind(id, name, seats, endsOn, new Date().toISOString()).run();
    return json({ id });
  }
  const org = typeof id === 'string' && await orgById(id);
  if (!org) return say('Not found.', 404);
  if (seats !== null && seats < org.people) return say(`${org.name} already has ${org.people} people. Remove some first, or allow more seats.`, 409);
  await env.DB.prepare('UPDATE organization SET name = ?, seats = ?, endsOn = ? WHERE id = ?').bind(name, seats, endsOn, id).run();
  return json({ id });
}

/** Only an empty organization can be removed, so nobody loses progress or keeps access by accident. Its modules go with it. */
async function removeOrg({ id }) {
  if (typeof id !== 'string') return say('Not allowed.', 400);
  const none = 'NOT EXISTS (SELECT 1 FROM user WHERE orgId = ?1)', results = await env.DB.batch([
    env.DB.prepare(`DELETE FROM assigned WHERE moduleId IN (SELECT id FROM module WHERE orgId = ?1) AND ${none}`).bind(id),
    env.DB.prepare(`DELETE FROM groupmember WHERE groupId IN (SELECT id FROM classgroup WHERE orgId = ?1) AND ${none}`).bind(id),
    env.DB.prepare(`DELETE FROM classgroup WHERE orgId = ?1 AND ${none}`).bind(id),
    env.DB.prepare('DELETE FROM stepwork WHERE moduleId IN (SELECT id FROM module WHERE orgId = ?1) AND NOT EXISTS (SELECT 1 FROM user WHERE orgId = ?1)').bind(id),
    env.DB.prepare('DELETE FROM posttest WHERE moduleId IN (SELECT id FROM module WHERE orgId = ?1) AND NOT EXISTS (SELECT 1 FROM user WHERE orgId = ?1)').bind(id),
    env.DB.prepare('DELETE FROM module WHERE orgId = ?1 AND NOT EXISTS (SELECT 1 FROM user WHERE orgId = ?1)').bind(id),
    env.DB.prepare('DELETE FROM organization WHERE id = ?1 AND NOT EXISTS (SELECT 1 FROM user WHERE orgId = ?1)').bind(id),
  ]);
  return results.at(-1).meta.changes ? json({ ok: true }) : say('It still has people. Move or remove them first, or set a last day to stop their access.', 409);
}

/** Instructors build modules and see results for their own organization. */
async function setInstructor({ id, instructor }) {
  if (typeof id !== 'string' || typeof instructor !== 'boolean') return say('Not allowed.', 400);
  const r = await env.DB.prepare('UPDATE user SET instructor = ? WHERE id = ?').bind(instructor ? 1 : 0, id).run();
  return r.meta.changes ? json({ ok: true }) : say('Not found.', 404);
}

async function setRole(me, { id, role }) {
  if (typeof id !== 'string' || !['member', 'admin'].includes(role)) return say('Not allowed.', 400);
  if (id === me.id) return say('You cannot change your own role. Ask another admin.', 409);
  const r = await env.DB.prepare('UPDATE user SET role = ? WHERE id = ?').bind(role, id).run();
  return r.meta.changes ? json({ ok: true }) : say('Not found.', 404);
}

/** Removes a person with everything saved for them. */
async function remove(id) {
  const u = await env.DB.prepare('SELECT email FROM user WHERE id = ?').bind(id).first();
  if (!u) return;
  await env.DB.batch([
    ...leaveGroups(id),
    env.DB.prepare('DELETE FROM progress WHERE userId = ?').bind(id),
    env.DB.prepare('DELETE FROM stepwork WHERE userId = ?').bind(id),
    env.DB.prepare('DELETE FROM posttest WHERE userId = ?').bind(id),
    env.DB.prepare('DELETE FROM session WHERE userId = ?').bind(id),
    env.DB.prepare('DELETE FROM account WHERE userId = ?').bind(id),
    env.DB.prepare('DELETE FROM verification WHERE identifier = ?').bind('sign-in-otp-' + u.email),
    env.DB.prepare('DELETE FROM user WHERE id = ?').bind(id),
  ]);
}
