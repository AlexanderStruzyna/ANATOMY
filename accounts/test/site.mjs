// Starts the site on this computer with an empty database and tries it: getting in without an account, codes, roles,
// saved progress on two devices, sign-out on a shared computer. Usage: node test/site.mjs [folder for screenshots]
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname), root = path.join(here, '..'), repo = path.join(root, '..');
const PORT = 8799, B = `http://localhost:${PORT}`, shots = process.argv[2];
const { chromium } = createRequire(import.meta.url)('playwright');
const state = fs.mkdtempSync(path.join(os.tmpdir(), 'acct-'));
const wr = (...a) => execFileSync('npx', ['wrangler', ...a, '--persist-to', state], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const sql = q => JSON.parse(wr('d1', 'execute', 'DB', '--local', '--json', '--command', q))[0].results;
let bad = 0, n = 0;
const ok = (c, what) => { n++; if (!c) { bad++; console.log('FAIL', what); } else console.log('ok  ', what); };

wr('d1', 'migrations', 'apply', 'DB', '--local');
const now = new Date().toISOString();
sql(`INSERT INTO user (id, email, createdAt, updatedAt, role) VALUES ('adm', 'admin@example.com', '${now}', '${now}', 'admin')`);
const dev = spawn('npx', ['wrangler', 'dev', '--port', PORT, '--persist-to', state, '--var', `BASE_URL:${B}`], { cwd: root, detached: true });
let log = ''; dev.stdout.on('data', d => { log += d; }); dev.stderr.on('data', d => { log += d; });
process.on('exit', () => { try { process.kill(-dev.pid); } catch { /* gone */ } });
for (let i = 0; i < 90 && !log.includes('Ready on'); i++) await new Promise(r => setTimeout(r, 500));

const J = { 'content-type': 'application/json', origin: B };
const req = (p, o = {}) => fetch(B + p, { redirect: 'manual', ...o });
const post = (p, b, h = {}, method = 'POST') => req(p, { method, headers: { ...J, ...h }, body: JSON.stringify(b) });
const mails = to => [...log.matchAll(/To: (\S+)\s+Subject: (\d{3}) (\d{3}) is/g)].filter(m => m[1] === to).map(m => m[2] + m[3]);
const code = async (to, had = 0) => { for (let i = 0; i < 50; i++) { const m = mails(to); if (m.length > had) return m.at(-1); await new Promise(r => setTimeout(r, 100)); } };
const cookieOf = r => r.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
const login = async email => { const had = mails(email).length; await post('/api/code', { email }); return cookieOf(await post('/api/signin', { email, code: await code(email, had) })); };

// ---------- 1. nothing opens without an account ----------
const openNames = new Set(['terms.html', 'privacy.html', 'disclaimer.html', 'support.html', 'sw.js', 'welcome/welcome.css', 'welcome/welcome.js', 'welcome/inter.woff2', 'welcome/icon.png', 'welcome/s-brain.jpg', 'welcome/s-heart.jpg', 'welcome/s-lungs.jpg', 'welcome/s-kidney.jpg', 'welcome/index.html']);
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: repo, maxBuffer: 1e8 }).toString().trim().split('\n').filter(f => !openNames.has(f) || f === 'welcome/index.html');
const leaks = []; let at = 0;
await Promise.all(Array.from({ length: 24 }, async () => { while (at < files.length) {
  const f = files[at++], p = '/' + f.split('/').map(encodeURIComponent).join('/');
  const a = await req(p), t = await a.text(); if (a.status !== 401 || t.length > 100) leaks.push(f);
  if (/html$/.test(f)) { const b = await req(p, { headers: { accept: 'text/html' } }); await b.text(); if (b.status !== 302) leaks.push(f + ' as page'); }
} }));
ok(!leaks.length, `all ${files.length} files refuse signed-out visitors ${leaks.slice(0, 5)}`);
for (const p of ['/welcome/..%2fheart/index.html', '/welcome/%2e%2e/heart/', '//heart/', '/welcome//../heart/', '/WELCOME/../heart/index.html', '/welcome/;/../../heart/index.html', '/terms/../heart/', '/terms%00/heart/', '/heart/?x=/welcome/', '/accounts/.dev.vars', '/.git/config', '/welcome/people', '/welcome/admin', '/welcome/account', '/welcome/sync.js', '/api/people', '/api/me', '/api/progress', '/api/auth/get-session', '/api/auth/list-sessions'])
  { const r = await req(p, { headers: { accept: 'text/html' } }), t = await r.text(); ok(r.status >= 300 && r.status < 500 && !/simulator/i.test(t), `signed out ${p} gives ${r.status}`); }
for (const c of ['anatomyplus.session_token=abc', 'anatomyplus.session_token=adm.adm', 'anatomyplus.session_token=' + encodeURIComponent("' OR 1=1 --.x")])
  ok((await req('/heart/index.html', { headers: { cookie: c } })).status === 401, 'made-up cookie refused');
for (const p of ['/welcome/', '/terms', '/privacy', '/support', '/disclaimer']) ok((await req(p)).status === 200, `${p} opens for everyone`);
ok((await req('/heart/', { method: 'POST' })).status === 405, 'POST to a page refused');

// ---------- 2. codes ----------
const a1 = await post('/api/code', { email: 'stranger@example.com' }), a2 = await post('/api/code', { email: 'Admin@Example.com ' });
ok(a1.status === 200 && a2.status === 200 && await a1.text() === await a2.text(), 'same answer for listed and unlisted emails');
const first = await code('admin@example.com');
ok(first && !mails('stranger@example.com').length, 'only the listed email gets a code');
ok(sql("SELECT value FROM verification").every(r => !r.value.includes(first)), 'code is not readable in the database');
ok(sql("SELECT key FROM limits").every(r => /^[0-9a-f]{64}$/.test(r.key)), 'limits hold no email or IP address');
const wrong = await post('/api/signin', { email: 'stranger@example.com', code: '123456' }), wt = await wrong.text();
const w1 = await post('/api/signin', { email: 'admin@example.com', code: first === '000000' ? '000001' : '000000' });
ok(wrong.status === 400 && w1.status === 400 && await w1.text() === wt, 'wrong code: same answer for listed and unlisted');
for (let i = 0; i < 3; i++) { const r = await post('/api/signin', { email: 'admin@example.com', code: '00000' + (i + 2) }); ok(r.status === 400 && await r.text() === wt, 'wrong again, same answer'); }
ok((await post('/api/signin', { email: 'admin@example.com', code: first })).status === 400, 'the right code stops working after 3 wrong tries');
await post('/api/code', { email: 'admin@example.com' }); const second = await code('admin@example.com', 1);
const inn = await post('/api/signin', { email: 'admin@example.com', code: second }); const admin = cookieOf(inn);
ok(inn.status === 200 && /HttpOnly/i.test(inn.headers.getSetCookie()[0]) && /SameSite=Lax/i.test(inn.headers.getSetCookie()[0]), 'a new code signs in, cookie is HttpOnly and SameSite');
ok(!(await inn.clone().text()).includes('token'), 'answer does not contain the session');
ok((await post('/api/signin', { email: 'admin@example.com', code: second })).status === 400, 'a code works once');
ok((await post('/api/code', { email: 'admin@example.com' }, { origin: 'https://evil.example' })).status === 403, 'other websites cannot call it');
ok((await post('/api/people', { emails: ['x@example.com'] }, { cookie: admin, origin: 'https://evil.example' })).status === 403, 'other websites cannot add people');
for (let i = 0; i < 9; i++) await (await post('/api/code', { email: 'flood@example.com' })).text();
ok((await post('/api/code', { email: 'flood@example.com' })).status === 429, 'too many codes for one email is stopped');

