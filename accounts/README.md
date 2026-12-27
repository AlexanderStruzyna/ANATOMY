# Anatomy+ with accounts

A second Cloudflare Worker (`anatomyplus`) that serves the same simulators as the `anatomy` Worker, with our own welcome
page and sign-in instead of Cloudflare Access.

- `src/index.js` checks every request. Signed out: only the exact addresses in `OPEN`. Add a file there only if anyone may see it.
- `src/auth.js` signs people in with a 6-digit code by email (Better Auth, hashed codes, 10 minutes, 3 tries). Only emails on the list get one.
- `../welcome/` has the pages: welcome, account, people (admins) and `sync.js`, which saves study progress to the account.
  `src/index.js` adds `sync.js` to each simulator page, so the simulators need no changes. What is saved: `SAVED` in both files.
- Organizations (schools, workplaces) have a name, seats and a last day of access, all set on the people page. `ended()` in
  `src/index.js` keeps their people out after that day; nothing is erased. Only an empty organization can be removed.
- `migrations/` is the database (Cloudflare D1). The first admin is added by hand in the D1 console:
  `INSERT INTO user (id, email, createdAt, updatedAt, role) VALUES ('<any id>', '<email in lower case>', '<ISO time>', '<ISO time>', 'admin');`
- `AUTH_SECRET` (at least 32 random characters) is a Worker secret. Changing it signs everyone out.

Try it here: put `AUTH_SECRET=<32+ characters>` in `.dev.vars`, then `npm ci`, `npm run migrate:local`, `npm run dev`. Emails are not
sent; the code is printed in the terminal. `npm test` starts its own copy and checks everything (needs Playwright).

Deploy: Workers Builds with root directory `accounts`; build command `npm ci`; deploy command `npx wrangler deploy && npx wrangler d1 migrations apply DB --remote`.
