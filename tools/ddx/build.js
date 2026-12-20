// Builds <sim>/ddxdata.js for ddx.js ("🤔 What else could it be?") from the plain-text sources in tools/ddx/src/*.txt.
// Run from the repo root:  node tools/ddx/build.js        (prints coverage; exits 1 if any case has no differential)
//
// Source format (one entry per block, blank lines ignored, # at line start = comment):
//   ## key | Title shown in the box (the working diagnosis)
//   @ sim: id id id                 cases that use this entry (sim = folder name, e.g. brain-sim, heart)
//   - Alternative | How to tell it apart (one or two sentences)
//   - !Alternative | ...            leading ! marks a can't-miss diagnosis
//   = What clinches the working diagnosis
//   * Optional exam pearl
//   + key sim: id id                (anywhere, any file) attach more cases to an entry written elsewhere
// Case ids come from caseindex.js (every simulator's [id, name]). A case listed twice keeps its first entry and warns.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), SRC = path.join(__dirname, 'src');
const idx = (() => { const s = fs.readFileSync(path.join(ROOT, 'caseindex.js'), 'utf8'); return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); })();
const E = {}, MAP = {}, warn = [];
const attach = (key, sim, ids, where) => {
  if (!idx[sim]) { warn.push(`${where}: unknown sim ${sim}`); return; }
  MAP[sim] = MAP[sim] || {};
  for (const id of ids.split(/[\s,]+/).filter(Boolean)) {
    if (!idx[sim].some(c => c[0] === id)) { warn.push(`${where}: ${sim} has no case "${id}"`); continue; }
    if (MAP[sim][id]) { warn.push(`${where}: ${sim}:${id} already uses ${MAP[sim][id]}, not ${key}`); continue; }
    MAP[sim][id] = key;
  }
};
const later = [];
for (const f of fs.readdirSync(SRC).filter(f => f.endsWith('.txt')).sort()) {
  let cur = null;
  fs.readFileSync(path.join(SRC, f), 'utf8').split('\n').forEach((raw, i) => {
    const ln = raw.trim(), where = `${f}:${i + 1}`;
    if (!ln || ln.startsWith('# ')) return;
    let m;
    if ((m = ln.match(/^##\s*([\w-]+)\s*\|\s*(.+)$/))) {
      if (E[m[1]]) warn.push(`${where}: duplicate key ${m[1]}`);
      cur = E[m[1]] = {t: m[2].trim(), dx: [], k: '', p: ''}; cur.key = m[1]; cur.where = where; return;
    }
    if ((m = ln.match(/^\+\s*([\w-]+)\s+([\w-]+)\s*:\s*(.+)$/))) { later.push([m[1], m[2], m[3], where]); return; }
    if (!cur) { warn.push(`${where}: line outside an entry`); return; }
    if ((m = ln.match(/^@\s*([\w-]+)\s*:\s*(.+)$/))) { later.push([cur.key, m[1], m[2], where]); return; }
    if ((m = ln.match(/^-\s*(!?)(.+?)\s*\|\s*(.+)$/))) { cur.dx.push(m[1] ? [m[2].trim(), m[3].trim(), 1] : [m[2].trim(), m[3].trim()]); return; }
    if (ln.startsWith('=')) { cur.k = ln.slice(1).trim(); return; }
    if (ln.startsWith('*')) { cur.p = ln.slice(1).trim(); return; }
    warn.push(`${where}: cannot read "${ln.slice(0, 60)}"`);
  });
}
for (const [key, sim, ids, where] of later) { if (!E[key]) { warn.push(`${where}: no entry ${key}`); continue; } attach(key, sim, ids, where); }
for (const k in E) { const e = E[k]; if (e.dx.length < 3) warn.push(`${e.where}: ${k} has only ${e.dx.length} alternatives`); if (!e.k) warn.push(`${e.where}: ${k} has no "=" line`); }
let missing = 0, total = 0;
for (const sim in idx) {
  const m = MAP[sim] || {}, out = {E: {}, C: {}};
  for (const [id] of idx[sim]) { total++; const k = m[id]; if (!k) { missing++; console.log(`  no differential: ${sim}:${id}  ${idx[sim].find(c => c[0] === id)[1]}`); continue; }
    out.C[id] = k; if (!out.E[k]) { const {t, dx, k: kk, p} = E[k]; out.E[k] = p ? {t, dx, k: kk, p} : {t, dx, k: kk}; } }
  const body = `// "What else could it be?" for every ${sim} case. Built by tools/ddx/build.js from tools/ddx/src/*.txt: edit those, not this.\nwindow.DDX_DATA = ${JSON.stringify(out)};\n`;
  fs.writeFileSync(path.join(ROOT, sim, 'ddxdata.js'), body);
  console.log(`${sim}: ${Object.keys(out.C).length}/${idx[sim].length} cases, ${Object.keys(out.E).length} entries, ${(body.length / 1024).toFixed(0)} KB`);
}
warn.forEach(w => console.log('WARN ' + w));
console.log(`${total - missing}/${total} cases have a differential; ${Object.keys(E).length} entries; ${warn.length} warnings`);
process.exit(missing || warn.length ? 1 : 0);
