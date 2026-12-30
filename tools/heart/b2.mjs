// tubes of all vessels, one mesh for each part: out.bin + out.json
import fs from 'fs'; import {plan, tube} from '../../vesseltree.js';
const J = JSON.parse(fs.readFileSync('ves.json')), by = {}, out = [], buf = []; let off = 0;
const list = J.map(v => by[v.k] = {k:v.k, part:v.part, kind:v.kind, pts:v.pts, r:v.r, dir:'out', tp:v.tp ?? 1, e:2, p:null});
J.forEach(v => { if (v.p) by[v.k].p = by[v.p]; });
for (const v of list) { const r = Math.max(...v.r); v.S = r > 0.15 ? 22 : r > 0.09 ? 16 : r > 0.06 ? 12 : 9; }
plan(list); const parts = {};
for (const v of list) { const g = tube(v), P = parts[v.part] ||= {pos:[], nor:[], ctr:[], idx:[], n:0}; for (const k of ['pos', 'nor', 'ctr']) for (const x of g[k]) P[k].push(x); for (const i of g.idx) P.idx.push(i + P.n); P.n += g.way.length; }
for (const [k, P] of Object.entries(parts)) { const b = [Buffer.from(new Float32Array(P.pos).buffer), Buffer.from(new Float32Array(P.nor).buffer), Buffer.from(new Float32Array(P.ctr).buffer), Buffer.from(new Uint32Array(P.idx).buffer)]; out.push({k, v:P.n, t:P.idx.length / 3, off}); for (const x of b) { buf.push(x); off += x.length; } }
fs.writeFileSync('tubes.bin', Buffer.concat(buf)); fs.writeFileSync('tubes.json', JSON.stringify(out)); console.log(out.map(o => o.k + ' ' + o.v + '/' + o.t).join(', '), 'all', out.reduce((s, o) => s + o.t, 0));
