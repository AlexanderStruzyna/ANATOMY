# Anatomy+ with accounts

A second Cloudflare Worker (`anatomyplus`) that serves the same simulators as the `anatomy` Worker, with our own welcome
page and sign-in instead of Cloudflare Access.

- `src/index.js` checks every request. Signed out: only the exact addresses in `OPEN`. Add a file there only if anyone may see it.
- `src/auth.js` signs people in with a 6-digit code by email (Better Auth, hashed codes, 10 minutes, 3 tries). Only emails on the list get one.
- `../welcome/` has the pages: welcome, organization (institution, name, ID, sign-out), admin (EVBOhealth admins only: organizations, people, who is an instructor; linked only from the admin's front page) and `sync.js`, which saves study progress to the account.
  `src/index.js` adds `sync.js` to each simulator page, so the simulators need no changes. What is saved: `SAVED` in both files.
- Organizations (institutions) have a name, seats and a last day of access, all set on the admin page. `ended()` in
  `src/index.js` keeps their people out after that day; nothing is erased. Only an empty organization can be removed.
- Classes (`src/classes.js`, pages `classes`, `students`, `quiz`, `results`, `builder` in `../welcome/`, shared `cls.js` and `class.css`):
  an organization has any number of classes (table `classgroup`), and a student can be in several. Its instructors (set on the
  admin page; admins count for every organization) make the classes, and all of them see all of them. They build modules: ordered steps that open a case with questions, a simulator, one simulator case, or a quiz of 10, 20 or 30 questions from a
  simulator's `qx.js`. A module is assigned to everyone (`module.toAll`), or to classes and
  single students (table `assigned`); students see only what is assigned to them. On the Classes page students get their
  modules, and staff get `teach.js`: who each module is for and how a class is doing.
  - A step opens with `work=<module>.<step>` in its address. For simulator and case pages `src/index.js` then adds
    `../welcome/track.js`, which counts time in use (pauses after 2 idle minutes) and reports it to `POST /api/step`.
    `../institution/case.js` and `quiz.js` call `ANATOMY_STEP.done()` with the score and the first answer to each question.
    Only the first finish of a step is kept. With `preview=1` ("Preview as a student") nothing is sent.
  - Ready-made modules on the Build modules page: a short course for each body system (`../welcome/suggest.js`) and, below it, modules in depth
    by topic and level that together hold every case of every simulator once (`../welcome/library.js`, made by `node tools/institution/build.mjs`
    from `../tools/institution/library/<simulator>.txt`; the build stops when a case is named twice or does not exist, and says which cases are in no module).
    `Skills and devices` is a category of its own: lessons on procedures and devices from `../institution/skills/` (`skills.txt` in the same folder). `EKG` is the other one: a lesson for each heart rhythm (`ekg.txt`).
    Added as they are or after changes. They are copied into the organization, so later edits to those files do not touch modules already added.
  - Only work done through a module is recorded. Instructors never see practice outside modules. This is written in
    `../privacy.html`; keep the two in step.
  - Quizzes are scored in the browser (the questions are in the page), so they suit practice and coursework, not graded exams.
    Everyone in a module gets the same questions (`quizSet` in `cls.js`); the first and the last quiz ask
    the same questions. Every pick gets a reason (`/deal.js`), and the first pick counts. Answers are stored by position in
    `qx.js` (-1: left open), so reordering a question bank would mislabel old answers on the results page: add new questions at the end.
- Post tests (`src/posttest.js`, pages `posttest` and `certificate`, `strip.js` for the EKG strips): when every step of a module is finished, its line shows a green
  circle and a Post test button. The test has 10 to 30 questions (25 unless changed) of four kinds: one answer, select all that apply, put in order, matching;
  some with a live EKG strip, the 12 leads or a picture. Unlike the quizzes it is graded on the server: the questions come from `../posttest/bank/`
  (one file for each lesson, made by `../tools/posttest/`), which no browser ever gets (`/posttest/` answers 404), and a page gets its own test without the answers.
  Each try is a row of `posttest` with the questions as that person got them, so it can be read later even when the bank has changed. Its id is the number on the certificate.
  Settings are in `module.post` (`{on, n, pass, tries, picks}`): instructors use the suggested questions (taken from the steps in turn, in a fixed mix of kinds;
  a second try gets others) or choose their own on the Build modules page (`picks`). The best finished try counts. While tries are left, the answers page
  says why a chosen answer is not the best one and keeps the right answers hidden; after passing, or with no tries left, and always for instructors, it shows them.
  After lessons change, the bank is made again: `node tools/posttest/harvest.mjs <folder>` (opens every lesson in a browser, a few hours), then `node tools/posttest/build.mjs <folder>`.
  Checks: `node test/posttest.mjs` (part of `npm test`).
- `migrations/` is the database (Cloudflare D1). The first admin is added by hand in the D1 console:
  `INSERT INTO user (id, email, createdAt, updatedAt, role) VALUES ('<any id>', '<email in lower case>', '<ISO time>', '<ISO time>', 'admin');`
- `AUTH_SECRET` (at least 32 random characters) is a Worker secret. Changing it signs everyone out.

Try it here: put `AUTH_SECRET=<32+ characters>` in `.dev.vars`, then `npm ci`, `npm run migrate:local`, `npm run dev`. Emails are not
sent; the code is printed in the terminal. `npm test` starts its own copy and checks everything (needs Playwright).

Deploy: Workers Builds with root directory `accounts`; build command `npm ci`; deploy command `npx wrangler deploy && npx wrangler d1 migrations apply DB --remote`.
