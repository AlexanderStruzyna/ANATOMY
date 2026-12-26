// Builds ../../caseindex.js and ../../findindex.js from the running pages.
//  caseindex.js: every simulator's case ids and names (window.__simCases, set in each ui.js and in brain-sim/partwire.js).
//    crosslink.js uses it to link a case to the same patient elsewhere; the home page counts cases and searches them.
//  findindex.js: every simulator's structures, for the home page search: the "Anatomy and physiology" topics and parts
//    (window.ORGAN_PARTS from components.js + deep.js) and the names of the parts in its 3D model (PartFocus.index()).
// Run from the repo root with a local server:  python3 -m http.server 8765 &  node tools/crosslink/build-index.js
// Only some simulators: add their folders, e.g.  node tools/crosslink/build-index.js surgery  (the others keep what they have).
// Needs Playwright (preinstalled in the cloud sessions: NODE_PATH=$(npm root -g)). Re-run after adding cases or parts.
const {chromium} = require('playwright');
const fs = require('fs');
const SIMS = ['brain-sim', 'heart', 'lungs', 'renal', 'blood', 'nervous-system', 'vascular', 'digestive', 'endocrine', 'musculoskeletal', 'reproductive', 'surgery', 'senses', 'whole'];
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const out = {}, find = {}, only = process.argv.slice(2);
  if (only.length) { global.window = {}; for (const f of ['caseindex.js', 'findindex.js']) (0, eval)(fs.readFileSync(f, 'utf8')); for (const s of SIMS) { out[s] = window.CASEINDEX[s] || []; find[s] = window.FINDINDEX[s] || {o: [], m: []}; } }
  for (const s of only.length ? only : SIMS) {
    const p = await b.newPage({viewport: {width: 1200, height: 800}});
    await p.goto(`http://localhost:${process.env.PORT || 8765}/${s}/index.html?guide=0`, {waitUntil: 'domcontentloaded', timeout: 180000});
    let list = null;
    for (let i = 0; i < 24 && !list; i++) { await p.waitForTimeout(2500); list = await p.evaluate(() => { try { const l = window.__simCases && window.__simCases(); return l && l.length ? l : null; } catch (e) { return null; } }); }
    const seen = new Set();
    out[s] = (list || []).filter(([id, n]) => id && n && !seen.has(id) && seen.add(id)).map(([id, n]) => [String(id), String(n).replace(/\s+/g, ' ').trim()]);
    // 3D part names: wait until the count stops growing (some models add vessels, nerves or extra parts after loading)
    let last = -1, same = 0, labels = [];
    for (let i = 0; i < 30 && same < 3; i++) {
      await p.waitForTimeout(2000);
      labels = await p.evaluate(() => { try { return window.PartFocus ? window.PartFocus.index().map(e => e.label) : []; } catch (e) { return []; } });
      if (labels.length === last) same++; else { same = 0; last = labels.length; }
      if (!labels.length && i > 4) break;   // no 3D model (blood)
    }
    const organs = await p.evaluate(() => Object.entries(window.ORGAN_PARTS || {}).map(([k, o]) => [k, (o.groups || []).flatMap(g => (g[1] || []).map(x => x[0])), o.kind === 'phys' ? 1 : 0]));
    const clean = l => String(l).replace(/\s+/g, ' ').trim();
    const m = [...new Set(labels.map(clean).filter(l => l.length > 2 && l.length < 90 && !/^(skin|body|mesh|group)\b/i.test(l)))].sort();
    find[s] = {o: organs, m};
    console.log(s, out[s].length, 'cases', organs.length, 'topics', m.length, '3D parts');
    await p.close();
  }
  await b.close();
  const body = Object.entries(out).map(([s, l]) => `${JSON.stringify(s)}: [\n${l.map(x => JSON.stringify(x)).join(',\n')}]`).join(',\n');
  fs.writeFileSync('caseindex.js', `// Every simulator's cases [id, name], built by tools/crosslink/build-index.js. Used by crosslink.js and the home page.\nwindow.CASEINDEX = {\n${body}\n};\n`);
  const fb = Object.entries(find).map(([s, f]) => `${JSON.stringify(s)}: {\n"o": [\n${f.o.map(x => JSON.stringify(x)).join(',\n')}],\n"m": ${JSON.stringify(f.m)}}`).join(',\n');
  fs.writeFileSync('findindex.js', `// Every simulator's structures for the home page search, built by tools/crosslink/build-index.js.\n// o: Anatomy and physiology topics [topic, [parts], physiology?]; m: names of the parts in the 3D model.\nwindow.FINDINDEX = {\n${fb}\n};\n`);
})();
