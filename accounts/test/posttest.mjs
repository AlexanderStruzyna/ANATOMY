// Starts the site on this computer with an empty database and tries the post tests: when one opens, that the browser never gets
// the answers, grading, tries, the certificate and who may read it, the instructor's settings, and the pages on a phone.
// Usage: node test/posttest.mjs [folder for screenshots]
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname), root = path.join(here, '..');
const PORT = 8797, B = `http://localhost:${PORT}`, shots = process.argv[2];
const { chromium } = createRequire(import.meta.url)('playwright');
const state = fs.mkdtempSync(path.join(os.tmpdir(), 'ptest-'));
const wr = (...a) => execFileSync('npx', ['wrangler', ...a, '--persist-to', state], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1e8 }).toString();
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
const post = (p, b, c, method = 'POST') => req(p, { method, headers: { ...J, ...(c ? { cookie: c } : {}) }, body: JSON.stringify(b) });
const got = async (p, c) => { const r = await req(p, { headers: { cookie: c } }); return r.status === 200 ? r.json() : r.status; };
const mails = to => [...log.matchAll(/To: (\S+)\s+Subject: (\d{3}) (\d{3}) is/g)].filter(m => m[1] === to).map(m => m[2] + m[3]);
const code = async (to, had = 0) => { for (let i = 0; i < 50; i++) { const m = mails(to); if (m.length > had) return m.at(-1); await new Promise(r => setTimeout(r, 100)); } };
const login = async email => { const had = mails(email).length; await post('/api/code', { email }); return (await post('/api/signin', { email, code: await code(email, had) })).headers.getSetCookie().map(c => c.split(';')[0]).join('; '); };

// ---------- an organization with an instructor and three students, and a module of four steps ----------
const admin = await login('admin@example.com');
const orgId = (await (await post('/api/orgs', { name: 'Lakeside College' }, admin)).json()).id, other = (await (await post('/api/orgs', { name: 'Hill College' }, admin)).json()).id;
await post('/api/people', { emails: ['t@example.edu', 's1@example.edu', 's2@example.edu', 's3@example.edu'], orgId }, admin); await post('/api/people', { emails: ['t2@example.edu'], orgId: other }, admin);
const idOf = async e => (await got('/api/people', admin)).people.find(p => p.email === e).id;
for (const e of ['t@example.edu', 't2@example.edu']) await post('/api/people', { id: await idOf(e), instructor: true }, admin, 'PATCH');
const t = await login('t@example.edu'), t2 = await login('t2@example.edu'), s1 = await login('s1@example.edu'), s2 = await login('s2@example.edu'), s3 = await login('s3@example.edu');
await post('/api/me', { name: 'Dana Whitfield', studentId: 'S-2210' }, s1, 'PATCH');
const steps0 = [{ kind: 'case', ref: 'ekg-wpw', name: 'Wolff-Parkinson-White pattern' }, { kind: 'case', ref: 'skill-defib', name: 'The shock' }, { kind: 'case', ref: 'tamponade', name: 'Breathless and faint' }, { kind: 'quiz', ref: 'heart', name: 'Last quiz', set: 'last', n: 10 }];
const base = { name: 'Rhythms and shocks', category: 'Heart', goal: '', steps: steps0, to: { all: true, classes: [], people: [] } };
const made = await (await post('/api/modules', base, t)).json(), M = made.id, steps = made.steps;
const finishSteps = async c => { for (const s of steps) { await post('/api/step', { work: `${M}.${s.id}`, start: true }, c); await post('/api/step', { work: `${M}.${s.id}`, seconds: 60, done: true, score: 3, total: 4, detail: {} }, c); } };
const start = c => post('/api/posttest/start', { module: M }, c), finish = (c, id, answers) => post('/api/posttest/finish', { id, answers }, c);
const paperOf = id => JSON.parse(sql(`SELECT paper FROM posttest WHERE id = '${id}'`)[0].paper);

