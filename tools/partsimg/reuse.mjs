// Links organ components to real images the simulator already ships (img/*.jpg with their credits in images.js or
// learn.js), writing <sim>/partsreuse.js (window.PARTS_IMG2 = {slug: [src, credit, page]}).
// Usage: node tools/partsimg/reuse.mjs <sim>   (mapping below: 'Organ|Part or pic N|image key')
import fs from 'fs';
const sim = process.argv[2].replace(/\/$/, '');
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const MAP = JSON.parse(fs.readFileSync(new URL('./reuse-map.json', import.meta.url)))[sim] || [];
const src = ['images.js', 'learn.js', 'oipics.js', 'txpics.js', 'rimgdata.js'].map(f => `${sim}/${f}`).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
function find(key) {
  // object-style entries: key: { src:..., credit/a:..., page/u:... }
  let m = new RegExp(`["']?${key}["']?\\s*:\\s*\\{([\\s\\S]*?)\\n\\s*\\}`).exec(src);
  let body = m && m[1];
  if (!body) { m = new RegExp(`\\{[^{}]*k:'${key}'[^{}]*\\}`).exec(src); body = m && m[0]; }
  if (!body) return null;
  const g = n => (new RegExp(`["']?${n}["']?\\s*:\\s*["']([^"']*)["']`).exec(body) || [])[1];
  let file = g('src') || (fs.existsSync(`${sim}/img/atlas/${key}.jpg`) ? `img/atlas/${key}.jpg` : null);
  if (!file || !fs.existsSync(`${sim}/${file}`)) return null;
  const credit = g('credit') || [g('a'), g('l')].filter(Boolean).join(', ') || 'Image credit in this simulator';
  return [file, credit.slice(0, 120), g('page') || g('u') || '', (g('cap') || g('d') || g('n') || '').slice(0, 160)];
}
const oc = fs.existsSync(`${sim}/img/parts/oi-credits.json`) ? JSON.parse(fs.readFileSync(`${sim}/img/parts/oi-credits.json`)) : {};
const out = {}; let miss = 0;
for (const line of MAP) {
  const [o, p, k] = line.split('|'); const r = find(k) || oc[k];
  if (!r) { console.log('missing image', sim, k); miss++; continue; }
  out[slug(o + ' ' + p)] = r;
}
fs.writeFileSync(`${sim}/partsreuse.js`, '// Organ components linked to images this simulator already ships (tools/partsimg/reuse.mjs). slug: [src, credit, page]\nwindow.PARTS_IMG2 = ' + JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"') + ';\n');
console.log(sim, Object.keys(out).length, 'linked,', miss, 'missing');