// ---------- 3. people ----------
const add = await (await post('/api/people', { emails: ['Nurse@Example.edu', 'nurse@example.edu', 'student@example.edu', 'gone@example.edu', 'not an email', '<img src=x>@a.com'] }, { cookie: admin })).json();
ok(add.added === 3 && add.bad.length === 2, 'admin adds people, bad addresses named');
const nurse = await login('nurse@example.edu'), gone = await login('gone@example.edu');
ok((await req('/heart/index.html', { headers: { cookie: nurse, accept: 'text/html' } })).status < 400, 'an added person gets in');
for (const [m, b] of [['GET'], ['POST', { emails: ['a@b.co'] }], ['PATCH', { id: 'adm', role: 'member' }], ['DELETE', { id: 'adm' }]])
  ok((await req('/api/people', { method: m, headers: { ...J, cookie: nurse }, body: b && JSON.stringify(b) })).status === 403, `a member cannot ${m} people`);
for (const p of ['people', 'admin', 'admin.html', 'admin/']) ok((await req('/welcome/' + p, { headers: { cookie: nurse, accept: 'text/html' } })).headers.get('location') === '/welcome/organization', `a member gets their own organization page instead of /welcome/${p}`);
ok((await req('/welcome/account', { headers: { cookie: nurse, accept: 'text/html' } })).headers.get('location') === '/welcome/organization', 'the old account address leads to it too');
ok((await req('/school/case.html?case=heart')).headers.get('location') === '/institution/case.html?case=heart', 'old /school/ addresses lead to /institution/');
ok((await post('/api/people', { id: 'adm' }, { cookie: admin }, 'DELETE')).status === 409, 'an admin cannot remove themselves');
const put = (c, b) => post('/api/progress', b, { cookie: c }, 'PUT');
await put(gone, { key: 'qzPos', value: '1', base: 0 });
const list = await (await req('/api/people', { headers: { cookie: admin } })).json(), gid = list.people.find(p => p.email === 'gone@example.edu').id;
await post('/api/people', { id: gid }, { cookie: admin }, 'DELETE');
ok((await req('/heart/', { headers: { cookie: gone, accept: 'text/html' } })).status === 302, 'a removed person is out at once');
ok(!sql(`SELECT 1 FROM progress WHERE userId = '${gid}' UNION SELECT 1 FROM session WHERE userId = '${gid}' UNION SELECT 1 FROM user WHERE id = '${gid}'`).length, 'and nothing of theirs is left');

// ---------- 3b. organizations ----------
const org = (b, m = 'POST', c = admin) => post('/api/orgs', b, { cookie: c }, m), people = (b, m = 'POST') => post('/api/people', b, { cookie: admin }, m);
const all = async () => (await req('/api/people', { headers: { cookie: admin } })).json();
for (const m of ['POST', 'PATCH', 'DELETE']) ok((await org({ name: 'Mine', id: 'x' }, m, nurse)).status === 403, `a member cannot ${m} organizations`);
ok((await post('/api/orgs', { name: 'x' })).status === 401, 'signed out cannot add organizations');
const north = (await (await org({ name: ' North  College ', seats: 2 })).json()).id, south = (await (await org({ name: 'South Hospital' })).json()).id;
ok(north && (await all()).orgs[0].name === 'North College', 'admin adds organizations');
ok((await org({ name: 'north college' })).status === 409, 'the same name twice is refused');
for (const b of [{ name: '' }, { name: 'a', seats: 0 }, { name: 'a', seats: 1.5 }, { name: 'a', seats: '5' }, { name: 'a', endsOn: '2027-13-01' }, { name: 'a', endsOn: 'soon' }, { name: { x: 1 } }]) ok((await org(b)).status === 400, 'refused: ' + JSON.stringify(b));
let o1 = await (await people({ emails: ['nurse@example.edu', 'n1@example.edu'], orgId: north })).json();
ok(o1.added === 1 && o1.joined === 1, 'adding to an organization takes in someone already on the list');
ok((await people({ emails: ['n2@example.edu'], orgId: north })).status === 409 && !(await all()).people.some(p => p.email === 'n2@example.edu'), 'no more people than seats');
o1 = await (await people({ emails: ['n1@example.edu', 's1@example.edu'], orgId: south })).json();
ok(o1.added === 1 && o1.elsewhere[0] === 'n1@example.edu', 'nobody is taken out of another organization by adding');
const s1 = (await all()).people.find(p => p.email === 's1@example.edu').id;
ok((await people({ id: s1, orgId: north }, 'PATCH')).status === 409, 'moving into a full organization is refused');
ok((await people({ id: s1, orgId: 'nope' }, 'PATCH')).status === 404, 'moving to an unknown organization is refused');
ok((await org({ id: north, name: 'North College', seats: 1 }, 'PATCH')).status === 409, 'seats cannot go below the people there');
ok((await org({ id: north }, 'DELETE')).status === 409, 'an organization with people cannot be removed');
const inside = async () => (await req('/heart/index.html', { headers: { cookie: nurse, accept: 'text/html' } })).status;
const dayFrom = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
await org({ id: north, name: 'North College', seats: 2, endsOn: dayFrom(0) }, 'PATCH'); ok(await inside() < 302 || await inside() === 307, 'still in on the last day');
await org({ id: north, name: 'North College', seats: 2, endsOn: dayFrom(-3) }, 'PATCH'); ok(await inside() === 302, 'out after the last day, even if already signed in');
const hadN = mails('nurse@example.edu').length; await post('/api/code', { email: 'nurse@example.edu' });
const late = await post('/api/signin', { email: 'nurse@example.edu', code: await code('nurse@example.edu', hadN) });
ok(late.status === 403 && /North College has ended/.test(await late.text()) && !late.headers.getSetCookie().length, 'signing in after the last day explains why');
await org({ id: north, name: 'North College', seats: 2 }, 'PATCH');
const nurse2 = await login('nurse@example.edu'); ok((await req('/heart/index.html', { headers: { cookie: nurse2, accept: 'text/html' } })).status !== 302, 'extending lets them back in');
await people({ id: s1, orgId: null }, 'PATCH'); ok((await org({ id: south }, 'DELETE')).status === 200, 'an empty organization can be removed');

