// Builds <sim>/pvardata.js for patientvar.js ("👥 Change the patient") from tools/pvar/src/*.txt, and the root
// pvarindex.js (every case that has variants, for the home page and the case badges).
// Run from the repo root:  node tools/pvar/build.js        (exits 1 on any warning)
//
// Source format (blank lines ignored, "# " at line start = comment):
//   ## <sim> <caseId>                    a case (sim = folder name, e.g. brain-sim, heart; id from caseindex.js)
//   ### <emoji> | <short label>          one variant of that patient (3 or so per case)
//   > The new patient in one or two sentences
//   - <kind> | text                      what changes; kind = test, tx, dose, avoid, target, watch, ddx
//   * Why it changes (the teaching point)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), SRC = path.join(__dirname, 'src');
const idx = (() => { const s = fs.readFileSync(path.join(ROOT, 'caseindex.js'), 'utf8'); return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); })();
const KINDS = ['test', 'tx', 'dose', 'avoid', 'target', 'watch', 'ddx'];
const OUT = {}, warn = [];
for (const f of fs.readdirSync(SRC).filter(f => f.endsWith('.txt')).sort()) {
  let c = null, v = null;
  fs.readFileSync(path.join(SRC, f), 'utf8').split('\n').forEach((raw, i) => {
    const ln = raw.trim(), where = `${f}:${i + 1}`;
    if (!ln || ln.startsWith('# ')) return;
    let m;
    if ((m = ln.match(/^##\s+([\w-]+)\s+([\w-]+)$/))) {
      const [, sim, id] = m, hit = idx[sim] && idx[sim].find(x => x[0] === id);
      if (!hit) { warn.push(`${where}: ${sim} has no case "${id}"`); c = null; return; }
      OUT[sim] = OUT[sim] || {};
      if (OUT[sim][id]) warn.push(`${where}: ${sim}:${id} listed twice`);
      c = OUT[sim][id] = {n: hit[1], v: []}; v = null; return;
    }
    if (!c) { warn.push(`${where}: line outside a case`); return; }
    if ((m = ln.match(/^###\s*(\S+)\s*\|\s*(.+)$/))) { v = {i: m[1], l: m[2].trim(), s: '', c: [], w: ''}; c.v.push(v); return; }
    if (!v) { warn.push(`${where}: line outside a variant`); return; }
    if (ln.startsWith('>')) { v.s = ln.slice(1).trim(); return; }
    if ((m = ln.match(/^-\s*(\w+)\s*\|\s*(.+)$/))) {
      if (!KINDS.includes(m[1])) warn.push(`${where}: unknown kind ${m[1]}`);
      v.c.push([m[1], m[2].trim()]); return;
    }
    if (ln.startsWith('*')) { v.w = ln.slice(1).trim(); return; }
    warn.push(`${where}: cannot read "${ln.slice(0, 60)}"`);
  });
}
const list = {};
let nc = 0, nv = 0;
for (const sim of Object.keys(idx)) {
  const d = OUT[sim] || {};
  for (const [id, c] of Object.entries(d)) {
    if (c.v.length < 2) warn.push(`${sim}:${id} has only ${c.v.length} variant`);
    c.v.forEach(v => { if (!v.s || !v.c.length || !v.w) warn.push(`${sim}:${id} "${v.l}" needs a > story, - changes and a * why`); });
    nc++; nv += c.v.length;
  }
  list[sim] = Object.entries(d).map(([id, c]) => [id, c.n, c.v.map(v => v.i + ' ' + v.l)]);
  const body = `// "Change the patient" variants for ${sim} cases. Built by tools/pvar/build.js from tools/pvar/src/*.txt: edit those, not this.\nwindow.PVAR_DATA = ${JSON.stringify(d)};\n`;
  fs.writeFileSync(path.join(ROOT, sim, 'pvardata.js'), body);
  console.log(`${sim}: ${Object.keys(d).length} cases, ${Object.values(d).reduce((a, c) => a + c.v.length, 0)} variants, ${(body.length / 1024).toFixed(1)} KB`);
}
fs.writeFileSync(path.join(ROOT, 'pvarindex.js'), `// Cases with "Change the patient" variants, per simulator: [id, name, [variant labels]]. Built by tools/pvar/build.js.\nwindow.PVAR_INDEX = ${JSON.stringify(list)};\n`);
warn.forEach(w => console.log('WARN ' + w));
console.log(`${nc} cases, ${nv} variants; ${warn.length} warnings`);
process.exit(warn.length ? 1 : 0);
