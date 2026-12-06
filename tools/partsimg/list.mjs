// Prints JSON [[slug, query], ...] for a simulator's components.js (organ pictures and parts with an image search).
import fs from 'fs'; import vm from 'vm';
const f = process.argv[2]; const ctx = {window: {}}; vm.runInNewContext(fs.readFileSync(f, 'utf8'), ctx);
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const out = [];
for (const [o, d] of Object.entries(ctx.window.ORGAN_PARTS)) {
  (d.pics || []).forEach((p, i) => p[1] && out.push([slug(o + ' pic ' + i), p[1]]));
  for (const [, ps] of d.groups) for (const p of ps) if (p[4]) out.push([slug(o + ' ' + p[0]), p[4]]);
}
console.log(JSON.stringify(out));
