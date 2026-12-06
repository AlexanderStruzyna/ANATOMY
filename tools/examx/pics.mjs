// Builds <sim>/exampics.js (window.EXAMX_PICS = [[src, caption, credit]]) from the real images a simulator already ships,
// for the image questions in ../../examx.js. Run from the repo root: node tools/examx/pics.mjs
import fs from 'fs'; import path from 'path'; import {pathToFileURL} from 'url';
globalThis.window = globalThis; globalThis.document = {querySelector: () => null, createElement: () => ({style: {}})};
const SIMS = {'heart': ['images.js'], 'lungs': ['images.js'], 'nervous-system': ['images.js'], 'vascular': ['images.js'], 'musculoskeletal': ['images.js'],
  'digestive': ['images.js'], 'renal': ['images.js'], 'reproductive': ['images.js'], 'endocrine': ['images.js'], 'brain-sim': ['rimgdata.js']};
for (const [sim, files] of Object.entries(SIMS)) {
  const out = new Map();
  const walk = (o, d = 0) => { if (!o || typeof o !== 'object' || d > 5) return;
    const src = o.src, cap = o.cap || o.d, cr = o.credit || [o.a, o.l].filter(Boolean).join(', ');
    if (typeof src === 'string' && typeof cap === 'string' && /\.(jpe?g|png|gif|webp)$/i.test(src) && fs.existsSync(path.join(sim, src)) && !out.has(src)) out.set(src, [src, cap, cr || '']);
    for (const v of Object.values(o)) walk(v, d + 1); };
  for (const f of files) {
    const p = path.resolve(sim, f);
    try { if (f.endsWith('rimgdata.js')) { (0, eval)(fs.readFileSync(p, 'utf8')); walk(globalThis.RIMGDATA); } else { const m = await import(pathToFileURL(p).href); walk(m); } }
    catch (e) { console.warn(sim, f, e.message); }
  }
  const list = [...out.values()];
  fs.writeFileSync(path.join(sim, 'exampics.js'), `// Real images this simulator already ships, for the image questions in examx.js (made by tools/examx/pics.mjs).\nwindow.EXAMX_PICS = ${JSON.stringify(list).replace(/\],\[/g, '],\n[')};\n`);
  console.log(sim, list.length);
}
