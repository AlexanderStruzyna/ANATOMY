// Moves the brain simulator's inline mesh (BRAIN_B64, ~7.5 MB of brain-sim/index.html) into brain-sim/brain.mpk
// (meshopt + gzip, read by meshpack.js) plus brain-sim/brain.bin (raw fallback). The scripts after the mesh wait
// (type="text/x-brainwait") until it has loaded, then run in their original order. Re-run after every brain export:
//   cd tools && npm i meshoptimizer@1.3.0 && node brainpack.mjs
// If an export puts BRAIN_B64 back inline the page still works, only slower.
import {MeshoptEncoder as E, MeshoptDecoder as D} from 'meshoptimizer';
import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url)), dir = path.join(here, '../brain-sim'), htmlF = path.join(dir, 'index.html');
let html = fs.readFileSync(htmlF, 'utf8');
const m = html.match(/<script>const BRAIN_META=(\[[^;]*\]);const BRAIN_B64="([A-Za-z0-9+\/=]*)";<\/script>/);
if (!m) { console.log(html.includes('BRAIN_U8') ? 'already packed' : 'BRAIN_B64 block not found'); process.exit(html.includes('BRAIN_U8') ? 0 : 1); }
const META = JSON.parse(m[1]), raw = Buffer.from(m[2], 'base64'), ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
const BM_OLD = 'const s=atob(BRAIN_B64);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);';
if (!html.includes(BM_OLD)) throw new Error('mesh reader line changed; update BM_OLD');
await E.ready; await D.ready;
const chunks = []; const U = (...xs) => chunks.push(Buffer.from(new Uint32Array(xs).buffer)); const F = (...xs) => chunks.push(Buffer.from(new Float32Array(xs).buffer));
const B = b => { chunks.push(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); const pad = ((b.byteLength + 3) & ~3) - b.byteLength; if (pad) chunks.push(Buffer.alloc(pad)); };
U(0x314b504d, 3, META.length, raw.length);
let off = 0, maxErr = 0;
for (const [v, t] of META) {
  const p = new Float32Array(ab.slice(off, off + v * 12)); off += v * 12;
  const ix = new Uint32Array(ab.slice(off, off + t * 12)); off += t * 12;
  const lo = [0, 1, 2].map(j => { let a = Infinity; for (let i = j; i < p.length; i += 3) a = Math.min(a, p[i]); return a; });
  const hi = [0, 1, 2].map(j => { let a = -Infinity; for (let i = j; i < p.length; i += 3) a = Math.max(a, p[i]); return a; });
  const sc = [0, 1, 2].map(j => Math.fround((hi[j] - lo[j]) / 65535) || 1);
  const inv = new Int32Array(v).fill(-1), order = new Uint32Array(v); let n = 0;
  for (const i of ix) if (inv[i] < 0) { inv[i] = n; order[n++] = i; }
  for (let i = 0; i < v; i++) if (inv[i] < 0) { inv[i] = n; order[n++] = i; }
  const nix = new Uint32Array(t * 3); for (let k = 0; k < t * 3; k++) nix[k] = inv[ix[k]];
  const vb = new Uint16Array(v * 4);
  for (let k = 0; k < v; k++) for (let j = 0; j < 3; j++) vb[k*4+j] = Math.max(0, Math.min(65535, Math.round((p[order[k]*3+j] - Math.fround(lo[j])) / sc[j])));
  const bI = E.encodeIndexBuffer(new Uint8Array(nix.buffer), t * 3, 4), bV = E.encodeVertexBufferLevel(new Uint8Array(vb.buffer), v, 8, 3, 1), bP = E.encodeIndexSequence(new Uint8Array(order.buffer), v, 4);
  const dix = new Uint32Array(t * 3); D.decodeIndexBuffer(new Uint8Array(dix.buffer), t * 3, 4, bI);
  const rot = new Uint8Array((t + 3) >> 2); let anyR = false;
  for (let i = 0; i < t; i++) {
    const x = dix[i*3], y = dix[i*3+1], z = dix[i*3+2], o0 = nix[i*3], o1 = nix[i*3+1], o2 = nix[i*3+2];
    const r = (x === o0 && y === o1 && z === o2) ? 0 : (y === o0 && z === o1 && x === o2) ? 1 : (z === o0 && x === o1 && y === o2) ? 2 : -1;
    if (r < 0) throw new Error('index codec changed a triangle'); if (r) { rot[i >> 2] |= r << ((i & 3) * 2); anyR = true; }
  }
  const bR = anyR ? rot : new Uint8Array(0);
  U(v, t, 0, 1, 0, bI.length, bV.length, bP.length, bR.length, 0); F(...lo, ...sc); B(bI); B(bV); B(bP); B(bR);
}
const gz = zlib.gzipSync(Buffer.concat(chunks), {level: 9});
// verify with the browser unpacker
const mod = await import(url.pathToFileURL(path.join(here, 'meshpack.js')).href + '?t=' + Date.now());
globalThis.fetch = async () => new Response(gz, {headers: {'content-type': 'application/octet-stream'}});
const back = await mod.unpackMesh('x', null, raw.length); off = 0;
for (const [v, t] of META) {
  const a = new Float32Array(ab, off, v * 3), b = new Float32Array(back, off, v * 3); for (let i = 0; i < a.length; i++) maxErr = Math.max(maxErr, Math.abs(a[i] - b[i])); off += v * 12;
  const c = new Uint32Array(ab, off, t * 3), d = new Uint32Array(back, off, t * 3); for (let i = 0; i < c.length; i++) if (c[i] !== d[i]) throw new Error('index mismatch'); off += t * 12;
}
if (maxErr > 0.001) throw new Error('position error ' + maxErr);
fs.writeFileSync(path.join(dir, 'brain.mpk'), gz); fs.writeFileSync(path.join(dir, 'brain.bin'), raw);
// page: the mesh script becomes a loader; every later script waits for it
const head = m.index + m[0].length;
let rest = html.slice(head).replace(/<script(\s[^>]*)?>/g, (t, a) => '<script type="text/x-brainwait"' + (a || '') + '>');
const loader = `<script>const BRAIN_META=${m[1]};var BRAIN_U8=null;
/* the brain mesh loads from brain.mpk (about a third of the old inline copy); the scripts below run once it is here */
(function(){
  function runAll(){ var list=[].slice.call(document.querySelectorAll('script[type="text/x-brainwait"]')), i=0;
    (function next(){ if(i>=list.length) return; var o=list[i++], s=document.createElement('script');
      for(var k=0;k<o.attributes.length;k++){ var at=o.attributes[k]; if(at.name!=='type') s.setAttribute(at.name, at.value); }
      if(o.src){ s.async=false; s.onload=s.onerror=next; o.parentNode.replaceChild(s,o); }
      else { s.text=o.text; o.parentNode.replaceChild(s,o); next(); } })(); }
  function done(buf){ BRAIN_U8=new Uint8Array(buf); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', runAll); else runAll(); }
  function fallback(){ fetch('brain.bin?v=1').then(function(r){ return r.arrayBuffer(); }).then(done, function(e){ var d=document.createElement('div'); d.textContent='Could not load the brain model: '+e; d.style.cssText='position:fixed;top:40%;left:0;right:0;text-align:center;color:#fff;z-index:99'; document.body.appendChild(d); }); }
  import('./meshpack.js?v=2').then(function(M){ return M.unpackMesh('brain.mpk?v=1', null, ${raw.length}); }).then(function(b){ b ? done(b) : fallback(); }, function(e){ console.warn('brain pack', e); fallback(); });
})();
</script>`;
// the scripts now start inside a frame, so the first frame time can be a little before the loop's start time: never step back
rest = rest.replace('const dt=Math.min(0.05,(now-lt)/1000);', 'const dt=Math.max(0,Math.min(0.05,(now-lt)/1000));');
html = html.slice(0, m.index) + loader + rest.replace(BM_OLD, 'const u=BRAIN_U8;');
if (!html.includes('brain.mpk?v=1" as="fetch"')) html = html.replace(/<head>/i, '<head><link rel="preload" href="brain.mpk?v=1" as="fetch" crossorigin>');
fs.writeFileSync(htmlF, html);
fs.copyFileSync(path.join(here, 'meshpack.js'), path.join(dir, 'meshpack.js'));
console.log('brain.mpk', gz.length, 'raw', raw.length, 'max error', maxErr.toFixed(5), 'cm; index.html', html.length);