ok((await req('/posttest/bank/heart/_bank.json')).status === 401 && (await req('/posttest/bank/heart/_bank.json', { headers: { cookie: s1 } })).status === 404 && (await req('/posttest/bank/case/tamponade.json', { headers: { cookie: t } })).status === 404, 'the question bank with its answers is never sent to a browser');
const mine = (await got('/api/classes', s1)).modules[0];
ok(mine.post.on && mine.post.n === 25 && mine.post.pass === 80 && mine.post.tries === 3 && !('picks' in mine.post), 'a module has a post test unless it is turned off: 25 questions, pass mark 80%, 3 tries');
ok((await start(s1)).status === 409 && (await got('/api/posttest?module=' + M, s1)).ready === false, 'the post test stays shut until every step is finished');
ok((await req('/api/posttest?module=' + M)).status === 401 && (await post('/api/posttest/start', { module: M })).status === 401 && (await got('/api/posttest?module=' + M, t2)) === 403, 'signed out, or from another organization: no post test');
await finishSteps(s1);
const T1 = await (await start(s1)).json(), kinds = new Set(T1.questions.map(q => q.k));
ok(T1.questions.length === 25 && T1.n === 1 && T1.pass === 80, 'with every step finished it starts: 25 questions');
ok(T1.questions.every(q => !('a' in q) && !('why' in q)) && !/"a":|"why":/.test(JSON.stringify(T1)), 'the browser gets the questions without the answers and without the reasons');
ok(['one', 'multi', 'order', 'match'].every(k => kinds.has(k)), 'the suggested test mixes the four kinds: ' + [...kinds].join(', '));
ok(T1.questions.some(q => q.pic?.ekg) && new Set(T1.questions.map(q => q.id)).size === 25, 'some questions come with an EKG strip, and no question is asked twice');
ok(new Set(T1.questions.map(q => q.from)).size >= 3, 'the questions come from every lesson of the module');
const again = await (await start(s1)).json(); ok(again.id === T1.id && JSON.stringify(again.questions) === JSON.stringify(T1.questions), 'opening it again gives the same test back');
ok((await finish(s2, T1.id, T1.questions.map(() => null))).status === 404 && (await finish(s1, T1.id, [0])).status === 400 && (await finish(s1, T1.id, T1.questions.map(() => 99))).status === 400, 'somebody else\'s test or answers that do not fit are refused');
const r1 = await (await finish(s1, T1.id, T1.questions.map(() => null))).json();
ok(r1.score === 0 && r1.total === 25 && r1.passed === false && (await finish(s1, T1.id, T1.questions.map(() => null))).status === 409, 'an empty test scores 0 and cannot be handed in twice');
const c1 = await got('/api/certificate?id=' + T1.id, s1);
ok(c1.passed === false && c1.open === false && c1.canRetry === true && c1.review.every(r => !('a' in r)), 'the report of a failed try keeps the right answers hidden while tries are left');
// the right answers, read from the database the way the server grades them
const rightOf = q => q.k === 'multi' ? q.a.map((v, i) => v ? i : -1).filter(i => i >= 0) : q.a;
const T2 = await (await start(s1)).json(), P2 = paperOf(T2.id);
ok(T2.n === 2 && T2.id !== T1.id && T2.questions.some((q, i) => q.id !== T1.questions[i].id), 'the second try is a new test with other questions');
const wrongOne = P2.findIndex(q => q.k === 'one'), ans2 = P2.map(rightOf); ans2[wrongOne] = (P2[wrongOne].a + 1) % P2[wrongOne].o.length;
const r2 = await (await finish(s1, T2.id, ans2)).json();
ok(r2.score === 24 && r2.passed === true, 'right answers of all four kinds are counted: 24 of 25 with one wrong');
const c2 = await got('/api/certificate?id=' + T2.id, s1);
ok(c2.passed && c2.open && c2.person.name === 'Dana Whitfield' && c2.person.studentId === 'S-2210' && c2.organization === 'Lakeside College' && c2.module.name === 'Rhythms and shocks' && c2.tries.length === 2 && c2.seconds > 0, 'the certificate names the student, the institution, the module, the score and the time');
ok(c2.review[wrongOne].right === false && c2.review[wrongOne].a === P2[wrongOne].a && c2.review.filter(r => r.right).length === 24, 'after passing, the answers page shows the right answers with the reasons');
ok((await start(s1)).status === 409, 'a passed post test cannot be taken again');
ok((await got('/api/certificate?id=' + T2.id, s2)) === 404 && (await got('/api/certificate?id=' + T2.id, t2)) === 404 && (await got('/api/certificate?id=' + T2.id, t)).person.name === 'Dana Whitfield' && (await got('/api/certificate?id=AP0000000000', s1)) === 404, 'a certificate opens for its student and their instructors only');
ok((await got('/api/certificate?id=' + T1.id, t)).review.every(r => 'a' in r), 'an instructor always sees the right answers');
const res = await got('/api/results?module=' + M, t), row = res.people.find(p => p.name === 'Dana Whitfield');
ok(row.tests.length === 2 && row.tests[1].passed === 1 && row.tests[1].id === T2.id && res.module.post.on, 'the instructor\'s results list every try');
const tw = (await got('/api/classes', s1)).tests; ok(tw.length === 2 && tw.some(x => x.passed), 'the student\'s module list knows the tries');
const stepRow = sql(`SELECT score, total FROM stepwork WHERE userId = '${await idOf('s1@example.edu')}' LIMIT 1`)[0]; ok(stepRow.score === 3 && sql('SELECT COUNT(*) AS c FROM posttest')[0].c === 2, 'a post test score comes only from the server\'s own grading, never from a number the page sends');

