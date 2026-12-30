// Reads the questions of every lesson by opening it in a browser, the way a student does, and keeps them as raw files for build.mjs.
// The lessons are put together in the page (institution/guide.js), so this is the only place that sees them whole.
//   a file server on the repository folder that lets the browser keep files (BASE=http://localhost:8766)
//   node tools/posttest/harvest.mjs <folder for the raw files> [only these refs …]
// A ref is "heart:hfref" (a case of a simulator) or "skill-defib" (a lesson of institution/). Files that exist are skipped, so it can be stopped and started again.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '../..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2], only = process.argv.slice(3), B = process.env.BASE || 'http://localhost:8765', N = +(process.env.PAGES || 6);
if (!out) { console.error('Give a folder for the raw files.'); process.exit(1); }
globalThis.window = {}; (0, eval)(read('caseindex.js')); (0, eval)(read('institution/cases.js')); (0, eval)(read('institution/skills.js'));
const refs = only.length ? only : [...Object.keys(window.SCHOOL_CASES), ...Object.entries(window.CASEINDEX).flatMap(([sim, l]) => l.map(c => `${sim}:${c[0]}`))];
export const fileOf = ref => ref.includes(':') ? ref.replace(':', '/') + '.json' : 'case/' + ref + '.json';
const todo = refs.filter(r => !fs.existsSync(path.join(out, fileOf(r))));
console.log(`${refs.length} lessons, ${todo.length} to read`);
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'];
let at = 0, bad = 0, done = 0; const t0 = Date.now();
// a browser of its own for each worker: pages that share one are slowed down when they are not in front
await Promise.all(Array.from({ length: N }, async () => {
  let b = await chromium.launch({ args: ARGS }), ctx = await b.newContext({ viewport: { width: 420, height: 320 } }); await ctx.addInitScript(() => { window.__TEST = 1; });
  while (at < todo.length) {
    const ref = todo[at++]; let got = null, p;
    try { p = await ctx.newPage(); } catch { await b.close().catch(() => {}); b = await chromium.launch({ args: ARGS }); ctx = await b.newContext({ viewport: { width: 420, height: 320 } }); await ctx.addInitScript(() => { window.__TEST = 1; }); p = await ctx.newPage(); }
    for (let turn = 0; turn < 2 && !got; turn++) try {
      await p.goto(`${B}/institution/case.html?${ref.includes(':') ? 'guide' : 'case'}=${ref}`, { timeout: 60000 });
      await p.waitForFunction(() => window.__C, null, { timeout: 90000 });
      got = await p.evaluate(() => { const C = window.__C; return { name: C.name || C.diagnosis || '', who: C.who || '', category: C.category || '', sim: C.sim || '', q: C.steps.filter(s => ['ask', 'match', 'order'].includes(s.kind)).map(({ kind, topic, q, options, answer, pairs, items, yes, show }) => ({ kind, topic, q, options, answer, pairs, items, yes, show })) }; });
    } catch { /* once more, then give up */ }
    await p.close().catch(() => {});
    if (!got) { bad++; console.log('NOT READ', ref); continue; }
    const f = path.join(out, fileOf(ref)); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(got));
    if (++done % 50 === 0) console.log(done, 'of', todo.length, Math.round((Date.now() - t0) / 1000) + ' s');
  }
  await b.close().catch(() => {});
}));
console.log(`read ${done}, not read ${bad}`); process.exit(bad ? 1 : 0);
