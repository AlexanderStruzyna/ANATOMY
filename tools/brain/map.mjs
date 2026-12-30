// Which artery and which vein serve every point of the cortex of the brain simulator: worked out once here (brain-sim/brainmap.bin, gzip), so that the page
// does not have to do it at every start (about 2 of its 5 seconds of work on a slow computer). Run it after every change of brain.bin, brainves.js or of the
// vessels and regions in brain-sim/index.html, and raise ?v= of brainmap.bin there:
//   (serve the repository, for example  npx http-server -p 8123)
//   NODE_PATH=$(npm root -g) node tools/brain/map.mjs http://127.0.0.1:8123           writes the file
//   NODE_PATH=$(npm root -g) node tools/brain/map.mjs http://127.0.0.1:8123 --check   says whether the file still fits
// The page notices by itself when the file does not fit (a sum over the model and all courses) and works it out as before.
import {createRequire} from 'module'; import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import url from 'url';
const {chromium} = createRequire(import.meta.url)('playwright');
const out = path.join(path.dirname(url.fileURLToPath(import.meta.url)), '../../brain-sim/brainmap.bin'), [at, check] = process.argv.slice(2);
const b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await (await b.newContext({serviceWorkers: 'block'})).newPage();
await p.addInitScript(() => { for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {}; });
await p.goto(at + '/brain-sim/?map=0', {waitUntil: 'commit'}); await p.waitForFunction('typeof BL!=="undefined"&&BL.MADE.L&&BL.MADE.R', null, {timeout: 90000});
const M = await p.evaluate('BL.MADE'); await b.close();
const reg = [...new Set([...M.L.reg, ...M.R.reg])].sort(), ven = [...new Set([...M.L.ven, ...M.R.ven])].sort();
if (reg.length > 255 || ven.length > 255) throw new Error('more than 255 names');
const text = Buffer.from(JSON.stringify({sum: {L: M.L.sum, R: M.R.sum}, n: {L: M.L.reg.length, R: M.R.reg.length}, reg, ven})), len = Buffer.alloc(4); len.writeUInt32LE(text.length);
const side = m => [Buffer.from(m.reg.map(x => reg.indexOf(x))), Buffer.from(m.ws), Buffer.from(m.ven.map(x => ven.indexOf(x)))], raw = Buffer.concat([len, text, ...side(M.L), ...side(M.R)]);
if (check) { const same = fs.existsSync(out) && zlib.gunzipSync(fs.readFileSync(out)).equals(raw); console.log(same ? 'brainmap.bin fits' : 'brainmap.bin is OLD: run tools/brain/map.mjs'); process.exit(same ? 0 : 1); }
const gz = zlib.gzipSync(raw, {level: 9}); fs.writeFileSync(out, gz); console.log('brainmap.bin', gz.length, 'bytes (raw', raw.length + '),', reg.length, 'regions,', ven.length, 'veins');