// ---------- the instructor's settings ----------
const patch = b => post('/api/modules', { ...base, id: M, steps, ...b }, t, 'PATCH');
for (const p of [{ on: true, n: 12, pass: 80, tries: 3 }, { on: true, n: 20, pass: 40, tries: 3 }, { on: true, n: 20, pass: 80, tries: 4 }, { on: 'yes', n: 20, pass: 80, tries: 1 }, { on: true, n: 20, pass: 80, tries: 1, picks: ['q1'] }, { on: true, n: 20, pass: 80, tries: 1, picks: ['x; DROP', 'a', 'b', 'c', 'd'] }])
  ok((await patch({ post: p })).status === 400, 'refused: ' + JSON.stringify(p));
const pool = await (await post('/api/posttest/pool', { steps, n: 10, id: M }, t)).json();
ok(pool.pool.length > 40 && pool.suggested.length === 10 && pool.pool.every(q => q.answer && q.q) && (await post('/api/posttest/pool', { steps }, s2)).status === 403, 'only instructors get the list of questions to choose from, with the answers');
const picks = pool.pool.filter(q => q.k !== 'one').slice(0, 4).concat(pool.pool.filter(q => q.k === 'one').slice(0, 4)).map(q => q.id);
ok((await patch({ post: { on: true, n: 10, pass: 100, tries: 1, picks } })).status === 200 && !('picks' in (await got('/api/classes', s2)).modules[0].post) && (await got('/api/modules', t)).modules[0].post.picks.length === 8, 'chosen questions are saved, and students are not told which');
ok((await patch({})).status === 200 && (await got('/api/modules', t)).modules[0].post.pass === 100, 'saving a module without touching the post test keeps its settings');
await finishSteps(s2); const T3 = await (await start(s2)).json();
ok(T3.questions.length === 8 && T3.questions.every(q => picks.includes(q.id)) && T3.pass === 100, 'the test is then made of exactly the chosen questions');
const P3 = paperOf(T3.id), a3 = P3.map(rightOf), k = P3.findIndex(q => q.k === 'multi' && q.a.filter(Boolean).length > 0); a3[k] = a3[k].slice(1);
const r3 = await (await finish(s2, T3.id, a3)).json();
ok(r3.score === 7 && !r3.passed, 'select all counts only when every part is right, and 7 of 8 is under a pass mark of 100%');
const c3 = await got('/api/certificate?id=' + T3.id, s2);
ok((await start(s2)).status === 409 && c3.canRetry === false && c3.open === true, 'with one try allowed there is no second one, and the report then shows the right answers');
await patch({ post: { on: false, n: 10, pass: 80, tries: 1, picks: null } }); await finishSteps(s3);
ok((await start(s3)).status === 409 && (await got('/api/classes', s3)).modules[0].post.on === false, 'a post test that is turned off cannot be started');
await patch({ post: { on: true, n: 10, pass: 80, tries: 0, picks: null } });
const mine2 = await (await start(t)).json(); ok(mine2.questions?.length === 10, 'an instructor can try the post test without doing the steps');

