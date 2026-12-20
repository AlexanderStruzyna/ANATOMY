// Builds ../../caseindex.js: every simulator's case ids and names, read from the running pages (window.__simCases,
// set in each ui.js and in brain-sim/partwire.js). crosslink.js uses it to link a case to the same patient elsewhere.
// Run from the repo root with a local server:  python3 -m http.server 8765 &  node tools/crosslink/build-index.js
// Needs Playwright (preinstalled in the cloud sessions: NODE_PATH=$(npm root -g)). Re-run after adding cases.
const {chromium} = require('playwright');
const fs = require('fs');
const SIMS = ['brain-sim', 'heart', 'lungs', 'renal', 'blood', 'nervous-system', 'vascular', 'digestive', 'endocrine', 'musculoskeletal', 'reproductive'];
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const out = {};
  for (const s of SIMS) {
    const p = await b.newPage({viewport: {width: 1200, height: 800}});
    await p.goto(`http://localhost:${process.env.PORT || 8765}/${s}/index.html`, {waitUntil: 'load'});
    let list = null;
    for (let i = 0; i < 24 && !list; i++) { await p.waitForTimeout(2500); list = await p.evaluate(() => { try { const l = window.__simCases && window.__simCases(); return l && l.length ? l : null; } catch (e) { return null; } }); }
    const seen = new Set();
    out[s] = (list || []).filter(([id, n]) => id && n && !seen.has(id) && seen.add(id)).map(([id, n]) => [String(id), String(n).replace(/\s+/g, ' ').trim()]);
    console.log(s, out[s].length);
    await p.close();
  }
  await b.close();
  const body = Object.entries(out).map(([s, l]) => `${JSON.stringify(s)}: [\n${l.map(x => JSON.stringify(x)).join(',\n')}]`).join(',\n');
  fs.writeFileSync('caseindex.js', `// Every simulator's cases [id, name], built by tools/crosslink/build-index.js. Used by crosslink.js.\nwindow.CASEINDEX = {\n${body}\n};\n`);
})();