// ---------- 3c. classes: modules, steps, results ----------
const mod = (c, b, m = 'POST') => post('/api/modules', b, { cookie: c }, m), step = (c, b, h = {}) => post('/api/step', b, { cookie: c, ...h });
const got = async (p, c) => { const r = await req(p, { headers: { cookie: c } }); return r.status === 200 ? r.json() : r.status; };
const ca = (await (await org({ name: 'Class A' })).json()).id, cb = (await (await org({ name: 'Class B' })).json()).id;
await people({ emails: ['la@example.edu', 'lb@example.edu', 'ta@example.edu'], orgId: ca }); await people({ emails: ['tb@example.edu', 'lz@example.edu'], orgId: cb });
const idOf = async e => (await all()).people.find(p => p.email === e).id;
ok((await post('/api/people', { id: await idOf('ta@example.edu'), instructor: true }, { cookie: nurse2 }, 'PATCH')).status === 403, 'a member cannot make an instructor');
for (const e of ['ta@example.edu', 'tb@example.edu']) await people({ id: await idOf(e), instructor: true }, 'PATCH');
const la = await login('la@example.edu'), ta = await login('ta@example.edu'), tb = await login('tb@example.edu'), lz = await login('lz@example.edu');
for (const [m, pth] of [['GET', '/api/modules'], ['POST', '/api/modules'], ['PATCH', '/api/modules'], ['DELETE', '/api/modules'], ['GET', '/api/results'], ['POST', '/api/assign'], ['POST', '/api/groups'], ['PATCH', '/api/groups'], ['DELETE', '/api/groups']])
  ok((await req(pth, { method: m, headers: { ...J, cookie: la }, body: m === 'GET' ? undefined : '{}' })).status === 403, `a learner cannot ${m} ${pth}`);
ok((await req('/api/classes')).status === 401 && (await post('/api/step', { work: 'a.b' })).status === 401, 'signed out: no modules, nothing recorded');
ok((await (await req('/api/me', { headers: { cookie: ta } })).json()).staff === true && (await (await req('/api/me', { headers: { cookie: la } })).json()).staff === false, 'the account knows who teaches');
const steps0 = [{ kind: 'quiz', ref: 'heart', name: 'First quiz', set: 'first', n: 10 }, { kind: 'case', ref: 'tamponade', name: 'Breathless and faint', mins: 15 }, { kind: 'sim', ref: 'heart', name: 'Explore the heart' }, { kind: 'simcase', ref: 'heart:septic', name: 'Septic shock' }, { kind: 'quiz', ref: 'heart', name: 'Last quiz', set: 'last', n: 10 }];
const base = { name: ' Shock ', category: 'Heart', goal: 'Tell the types apart', dueOn: '2099-01-01', steps: steps0 };
for (const [why, b] of [['no name', { ...base, name: '' }], ['unknown category', { ...base, category: 'Magic' }], ['due before it opens', { ...base, opensOn: '2099-02-01' }], ['unknown kind', { ...base, steps: [{ kind: 'link', ref: 'heart', name: 'x' }] }],
  ['a path as a step', { ...base, steps: [{ kind: 'sim', ref: '../accounts', name: 'x' }] }], ['an address as a step', { ...base, steps: [{ kind: 'simcase', ref: 'heart:x/../../y', name: 'x' }] }], ['15 questions', { ...base, steps: [{ ...steps0[0], n: 15 }] }],
  ['41 steps', { ...base, steps: Array(41).fill(steps0[2]) }], ['a step with no name', { ...base, steps: [{ kind: 'sim', ref: 'heart', name: ' ' }] }]]) ok((await mod(ta, b)).status === 400, 'module refused: ' + why);
const made = await (await mod(ta, { ...base, org: cb })).json(), M = made.id, S = made.steps.map(x => x.id);
ok(M && S.length === 5 && new Set(S).size === 5, 'an instructor builds a module');
ok((await got('/api/modules', tb)).modules.length === 0 && (await got('/api/modules', ta)).modules[0].name === 'Shock', 'it lands in the instructor\'s own class, whatever class the request names');
ok((await got('/api/classes', la)).modules[0].steps.length === 5 && (await got('/api/classes', lz)).modules.length === 0, 'learners see the modules of their own class only');
ok(await got('/api/classes?module=' + M, la) === 404 && await got('/api/classes?module=' + M, tb) === 404 && (await got('/api/classes?module=' + M, ta)).preview === true, 'only its instructors can preview a module');
ok((await mod(tb, { ...base, id: M }, 'PATCH')).status === 404 && (await mod(tb, { id: M }, 'DELETE')).status === 404, 'another class\'s instructor cannot change or remove it');
ok((await got(`/api/results?org=${ca}&module=${M}`, tb)).modules.length === 0, 'or see its results');
const W = `${M}.${S[0]}`;
ok((await step(la, { work: W, start: true })).status === 200 && (await step(la, { work: W, seconds: 30 })).status === 200, 'time on a step is recorded');
ok(sql(`SELECT seconds FROM stepwork WHERE stepId = '${S[0]}'`)[0].seconds <= 8, 'time cannot add up faster than the clock');
for (const [why, b, c, want] of [['a huge time', { work: W, seconds: 4000 }, la, 400], ['a score above the total', { work: W, done: true, score: 11, total: 10 }, la, 400], ['an unknown step', { work: M + '.nope' }, la, 404],
  ['an unknown module', { work: 'nope.' + S[0] }, la, 404], ['someone from another class', { work: W, seconds: 5 }, lz, 403], ['a huge detail', { work: W, done: true, score: 1, total: 1, detail: { a: 'x'.repeat(7000) } }, la, 413]])
  ok((await step(c, b)).status === want, 'step refused: ' + why);
