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
for (const p of ['/welcome/..%2fheart/index.html', '/welcome/%2e%2e/heart/', '//heart/', '/welcome//../heart/', '/WELCOME/../heart/index.html', '/welcome/;/../../heart/index.html', '/terms/../heart/', '/terms%00/heart/', '/heart/?x=/welcome/', '/accounts/.dev.vars', '/.git/config', '/welcome/people', '/welcome/account', '/welcome/sync.js', '/api/people', '/api/me', '/api/progress', '/api/auth/get-session', '/api/auth/list-sessions'])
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
ok((await req('/welcome/people', { headers: { cookie: nurse, accept: 'text/html' } })).headers.get('location') === '/', 'a member is sent away from the people page');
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
  await p.fill('#code', await code(email, had)); await p.waitForURL(u => !u.pathname.startsWith('/welcome'), { timeout: 15000 });
};
const A = await device(), P = await device({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await A.goto(B); await snap(A, 'welcome'); await P.goto(B); await snap(P, 'welcome-phone');
ok(await P.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'welcome page fits a phone');
await enter(A, 'student@example.edu', '/progress.html');
ok(new URL(A.url()).pathname.startsWith('/progress'), 'sign-in leads to the page that was asked for');
ok((await A.textContent('#kept')) === 'Saved to your account.', 'progress page says where progress is saved');
await enter(P, 'student@example.edu'); await snap(P, 'sim-home-phone');
ok(await P.locator('nav[aria-label=Account] a').count() === 1, 'member sees Account but not People');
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
await A.goto(B + '/welcome/account'); await A.waitForFunction(() => document.querySelector('#who').textContent.includes('@')); await snap(A, 'account');
await A.click('#out'); await A.waitForURL(/\/welcome\/$/);
ok(await A.evaluate(async () => !localStorage.length && !(await caches.keys()).length), 'sign-out leaves nothing on the computer');
ok((await A.goto(B + '/heart/')).url().includes('/welcome/'), 'and the simulators are closed again');
await P.reload(); ok((await get(P, 'examx:heart')).s.last, 'the last answers before sign-out were saved');
await enter(A, 'admin@example.com'); ok(await get(A, 'examx:heart') === null, 'the next person does not get them');
await A.goto(B + '/welcome/people'); await A.waitForSelector('#list li');
await A.click('#new'); await A.fill('#oname', 'Lakeside Nursing School'); await A.fill('#oseats', '40'); await A.fill('#oends', '2027-06-30'); await snap(A, 'org-form'); await A.click('#org .go'); await A.waitForSelector('#org', { state: 'hidden' });
ok(/0 of 40 seats used. Access until Jun 30, 2027/.test(await A.textContent('#orglist')), 'people page adds an organization, with the right last day');
ok((await A.locator('#to option:checked').textContent()) === 'Lakeside Nursing School', 'and picks it for adding people');
await A.fill('#emails', 'Dr Lee <lee@example.edu>; kim@example.edu\nadmin@example.com'); await A.click('#add .go'); await A.waitForSelector('#said:visible');
ok((await A.textContent('#said')) === 'Added 2. 1 already on the list, now in this organization.', 'people page adds a pasted list'); await A.waitForFunction(() => /3 of 40/.test(document.querySelector('#orglist').textContent));
await A.selectOption('#only', { label: 'Lakeside Nursing School' }); ok((await A.textContent('#count')) === '3 people', 'the list can show one organization'); await A.selectOption('#only', '*'); await snap(A, 'people');
await A.setViewportSize({ width: 390, height: 844 }); ok(await A.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'people page fits a phone'); await snap(A, 'people-phone');
const li = A.locator('#list li', { hasText: 'student@example.edu' }); await li.locator('.danger').click(); await li.locator('.danger').click(); await A.waitForFunction(() => !document.querySelector('#list').textContent.includes('student@'));
await P.goto(B + '/heart/'); ok(P.url().includes('/welcome/'), 'removed on the people page: the phone is signed out');
ok(!errors.length, 'no page errors ' + errors.slice(0, 3));
await br.close();
console.log(`${n - bad} of ${n} passed`); process.exit(bad ? 1 : 0);
