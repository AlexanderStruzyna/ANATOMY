// The steps of "Learn" in the EKG section (heart/ekglearn.js) and of the rhythm lessons: reads ekg/learn/*.txt (README there), checks every line and
// gives back { rhythm: [step, …] }. build.mjs writes them to heart/ekgsteps.js, ekg.mjs makes pages of them.
import fs from 'node:fs';
import path from 'node:path';

const VIEWS = ['back', 'pouch', 'front', 'four', 'right', 'node', 'sa', 'left', 'ring', 'path'], PLACES = 'sa exit vagus symp artery coat node fast slow his cs ra la rv lv hira low lefta rvot wall apex tv mv ap svc sept rbb lbb wa wv wi wl vein pouch isth clot'.split(' '), TIME = /^(?:(\w+):)?([pPqetns])([+-]\.?\d+(?:\.\d+)?)?$/;
export function learnSteps(dir, SRC, ids, stories) {
  const out = {}, used = new Set();
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort()) {
    let id = null, s = null, n = 0; const bad = m => { throw Error(`ekg/learn/${f}:${n}: ${m}`); };
    const words = t => { for (const [, c] of t.matchAll(/\[(\w+)\]/g)) { if (!SRC[c]) bad(`no source ${c}`); used.add(c); } if (/\[[^\]]*\s[^\]]*\]/.test(t)) bad('one code in each bracket'); if (/doctors? calls?|\b(she|he|her|his|him)\b(?! bundle)/i.test(t.replace(/\b(bundle|branch\w*) of His|\bHis\b/g, ''))) bad(`no "she", "he" or "doctors call": ${t.slice(0, 80)}`); if (/—|–|→/.test(t)) bad('no dashes or arrows'); return t; };
    const time = t => { const m = TIME.exec(t) || bad(`not a time: ${t}`); return m[1] ? t : t; };
    const end = () => { if (s && !s.strip) bad('the step before has no strip:'); if (s && !s.p.length) bad('the step before has no words'); };
    for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n').map(l => l.trim())) { n++; if (!l || l.startsWith('//')) continue;
      if (l.startsWith('=== ')) { end(); s = null; id = l.slice(4).trim(); if (!ids.has(id) || out[id]) bad(`rhythm ${id}`); out[id] = []; continue; }
      if (l.startsWith('## ')) { end(); const [t, v, names] = l.slice(3).split(' | ').map(x => x.trim()); if (!VIEWS.includes(v)) bad(`view ${v}`); s = { t: words(t), v, l: (names || '').split(/\s+;\s+/).filter(Boolean).map(x => { const m = /^(\w+)([*!]?)=(.+)$/.exec(x) || bad(`name ${x}`); if (!PLACES.includes(m[1])) bad(`place ${m[1]}`); if (m[1] === 'sa' && !['right', 'front', 'sa'].includes(v)) bad(`the sinus node is cut away in the view ${v}: take right, front or sa`); return [m[1], m[3], ...(m[2] ? [m[2] === '*' ? 'spark' : 'block'] : [])]; }), p: [] }; (out[id] || bad('no rhythm yet')).push(s); continue; }
      if (!s) bad('no step yet'); const m = /^(strip|mark|ekg|why|go): (.+)$/.exec(l);
      if (!m) { const li = l.startsWith('- '); words(l); const q = s.p[s.p.length - 1]; if (li && q?.startsWith('<ul>')) s.p[s.p.length - 1] = q.replace('</ul>', `<li>${l.slice(2)}</li></ul>`); else s.p.push(li ? `<ul><li>${l.slice(2)}</li></ul>` : l); continue; }
      const [, k, v] = m; if (s[k] || k === 'mark' && s.m) bad(`a second ${k}: in one step`);
      if (k === 'strip') { const w = v.split(/\s+/), r = w.shift(); if (!ids.has(r) && !stories.has(r)) bad(`rhythm ${r}`); if (r !== id) s.r = r; s.strip = 1; for (const o of ['pulse', 'cell', 'meas', 'lad', 'v1', 'near']) if (w.includes(o)) { s[o] = 1; w.splice(w.indexOf(o), 1); }
        if (w[0] === 'live') { s.live = w[1] || 1; if (w[1] && !['real', 'half', 'slow'].includes(w[1])) bad('live real, half or slow'); continue; }
        if (!stories.has(r)) { s.b = w.shift(); if (!['p', 'q', 'P', 'odd', 'p1', 'p2', 'p3'].includes(s.b)) bad('which beat: p q P odd, or p1 p2 p3 for the other places in the atria'); } s.a = time(w[0]); s.z = time(w[1]); if (stories.has(r)) s.b = TIME.exec(s.a)[1] || bad('a story needs the name of the beat'); s.s = +w[2] || bad('how many seconds?'); if (w[3]) bad(`strip: ${w[3]}`); }
      else if (k === 'mark') s.m = v.split(/\s+;\s+/).map(x => { const w = x.split(/\s+/), a = time(w.shift()); if (w[0] === '>') return { a, t: words(w.slice(1).join(' ')) }; const z = time(w.shift() || ''), t = words(w.join(' ')); return t.startsWith('=') ? { a, z, t: t.slice(1), own: 1 } : { a, z, t }; });
      else if (k === 'go') { const [r, t] = v.split(' | '); if (!ids.has(r) || !t) bad('go: rhythm | words'); s.go = [r, t]; }
      else s[k] = words(v); }
    end();
  }
  return { steps: out, used };
}
/** The file that the simulator loads. A code becomes a small link with the name of its source. */
export const stepsFile = ({ steps, used }, SRC) => `// Made by tools/institution/build.mjs from tools/institution/ekg/learn/*.txt. Do not edit.\nexport const SRC=${JSON.stringify(Object.fromEntries([...used].sort().map(c => [c, SRC[c]])))};\nexport const DATA={\n${Object.entries(steps).map(([id, l]) => `${id}:[\n${l.map(({ strip, ...s }) => JSON.stringify(s)).join(',\n')}]`).join(',\n')}\n};\n`;