ok((await step(la, { work: W, seconds: 1 }, { origin: 'https://evil.example' })).status === 403, 'other websites cannot record steps');
await step(la, { work: W, done: true, score: 7, total: 10, detail: { a: [[0, 0, 5], [1, 2, 9]] } }); await step(la, { work: W, done: true, score: 10, total: 10, detail: { a: [] } });
let res = await got(`/api/results?module=${M}`, ta), row = res.people.find(p => p.email === 'la@example.edu');
ok(row.work[S[0]].score === 7 && row.work[S[0]].detail.a.length === 2 && row.work[S[0]].tries === 1, 'the first finished score is the one that is kept');
ok(res.people.map(p => p.email).join() === 'la@example.edu,lb@example.edu', 'results list the learners of the class, not its instructor');
ok((await got('/api/classes', la)).work[0].score === 7 && !(await got('/api/classes', lz)).work.length, 'learners get their own work only');
ok((await got(`/api/results?org=${ca}&module=${M}`, admin)).people.length === 2 && (await got('/api/results', admin)).modules.length === 0, 'an admin can open any class');
// classes inside an organization, and who a module is assigned to
const group = (c, b, m = 'POST') => post('/api/groups', b, { cookie: c }, m), assign = (c, id, to) => post('/api/assign', { id, to }, { cookie: c }), sees = async c => (await got('/api/classes', c)).modules.length;
const ids = Object.fromEntries((await all()).people.map(p => [p.email.split('@')[0], p.id])), lb = await login('lb@example.edu');
const mon = (await (await group(ta, { name: ' ICU  Monday ', people: [ids.la, ids.lz] })).json()).id, tue = (await (await group(ta, { name: 'ICU Tuesday', people: [ids.lb] })).json()).id;
let B1 = await got('/api/modules?work=1', ta);
ok(B1.classes.map(c => c.name).join() === 'ICU Monday,ICU Tuesday' && B1.classes[0].people.join() === ids.la, 'an instructor makes classes, and only people of the organization can be in them');
ok(B1.people.map(p => p.email).join() === 'la@example.edu,lb@example.edu' && B1.work.some(w => w.userId === ids.la && w.done && w.score === 7) && !(await got('/api/modules', ta)).work.length, 'the overview knows how far each student is');
ok((await group(ta, { name: 'icu monday' })).status === 409 && (await group(ta, { name: ' ' })).status === 400 && (await group(ta, { name: 'x', people: 'all' })).status === 400, 'the same class name twice, no name or a wrong list is refused');
ok((await group(tb, { id: mon, name: 'Mine' }, 'PATCH')).status === 404 && (await group(tb, { id: mon }, 'DELETE')).status === 404 && (await got('/api/modules?org=' + ca, tb)).classes.length === 0, 'another organization\'s instructor cannot see, change or remove a class');
ok(await sees(la) === 1 && await sees(lb) === 1, 'a module for everyone is seen by every student');
await assign(ta, M, { all: false, classes: [tue], people: [] });
ok(await sees(la) === 0 && await sees(lb) === 1 && await sees(ta) === 1, 'a module for one class is seen by that class and the instructor only');
ok((await step(la, { work: W, seconds: 1 })).status === 403 && (await step(lb, { work: W, seconds: 1 })).status === 200, 'and recorded for that class only');
ok((await got(`/api/results?module=${M}`, ta)).people.some(p => p.id === ids.la), 'work that was done stays in the results');
await assign(ta, M, { all: false, classes: [], people: [ids.la] }); ok(await sees(la) === 1 && await sees(lb) === 0, 'a module can go to one student');
await assign(ta, M, { all: false, classes: [], people: [] }); ok(await sees(la) + await sees(lb) === 0, 'or to nobody yet');
{ const open = c => req('/', { headers: { cookie: c, accept: 'text/html', 'sec-fetch-site': 'none' } }), r = await open(la), t = await open(ta); ok(r.status === 200 && t.status === 302, 'without modules a student starts on the simulators; an instructor starts on the classes'); }
for (const [why, c, to, want] of [['a class of another organization', tb, { all: false, classes: [mon], people: [] }, 404], ['an unknown class', ta, { all: false, classes: ['nope'], people: [] }, 409], ['a student of another organization', ta, { all: false, classes: [], people: [ids.lz] }, 409], ['nonsense', ta, { all: 'yes' }, 400], ['nothing', ta, undefined, 400]]) ok((await assign(c, M, to)).status === want, 'assigning refused: ' + why);
await assign(ta, M, { all: false, classes: [mon], people: [] }); await group(ta, { id: mon, people: [ids.la, ids.lb] }, 'PATCH'); ok(await sees(lb) === 1 && (await got('/api/me', lb)).classes.join() === 'ICU Monday,ICU Tuesday', 'a student added to a class gets its modules, and sees the classes on the organization page');
await group(ta, { id: mon }, 'DELETE'); ok(await sees(la) === 0 && !sql(`SELECT 1 FROM groupmember WHERE groupId = '${mon}'`).length, 'removing a class ends its assignments');
await people({ id: ids.lb, orgId: cb }, 'PATCH'); ok(!sql(`SELECT 1 FROM groupmember WHERE userId = '${ids.lb}'`).length, 'moving to another organization leaves the classes'); await people({ id: ids.lb, orgId: ca }, 'PATCH');
await group(ta, { id: tue }, 'DELETE'); await assign(ta, M, { all: true, classes: [], people: [] });
await mod(ta, { ...base, id: M }, 'PATCH');   // new steps: the work above goes
await step(la, { work: W, seconds: 1 });
await mod(ta, { ...base, id: M, opensOn: '2098-01-01' }, 'PATCH');
ok((await step(la, { work: `${M}.${(await got('/api/modules', ta)).modules[0].steps[0].id}`, seconds: 1 })).status === 403, 'nothing is recorded before a module opens');
ok(!sql(`SELECT 1 FROM stepwork WHERE moduleId = '${M}'`).length, 'taking a step out of a module removes the work on it');   // the edit above sent new steps without ids
res = await got('/api/modules', ta); const S2 = res.modules[0].steps.map(x => x.id);
await mod(ta, { ...base, id: M, steps: res.modules[0].steps }, 'PATCH'); await step(la, { work: `${M}.${S2[1]}`, start: true });
ok((await got('/api/modules', ta)).modules[0].steps.map(x => x.id).join() === S2.join() && sql(`SELECT 1 FROM stepwork WHERE moduleId = '${M}'`).length === 1, 'saving a module again keeps its steps and their work');
for (const [who, c, want] of [['a learner', la, 302], ['an instructor', ta, 200], ['an admin', admin, 200]]) for (const pg of ['results', 'builder', 'students'])
  { const r = await req('/welcome/' + pg, { headers: { cookie: c, accept: 'text/html' } }); ok(r.status === want && (want !== 302 || r.headers.get('location') === '/welcome/classes'), `${who} asking for the ${pg} page gets ${want}`); }
const withWork = await (await req(`/heart/?case=septic&work=${M}.${S2[3]}`, { headers: { cookie: la, accept: 'text/html' } })).text(), plain = await (await req('/heart/?case=septic', { headers: { cookie: la, accept: 'text/html' } })).text();
ok(withWork.includes('/welcome/track.js') && !plain.includes('track.js') && !(await (await req('/heart/?work="><script>', { headers: { cookie: la, accept: 'text/html' } })).text()).includes('track.js'), 'only a page opened as a class step counts time');
await people({ id: await idOf('la@example.edu') }, 'DELETE'); ok(!sql(`SELECT 1 FROM stepwork WHERE moduleId = '${M}'`).length, 'removing a person removes their class work');
await step(lb, { work: `${M}.${S2[2]}`, start: true });
{ const lc = lb, had = sql(`SELECT 1 FROM stepwork WHERE moduleId = '${M}'`).length;
  ok((await mod(ta, { id: M }, 'DELETE')).status === 200 && await sees(lc) === 0 && sql(`SELECT 1 FROM stepwork WHERE moduleId = '${M}'`).length === had && sql(`SELECT 1 FROM module WHERE id = '${M}'`).length === 1, 'a removed module leaves the students\' lists and keeps its results');
  const B1 = await got('/api/modules', ta); ok(!B1.modules.some(m => m.id === M) && B1.removed.some(m => m.id === M), 'the instructor finds it under removed modules');
  ok((await post('/api/restore', { id: M }, { cookie: tb })).status === 404 && (await post('/api/restore', { id: M }, { cookie: lc })).status === 403, 'only its own instructors can bring it back');
  ok((await post('/api/restore', { id: M }, { cookie: ta })).status === 200 && await sees(lc) > 0, 'brought back, students see it again'); }