// ---------- in a real browser ----------
const br = await chromium.launch(), errors = [];
const device = async (cookie, o = {}) => { const c = await br.newContext({ viewport: { width: 1280, height: 900 }, ...o }); await c.addCookies(cookie.split('; ').map(x => ({ name: x.slice(0, x.indexOf('=')), value: x.slice(x.indexOf('=') + 1), url: B }))); const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); return p; };
const snap = async (p, f, full = true) => { if (shots) await p.screenshot({ path: path.join(shots, f + '.png'), fullPage: full }); };
const fits = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
// the student who passed: green circle, certificate
const D = await device(s1); await D.goto(B + '/welcome/classes'); await D.waitForSelector('.ptest');
ok(await D.locator('.mod > button .ring.full').count() === 1 && await D.locator('.steps .ring.full').count() > 0 && /Post test passed: 96%/.test(await D.textContent('.ptest')) && /See my certificate/.test(await D.textContent('.ptest a')), 'a finished module has its green circle, and a passed post test offers the certificate'); await snap(D, 'pt-classes-passed');
await D.click('.ptest a'); await D.waitForSelector('.cert.passed .name');
ok((await D.textContent('.cert .name')) === 'Dana Whitfield' && /Certificate of completion/.test(await D.textContent('.cert h1')) && /AP-\w{5}-\w{5}/.test(await D.textContent('.facts')), 'the certificate page shows the name, the result and a number'); await snap(D, 'pt-certificate');
await D.click('#answers button'); await D.waitForSelector('.review details[open]'); await snap(D, 'pt-answers');
await D.emulateMedia({ media: 'print' }); ok(await D.locator('#acts').isHidden() && await D.locator('header.bar').isHidden() && await D.locator('.cert').isVisible(), 'printed, the certificate stands alone on its page'); await snap(D, 'pt-certificate-print'); await D.emulateMedia({ media: 'screen' });
// a student on a phone takes the test: every kind of question, then hands in
const L = await device(s3, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await L.goto(B + '/welcome/classes'); await L.waitForSelector('.ptest.ready a'); ok(await fits(L) && /Next: post test of Rhythms and shocks/.test(await L.textContent('#next h2')), 'with every step finished the module offers the Post test button, also as the next thing to do'); await snap(L, 'pt-classes-ready-phone');
await L.click('.ptest.ready a'); await L.waitForSelector('#start'); await snap(L, 'pt-intro-phone'); await L.click('#start'); await L.waitForSelector('.kind');
const seen = new Set(); let strip = false;
for (let i = 0; i < 10; i++) {
  await L.waitForFunction(i => new RegExp(`^Question ${i + 1} of 10`).test(document.querySelector('#card .count')?.textContent), i);
  const kind = await L.textContent('.kind');
  if (await L.locator('.ekgstrip').count()) { await L.waitForFunction(() => { const c = document.querySelector('.ekgstrip'); return c && c.width > 100; }); await L.waitForTimeout(1500); strip = strip || await L.evaluate(() => { const c = document.querySelector('.ekgstrip'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let dark = 0; for (let k = 0; k < d.length; k += 4) if (d[k] < 60 && d[k + 1] < 60) dark++; return dark > 200; }); }
  const fresh = !seen.has(kind); if (fresh) { seen.add(kind); ok(await fits(L), `a "${kind}" question fits a phone`); }
  if (kind === 'One answer') await L.locator('.opt').first().click();
  else if (kind === 'Select all that apply') { await L.locator('.opt').nth(0).click(); await L.locator('.opt').nth(1).click(); ok(await L.locator('.opt.picked').count() === 2, 'select all: several can be ticked'); }
  else if (kind === 'Put in order') { const first = await L.textContent('.sortq li:nth-child(1) .txt'); await L.locator('.sortq li:nth-child(1) .arrows button').nth(1).click(); ok((await L.textContent('.sortq li:nth-child(2) .txt')) === first, 'put in order: the arrows move a line');
    const b = await L.locator('.sortq li:nth-child(3) .grip').boundingBox(), top = await L.locator('.sortq li:nth-child(1)').boundingBox(), third = await L.textContent('.sortq li:nth-child(3) .txt');
    await L.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await L.mouse.down(); await L.mouse.move(b.x + b.width / 2, top.y + 4, { steps: 6 }); await L.mouse.up(); ok((await L.textContent('.sortq li:nth-child(1) .txt')) === third, 'put in order: a line can be dragged by its handle'); }
  else { const pairs = await L.locator('.pair').count(); for (let p = 0; p < pairs; p++) await L.locator('.pair .opts .opt').nth(p).click(); ok(await L.locator('.pair.set').count() === pairs, 'matching: every line gets its match'); }
  if (fresh) await snap(L, `pt-q-${kind.toLowerCase().replace(/\W+/g, '-')}-phone`);
  await L.click('#qnext');
}
ok(seen.size === 4, 'the test on the phone had all four kinds'); ok(strip, 'the EKG strip is drawn on its paper');
await L.waitForSelector('#handin'); await snap(L, 'pt-check-phone'); await L.click('#handin'); await L.waitForSelector('.cert'); ok(await fits(L), 'the result page fits a phone'); await snap(L, 'pt-report-phone');
ok(errors.length === 0, 'no errors on the student pages' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
// the instructor: settings and the questions to choose from, results
const I = await device(t); await I.goto(B + '/welcome/builder?id=' + M); await I.waitForSelector('#post select');
await I.locator('#post input[type=radio]').nth(1).check(); await I.waitForSelector('.qlist input'); ok(await I.locator('.qlist input:checked').count() === 10, 'choosing the questions starts from the suggested ones'); await I.locator('#post').scrollIntoViewIfNeeded(); await snap(I, 'pt-builder');
await I.locator('.qlist input:not(:checked)').first().check(); await I.click('#save'); await I.waitForSelector('#said.ok'); ok((await got('/api/modules', t)).modules[0].post.picks.length === 11, 'and what is ticked is saved with the module');
await I.goto(B + '/welcome/results?module=' + M); await I.waitForSelector('.tbl'); ok(/96%, passed/.test(await I.textContent('.tbl')) && /who took the post test passed/.test(await I.textContent('.lead')), 'the results show each student\'s post test, with a link to the certificate'); await snap(I, 'pt-results');
await I.goto(B + '/welcome/classes'); await I.waitForSelector('#on li'); ok(/Post test passed by 1 of 3/.test(await I.textContent('#on')), 'the Assigned modules list counts who passed'); await snap(I, 'pt-teach');
await I.goto(B + '/welcome/classes?preview=' + M); await I.waitForSelector('.ptest'); ok(/Try the post test/.test(await I.textContent('.ptest')), 'the preview shows where the post test will be');
ok(errors.length === 0, 'no errors on the instructor pages' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
await br.close();
await post('/api/modules', { id: M }, t, 'DELETE'); ok(sql('SELECT COUNT(*) AS c FROM posttest')[0].c > 0, 'a removed module keeps its post tests');
await post('/api/modules', { id: M, forever: true }, t, 'DELETE'); ok(sql('SELECT COUNT(*) AS c FROM posttest')[0].c === 0, 'erasing it for good erases them');

console.log(`${n - bad} of ${n} passed`);
process.exit(bad ? 1 : 0);