ok((await mod(ta, { id: M, forever: true }, 'DELETE')).status === 200 && !sql('SELECT 1 FROM stepwork UNION SELECT 1 FROM module').length, 'erasing a module for good removes the work on it');
const M2 = (await (await mod(ta, { ...base, name: 'Shock', steps: [steps0[0], steps0[2], steps0[4]] })).json()).id;

// ---------- 4. saving ----------
ok((await put(nurse2, { key: 'evil', value: '1', base: 0 })).status === 400, 'unknown items refused');
ok((await put(nurse2, { key: 'qzN', value: 'x'.repeat(900001), base: 0 })).status === 413, 'huge items refused');
ok((await (await put(nurse2, { key: 'qzN', value: '10', base: 0 })).json()).rev === 1, 'item saved');
const c409 = await put(nurse2, { key: 'qzN', value: '20', base: 0 }); ok(c409.status === 409 && (await c409.json()).value === '10', 'an out-of-date save gets the newer copy back');
ok(!(await (await req('/api/progress', { headers: { cookie: admin } })).json()).items.length, 'people see only their own progress');
const page = await (await req('/brain-sim/', { headers: { cookie: nurse2, accept: 'text/html' } })).text(), src = fs.readFileSync(path.join(repo, 'brain-sim/index.html'), 'utf8');
ok(page.replace(/<script src="\/welcome\/sync\.js[^>]*><\/script>/, '') === src && page !== src, 'a simulator page arrives whole, with only the saving script added');

// ---------- 5. in a real browser ----------
const br = await chromium.launch(), errors = [];
const device = async (o = {}) => { const c = await br.newContext({ viewport: { width: 1280, height: 860 }, ...o }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); return p; };
const snap = async (p, f) => { if (shots) await p.screenshot({ path: path.join(shots, f + '.png'), fullPage: !/^sim/.test(f) }); };
const enter = async (p, email, to = '/') => {
  const had = mails(email).length; await p.goto(B + to); await p.fill('#email', email); await p.click('#ask button'); await p.waitForSelector('#code:visible'); await snap(p, 'code');
  await p.fill('#code', await code(email, had)); await p.waitForURL(u => u.pathname !== '/welcome/', { timeout: 15000 });
};
const A = await device(), P = await device({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await A.goto(B); await snap(A, 'welcome'); await P.goto(B); await snap(P, 'welcome-phone');
ok(await P.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'welcome page fits a phone');
await enter(A, 'student@example.edu', '/progress.html');
ok(new URL(A.url()).pathname.startsWith('/progress'), 'sign-in leads to the page that was asked for');
ok((await A.textContent('#kept')) === 'Saved to your account.', 'progress page says where progress is saved');
await enter(P, 'student@example.edu'); await snap(P, 'sim-home-phone');
ok((await P.locator('nav[aria-label=Classes] a').allTextContents()).join() === 'Classes', 'a member sees Classes beside the title, nothing for admins');
const set = (p, k, v) => p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [k, v]);
const get = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
await set(A, 'examx:heart', { s: { q1: [1, 0, 0] }, m: { q1: 'T' }, h: [{ d: 1, n: 1, c: 1 }] }); ok(await A.evaluate(() => ANATOMY_SYNC()), 'computer saves');
await P.goto(B + '/progress.html'); ok((await get(P, 'examx:heart')).s.q1[0] === 1, 'phone has it before the page starts');
await set(P, 'examx:heart', { s: { q1: [1, 0, 0], p: [1, 1, 1] }, m: {}, h: [] }); await P.evaluate(() => ANATOMY_SYNC());
await set(A, 'examx:heart', { s: { q1: [2, 0, 0], c: [1, 0, 0] }, m: { q1: 'T' }, h: [{ d: 1, n: 1, c: 1 }, { d: 9, n: 2, c: 2 }] }); await A.evaluate(() => ANATOMY_SYNC());
await A.reload(); let r = await get(A, 'examx:heart'); ok(r.s.q1[0] === 2 && r.s.p && r.s.c && r.h.length === 2, 'both changed: computer ends with both');
await P.reload(); r = await get(P, 'examx:heart'); ok(r.s.q1[0] === 2 && r.s.p && r.s.c && r.h.length === 2, 'both changed: phone ends with both');
await set(A, 'examx:heart', { s: {}, h: [] }); await A.evaluate(() => ANATOMY_SYNC()); await P.reload(); ok(!Object.keys((await get(P, 'examx:heart')).s).length, '"Reset my progress" reaches the other device');
// a real answer in a real simulator
await A.goto(B + '/senses/'); await A.waitForSelector('#exbtn', { state: 'attached', timeout: 30000 }); await A.evaluate(() => document.getElementById('exbtn').click()); await A.waitForTimeout(1500);
ok(/saved to your account/i.test(await A.textContent('#expanel')), 'exam panel says progress is saved to the account'); await snap(A, 'sim-exam');
// a shared computer
await set(A, 'examx:heart', { s: { last: [1, 0, 0] }, h: [] });
await A.goto(B + '/welcome/organization'); await A.waitForFunction(() => document.querySelector('#who')?.textContent.includes('@')); ok((await A.textContent('#oname')) === 'No organization yet' && await A.locator('#sid').isHidden(), 'without an organization the page says so and asks for no ID');
await A.click('#out'); await A.waitForURL(/\/welcome\/$/);
ok(await A.evaluate(async () => !localStorage.length && !(await caches.keys()).length), 'sign-out leaves nothing on the computer');
ok((await A.goto(B + '/heart/')).url().includes('/welcome/'), 'and the simulators are closed again');
await P.reload(); ok((await get(P, 'examx:heart')).s.last, 'the last answers before sign-out were saved');
await enter(A, 'admin@example.com'); ok(new URL(A.url()).pathname === '/', 'admins start on the simulators'); ok(await get(A, 'examx:heart') === null, 'the next person does not get them');
await A.goto(B + '/welcome/organization'); await A.waitForFunction(() => document.querySelector('#who')?.textContent.includes('@')); ok(await A.locator('#orgs, #orglist, #list').count() === 0 && await A.locator('#del').isHidden() && await A.locator('a[href*=admin], a[href*=people]').count() === 0, 'the Organization page is the same for an admin: nothing to add or edit');
await A.goto(B + '/'); ok((await A.locator('#titlerow nav').textContent()) === 'ClassesEVBOhealth admin', 'an admin has the way to the admin page on the front page'); await snap(A, 'admin-front');
await A.goto(B + '/welcome/people'); ok(A.url().endsWith('/welcome/admin'), 'the old people address leads to the admin page'); await A.waitForSelector('#list li');
await A.click('#new'); await A.fill('#oname', 'Lakeside Nursing School'); await A.fill('#oseats', '40'); await A.fill('#oends', '2027-06-30'); await snap(A, 'org-form'); await A.click('#org .go'); await A.waitForSelector('#org', { state: 'hidden' }); await A.waitForFunction(() => document.querySelector('#to option:checked')?.textContent === 'Lakeside Nursing School');
ok(/0 of 40 seats used. Access until Jun 30, 2027/.test(await A.textContent('#orglist')), 'people page adds an organization, with the right last day');
ok((await A.locator('#to option:checked').textContent()) === 'Lakeside Nursing School', 'and picks it for adding people');
await A.fill('#emails', 'Dr Lee <lee@example.edu>; kim@example.edu\nadmin@example.com'); await A.click('#add .go'); await A.waitForSelector('#said:visible');
ok((await A.textContent('#said')) === 'Added 2. 1 already on the list, now in this organization.', 'people page adds a pasted list'); await A.waitForFunction(() => /3 of 40/.test(document.querySelector('#orglist').textContent));
await A.selectOption('#only', { label: 'Lakeside Nursing School' }); ok((await A.textContent('#count')) === '3 people', 'the list can show one organization'); await A.selectOption('#only', '*'); await snap(A, 'people');
await A.setViewportSize({ width: 390, height: 844 }); ok(await A.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'people page fits a phone'); await snap(A, 'people-phone');
const li = A.locator('#list li', { hasText: 'student@example.edu' }); await li.locator('.danger').click(); await li.locator('.danger').click(); await A.waitForFunction(() => !document.querySelector('#list').textContent.includes('student@'));
await P.goto(B + '/heart/'); ok(P.url().includes('/welcome/'), 'removed on the people page: the phone is signed out');
// classes in a real browser: an instructor builds and previews, a learner takes the quiz, results show it
const T = await device(), L = await device({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await enter(T, 'ta@example.edu'); await T.goto(B + '/welcome/builder'); await T.waitForSelector('#list li'); await snap(T, 'class-builder-list');
await T.click('#acts a.go'); await T.waitForSelector('#found li'); await T.fill('#name', 'Rhythms'); await T.selectOption('#category', 'Heart');
await T.fill('#find', 'quiz'); await T.click('#found li button'); await T.fill('#find', 'tamponade'); await T.click('#kinds button:nth-child(2)'); await T.click('#found li button');
await T.locator('#steps li').first().locator('select').nth(1).selectOption('30'); await snap(T, 'class-builder');
await T.click('#preview'); await T.waitForURL(/classes\?preview=/); await T.waitForSelector('.steps a');
ok((await T.textContent('.steps')).includes('30 questions') && !(await T.locator('#prev').isHidden()), '"Preview as a student" saves the module and shows it, with 30 questions'); await snap(T, 'class-preview');
await T.click('.steps a'); await T.waitForSelector('#card button.go'); await T.click('#card button.go'); await T.waitForSelector('.opt'); await T.click('.opt'); await T.click('#qnext'); await T.waitForSelector('.opt:not([disabled])');
ok(!sql("SELECT 1 FROM stepwork s JOIN module m ON m.id = s.moduleId WHERE m.name = 'Rhythms'").length, 'a preview records nothing');
await enter(L, 'lb@example.edu'); ok(new URL(L.url()).pathname === '/welcome/classes', 'a learner with modules starts on their classes');
await L.waitForSelector('.steps a'); ok((await L.textContent('h1')) === 'Assigned modules' && await L.locator('#build').isHidden() && await L.locator('#tabs').isHidden(), 'students see assigned modules and nothing to build');
await L.locator('header a', { hasText: 'Organization' }).click(); await L.waitForFunction(() => document.querySelector('#oname')?.textContent === 'Class A'); ok(await L.locator('#new').count() === 0, 'their organization page names the organization and cannot add one');
await L.fill('#name', '  Lee   Brown '); await L.fill('#sid', 'S-1042'); await L.click('#me .go'); await L.waitForSelector('#said.ok'); ok(await L.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'organization page fits a phone'); await snap(L, 'organization-phone');
ok(JSON.stringify(sql("SELECT name, studentId FROM user WHERE email = 'lb@example.edu'")[0]) === '{"name":"Lee Brown","studentId":"S-1042"}', 'name and ID are saved');
ok((await post('/api/me', { name: 'x'.repeat(101), studentId: '' }, { cookie: await login('lb@example.edu') }, 'PATCH')).status === 400 && (await post('/api/me', { name: 'x', studentId: '' }, {}, 'PATCH')).status === 401, 'too long a name, or nobody signed in, is refused');
await L.goto(B + '/'); ok(new URL(L.url()).pathname === '/welcome/classes', 'and does again when opening the site later');
await L.locator('header a', { hasText: 'Simulators' }).click(); await L.waitForSelector('#hq'); await L.reload(); ok(new URL(L.url()).pathname === '/' && await L.locator('nav[aria-label=Classes] a').first().textContent() === 'Classes', 'the simulators stay one tap away, also after a reload');
await L.goto(B + '/welcome/classes'); await L.waitForSelector('.steps a'); await snap(L, 'class-modules-phone');
ok(await L.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'modules page fits a phone');
{ // the circles: empty, red under half, orange from half (how far this browser has come in a step), green when finished
  const key = 'step:' + new URL(await L.locator('.steps a').first().getAttribute('href'), B).searchParams.get('work'), look = async p => { await L.evaluate(([k, p]) => p === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify({ p })), [key, p]); await L.reload(); await L.waitForSelector('.steps a'); return L.locator('.steps a').first().locator('.ring').getAttribute('class'); };
  const none = await look(null), low = await look(30), mid = await look(60), modRing = await L.locator('.mod > button .ring').first().getAttribute('class'); await snap(L, 'class-circles-phone'); await look(null);
  ok(none === 'ring sm' && low === 'ring sm low' && mid === 'ring sm mid' && /low|mid/.test(modRing), 'a started step has a red circle, from half an orange one, and the module circle fills along'); }
await L.click('#next a'); await L.waitForSelector('#card button.go'); await L.click('#card button.go');
const spoke = [];
for (let i = 0; i < 10; i++) {
  await L.waitForFunction(n => new RegExp(`^Question ${n} of`).test(document.querySelector('#card .count')?.textContent), i + 1); await L.locator('.opt').nth(i % 4).click(); if (i === 3) await snap(L, 'class-quiz-phone');
  spoke.push(await L.evaluate(k => { const s = document.querySelector('.qp'), w = s.classList.contains('bad'), right = EXAMX_Q.find(q => q[1] === document.querySelector('#card h2').textContent)[2][0];
    return s.children[1].textContent.length > 8 && (!w || !s.textContent.includes(right)) && document.querySelectorAll('.opt:enabled').length === (w ? 3 : 0) && !document.querySelector('#qnext').disabled; }, i));
  await L.click('#qnext');
}
ok(spoke.every(Boolean), 'every pick in a quiz gets a reason, a wrong one does not name the best answer and leaves the others open, and Next is always there');
await L.waitForFunction(() => /^Saved/.test(document.querySelector('#card [role=status]')?.textContent || '')); await snap(L, 'class-quiz-end-phone');
const quizRow = sql(`SELECT score, total, detail FROM stepwork WHERE moduleId = '${M2}' AND finishedAt IS NOT NULL`)[0];
ok(quizRow && quizRow.total === 10 && JSON.parse(quizRow.detail).a.length === 10 && (await L.textContent('.score')).includes(`${quizRow.score} of 10`), 'a learner finishes a 10-question quiz and the score is saved');
await T.goto(B + '/welcome/results?module=' + M2); await T.waitForSelector('a.mail'); ok((await T.textContent('#body')).includes('Lee Brown') && (await T.textContent('#body')).includes('ID S-1042'), 'the instructor sees the name and ID in the results'); await snap(T, 'class-results');
ok((await T.getAttribute('a.mail', 'href')) === 'mailto:lb@example.edu' && /^mailto:\?bcc=lb%40example\.edu&subject=/.test(await T.getAttribute('a.go[href^="mailto:"]', 'href')), 'each learner\'s email is a button that emails them, and the reminder goes to those not finished');
ok(/1 of 1 finished/.test(await T.textContent('.list li')), 'results show who finished each step');
const [sheet] = await Promise.all([T.waitForEvent('download'), T.click('#acts button')]);
ok(/^.Name,ID,Email,Steps finished/.test(fs.readFileSync(await sheet.path(), 'utf8')) && sheet.suggestedFilename() === 'Shock-results.csv', 'the spreadsheet downloads');
await T.click('.list a'); await T.waitForSelector('.split'); ok((await T.textContent('.card')).includes('got it right the first time'), 'the report for one step names the most missed question'); await snap(T, 'class-step-report');
await T.goto(B + '/welcome/builder');
// suggested modules: every step exists, a whole system can be added at once, and one can be changed before it is saved
await T.waitForSelector('#ready li');
const broken = await T.evaluate(() => [...Object.entries(SUGGESTED), ...Object.entries(LIBRARY).map(([sim, t]) => [sim, t.flatMap(x => x[1])])].flatMap(([sim, l]) => l.flatMap(([name, , steps]) => steps.split(' ').filter(r => r !== 'sim' && !/^q[123]0$/.test(r) && !(r[0] === '@' ? SCHOOL_CASES[r.slice(1)] : CASEINDEX[r.includes(':') ? r.split(':')[0] : sim].some(c => c[0] === r.split(':').at(-1)))).map(r => sim + ' ' + name + ' ' + r))));
ok(!broken.length && await T.evaluate(() => [SUGGESTED, LIBRARY].every(l => Object.keys(CLS.SIMS).every(s => l[s])) && Object.keys(CLS.AREAS).every(s => LIBRARY[s])), 'every step of the ready-made modules exists, for every body system ' + broken);
const before = await T.locator('#list > li').count(); await T.locator('#systems button', { hasText: 'Eyes, ears and skin' }).click(); await T.locator('#ready .topic').first().locator('.all').click();
await T.waitForFunction(() => /5 modules are assigned to everyone/.test(document.querySelector('#added').textContent)); await T.reload(); await T.waitForSelector('#ready li');
ok(await T.locator('#list > li').count() === before + 5, 'a whole topic of ready-made modules is added at once');
await T.locator('#systems button', { hasText: 'Eyes, ears and skin' }).click(); ok(await T.locator('#ready .topic').first().locator('.mlist > li > .muted').count() === 5 && await T.locator('#ready .topic').first().locator('.all').count() === 0, 'modules already in the class are not offered again');
await T.locator('#systems button', { hasText: 'Lungs' }).click(); await T.locator('#ready a').nth(1).click(); await T.waitForSelector('#steps li');
ok(await T.inputValue('#name') === 'Asthma and COPD' && await T.inputValue('#category') === 'Lungs' && await T.locator('#steps li').count() === 5, '"Change first" opens the suggested module in the builder');
await T.fill('#name', 'Asthma week'); await T.click('#save'); await T.waitForSelector('#said.ok'); await T.goto(B + '/welcome/builder'); await T.waitForSelector('#list li');
ok(await T.locator('#list b', { hasText: 'Asthma week' }).count() === 1, 'a changed suggestion is saved under its new name');
// the modules in depth: found by the name of a case, narrowed by level, assigned from the search
await T.waitForSelector('#ready li'); await T.fill('#sugfind', 'tension pneumothorax'); await T.waitForFunction(() => /found$/.test(document.querySelector('#sysname').textContent)); ok(await T.locator('#ready .topic[open]').count() > 0 && await T.locator('#ready .mlist > li').count() < 40, 'a case is found in the modules of every system'); await snap(T, 'class-library-search');
await T.fill('#sugfind', ''); await T.locator('#systems button', { hasText: 'Heart' }).click(); const full = await T.locator('#ready .mlist > li').count(); await T.locator('#levels button', { hasText: 'Advanced' }).click(); const adv = await T.locator('#ready .mlist > li').count();
ok(adv > 0 && adv < full && await T.evaluate(() => [...document.querySelectorAll('#ready .mlist > li > div > small')].every(e => e.textContent === 'Advanced')), 'the level narrows the list'); await T.locator('#levels button', { hasText: 'Every level' }).click(); await snap(T, 'class-library');
// a module of skill lessons is assigned, and its questions reach the instructor in words
await T.locator('#systems button', { hasText: 'Skills and devices' }).click(); await snap(T, 'class-skills'); await T.locator('#ready button[aria-label="Assign Shocks: defibrillation and cardioversion"]').click(); await T.waitForFunction(() => /assigned/.test(document.querySelector('#added').textContent) && !document.querySelector('#added').textContent.includes('Adding'));
const M5 = sql("SELECT id, steps FROM module WHERE name = 'Shocks: defibrillation and cardioversion'")[0], S5 = JSON.parse(M5.steps)[0];
ok(S5.kind === 'case' && S5.ref === 'skill-defib', 'a module of skill lessons can be assigned');
await L.evaluate(b => fetch('/api/step', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }), { work: M5.id + '.' + S5.id, done: true, score: 1, total: 2, detail: { g: [['Safety', 0, 'Who is clear?', 'Nobody', 'Everyone', 2, 9], ['Hands on', 1, 'Hands on: Shock', '', 'Done without help', 1, 60]], lessons: 5 } });
await T.goto(B + '/welcome/results?module=' + M5.id + '&step=' + S5.id); await T.waitForFunction(() => document.body.textContent.includes('Who is clear?')).catch(() => {}); ok((await T.textContent('body')).includes('Who is clear?'), 'the questions of a skill lesson show in the results'); await T.goto(B + '/welcome/builder');
// the EKG course is an area of its own, and its lessons can be found one by one
await T.locator('#systems button', { hasText: /^EKG$/ }).click(); ok(/^EKG: \d+ modules/.test(await T.textContent('#sysname')) && await T.locator('#ready button[aria-label="Assign Atrial fibrillation"]').count() === 1, 'the EKG course is in the ready-made modules'); await snap(T, 'class-ekg');
await T.locator('#ready .topic summary', { hasText: 'Atrial rhythms' }).click(); await T.locator('#ready button[aria-label="Assign Atrial fibrillation"]').click(); await T.waitForFunction(() => /assigned/.test(document.querySelector('#added').textContent) && !document.querySelector('#added').textContent.includes('Adding'));
{ const m = sql("SELECT category, steps FROM module WHERE name = 'Atrial fibrillation'")[0], s = JSON.parse(m.steps)[0]; ok(m.category === 'EKG' && s.kind === 'case' && s.ref === 'ekg-af', 'a module of the EKG course can be assigned'); }
// the teacher makes a class, assigns a module to it, and looks at how it is doing
await T.goto(B + '/welcome/students'); await T.waitForSelector('#table tbody tr'); await T.click('#new'); await T.fill('#name', 'ICU Monday'); await T.locator('#pickers label', { hasText: 'Lee Brown' }).click(); await T.click('#save'); await T.waitForSelector('#list li');
ok(/1 student, \d+ modules assigned/.test(await T.textContent('#list li')) && (await T.textContent('#table')).includes('ICU Monday'), 'a class is made on the Classes and students page'); await snap(T, 'class-students');
await T.goto(B + '/welcome/classes'); await T.waitForSelector('#on li'); const shock = T.locator('#on > li', { has: T.locator('b', { hasText: /^Shock$/ }) });
ok((await shock.textContent()).includes('Assigned to everyone') && await T.locator('#who tbody tr').count() === 1, 'the teacher sees every module, who it is for, and every student'); await snap(T, 'class-teacher');
await shock.locator('button', { hasText: 'Assign' }).click(); await shock.locator('label', { hasText: 'Chosen classes' }).click(); await shock.locator('label', { hasText: 'ICU Monday' }).click(); await snap(T, 'class-assign'); await shock.locator('.go').click();
await T.waitForFunction(() => /Shock[^]*Assigned to ICU Monday/.test(document.querySelector('#on').textContent)); ok(sql(`SELECT target FROM assigned WHERE moduleId = '${M2}'`).length === 1, 'a module is assigned to one class');
await T.locator('#groups button', { hasText: 'ICU Monday' }).click(); ok((await T.textContent('#whoh')) === 'Students in ICU Monday' && await T.locator('#who tbody tr').count() === 1 && /1 of 1 finished|0 of 1 finished/.test(await shock.textContent()), 'one class at a time shows only its students'); await snap(T, 'class-one');
await shock.locator('a', { hasText: 'Results' }).click(); await T.waitForSelector('a.mail'); ok(await T.locator('a.mail').count() === 1 && await T.locator('#cls').evaluate(s => s.selectedOptions[0].textContent) === 'ICU Monday', 'the results open for that class');
await T.goto(B + '/welcome/builder'); await T.waitForSelector('#ready li'); await T.selectOption('#sugto', ''); await T.locator('#ready .mlist button', { hasText: 'Add' }).first().click(); await T.waitForFunction(() => /Nobody sees it/.test(document.querySelector('#added').textContent)); await T.goto(B + '/welcome/classes'); await T.waitForSelector('#off li'); ok(await T.locator('#off > li').count() === 1, 'a module can wait until it is assigned');
for (const [who, c] of [['an instructor', ta], ['a student', await login('lb@example.edu')]]) for (const [m, b] of [['GET'], ['POST', { emails: ['x@example.edu'] }], ['PATCH', { id: 'x', instructor: true }], ['DELETE', { id: 'x' }]]) for (const p of ['people', 'orgs']) { const s = (await req('/api/' + p, { method: m, headers: { ...J, cookie: c }, body: b && JSON.stringify(b) })).status; ok(s === 403, `${who} cannot ${m} ${p}`); }
ok((await req('/welcome/admin', { headers: { cookie: ta, accept: 'text/html' } })).headers.get('location') === '/welcome/organization', 'an instructor cannot open the admin page');
for (const pg of ['classes', 'students', 'builder', 'results']) { await A.goto(B + `/welcome/${pg}?org=${ca}`); await A.waitForSelector('#tabs:not([hidden])'); await A.waitForTimeout(400); ok(!/admin|add people|organization page/i.test(await A.innerText('body')) && await A.locator('a[href*=admin], a[href*=people]').count() === 0, `an admin looking at ${pg} sees the teacher view only`); }
const count = () => sql('SELECT COUNT(*) AS n FROM module')[0].n, had = count(); await T.goto(B + '/welcome/builder'); await T.waitForSelector('#ready li'); await T.selectOption('#sugto', { label: 'ICU Monday' }); await T.locator('#ready .mlist button', { hasText: 'Assign' }).first().click(); await T.waitForFunction(() => /assigned to ICU Monday/.test(document.querySelector('#added').textContent)); ok(count() === had && (await T.textContent('#ready li')).includes('Added, for ICU Monday'), 'a ready-made module that is already here is assigned, not copied');
await L.goto(B + '/welcome/organization'); await L.waitForFunction(() => /in ICU Monday/.test(document.body.textContent)); ok(true, 'a student sees their class on the organization page');
await T.setViewportSize({ width: 390, height: 844 }); for (const pg of ['results?module=' + M2, 'builder?new=1', 'builder', 'classes', 'students'])
  { await T.goto(B + '/welcome/' + pg); await T.waitForSelector('.lead, #found li, #ready li, #on li, .steps, #list li, #none:not([hidden])'); ok(await T.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${pg.split('?')[0]} page fits a phone`); await snap(T, 'class-' + pg.split('?')[0] + '-phone'); }
{ let out = '', good = true; try { out = execFileSync('node', [path.join(repo, 'tools/quiz_check.mjs')]).toString(); } catch (e) { good = false; out = String(e.stdout || e); } ok(good, 'every wrong choice of every quiz has a reason ' + (good ? '' : out.slice(0, 400))); }
ok(!errors.length, 'no page errors ' + errors.slice(0, 3));
await br.close();
console.log(`${n - bad} of ${n} passed`); process.exit(bad ? 1 : 0);
