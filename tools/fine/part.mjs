// Puts further parts of the original scan (BodyParts3D) into the models of the simulators: the light copies in their .bin and meta.json.
//   cd tools && npm i meshoptimizer@1.3.0 && node fine/part.mjs <BodyParts3D folder> [simulator ...]
//   then  ADD=brain07 node fine/build.mjs <BodyParts3D folder>      the detailed shapes of the same parts as a file of their own (or build everything anew)
//   and   STEP=0.001 node meshpack.mjs ../<simulator> <its .bin>    the packed model; raise the numbers of .mpk, .bin, meta.json and the backup copy
// The brain of the simulators had two holes: the scan calls the inferior frontal gyrus "accessory short gyrus", and the occipital lobe
// is the only part of the cortex that is no "gyrus" by name. Right and left follow the place (x below 0 = right), as some names of the scan are swapped.
import {MeshoptSimplifier as S, MeshoptEncoder as E} from 'meshoptimizer';
import {normals, readSTL} from './original.mjs'; import {read, write} from './model.mjs'; import fs from 'fs';
await S.ready; await E.ready;
const V = (n, t) => ({n, c:'brain', a:1, t}), B = {n:'Cerebrum', c:'brain'}, four = (o, t) => ({FMA72701:{...B, ...o, t}, FMA72702:{...B, ...o, t}, FMA72975:{...B, ...o, t}, FMA72976:{...B, ...o, t}});
export const ADD = {
  vascular:{bin:'vasc.bin', parts:{...four({a:1}, 1400),              // one byte a point: the artery that feeds it, filled in by tools/inside/brainfeed.mjs
    FMA61822:V('White matter of the cerebrum', 4000), FMA86464:V('Corpus callosum', 1800), FMA258714:V('Right thalamus', 700), FMA258716:V('Left thalamus', 700), FMA62008nsn:V('Hypothalamus', 900), FMA62394:V('Cerebral peduncles', 1200),
    FMA62045:V('Optic chiasm', 500), FMA50875:V('Right optic nerve', 700), FMA50878:V('Left optic nerve', 700), FMA62382:V('Right optic tract', 450), FMA67936:V('Left optic tract', 450), FMA13889:V('Pituitary gland', 700)},
    // the model called all of the cortex "Cerebrum"
    names:Object.assign(...[['superior frontal gyrus', 72653], ['middle frontal gyrus', 72655], ['precentral gyrus', 72661], ['postcentral gyrus', 72665], ['supramarginal gyrus', 72667], ['angular gyrus', 72669], ['middle temporal gyrus', 72685], ['inferior temporal gyrus', 72687],
      ['fusiform gyrus', 72689], ['parahippocampal gyrus', 72705], ['cingulate gyrus', 72717], ['superior temporal gyrus, front part', 72800], ['superior temporal gyrus, back part', 72804], ['insula', 72977], ['inferior frontal gyrus', 72701], ['occipital lobe', 72975]]
      .map(([n, k]) => ({['FMA' + k]:'Right ' + n, ['FMA' + (k + 1)]:'Left ' + n})), {FMA72702:'Left inferior frontal gyrus (Broca area)', BP50:'Right superior parietal lobule and precuneus', BP49:'Left superior parietal lobule and precuneus', BP51:'Orbital and straight gyri', FMA67943:'Pons', FMA62004:'Medulla oblongata', FMA61993nsn:'Midbrain'})},
  endocrine:{bin:'endo.bin', parts:{FMA72701:{...B, t:1100}, FMA72702:{...B, t:1100}}},
  'nervous-system':{bin:'ns.bin', parts:{
    FMA72701:{n:'Right inferior frontal gyrus', c:'gyr', t:3500}, FMA72702:{n:'Left inferior frontal gyrus (Broca area)', c:'gyr', t:3500}, FMA72975:{n:'Right occipital lobe (visual cortex)', c:'gyr', t:4500}, FMA72976:{n:'Left occipital lobe (visual cortex)', c:'gyr', t:4500},
    FMA72713:{n:'Right hippocampus', c:'deep', t:1200}, FMA72714:{n:'Left hippocampus', c:'deep', t:1200}, FMA72832:{n:'Right amygdala', c:'deep', t:600}, FMA72833:{n:'Left amygdala', c:'deep', t:600},
    FMA72830:{n:'Right globus pallidus', c:'deep', t:1200}, FMA72831:{n:'Left globus pallidus', c:'deep', t:1200},
    FMA72924:{n:'Right fornix', c:'wm', t:1600}, FMA72925:{n:'Left fornix', c:'wm', t:1600}, FMA61961:{n:'Anterior commissure', c:'wm', t:600}, FMA62072:{n:'Posterior commissure', c:'wm', t:400}, FMA61844:{n:'Septum pellucidum', c:'wm', t:900},
    FMA72939:{n:'Right stria terminalis', c:'wm', t:700}, FMA72940:{n:'Left stria terminalis', c:'wm', t:700}, FMA73413:{n:'Right stria medullaris of the thalamus', c:'wm', t:400}, FMA73414:{n:'Left stria medullaris of the thalamus', c:'wm', t:400},
    FMA62033:{n:'Pineal gland', c:'deep', t:900}, FMA62032:{n:'Habenula', c:'deep', t:400}, FMA74877:{n:'Mammillary bodies', c:'deep', t:700}, FMA62327:{n:'Tuber cinereum', c:'deep', t:900}, FMA61975:{n:'Lamina terminalis', c:'deep', t:500}, FMA13889:{n:'Pituitary gland', c:'deep', t:1600},
    FMA73422:{n:'Right superior colliculus', c:'bs', t:400}, FMA73423:{n:'Left superior colliculus', c:'bs', t:400}, FMA73434:{n:'Right inferior colliculus', c:'bs', t:400}, FMA73435:{n:'Left inferior colliculus', c:'bs', t:400},
    FMA73462:{n:'Brachium of the right superior colliculus', c:'bs', t:400}, FMA73461:{n:'Brachium of the left superior colliculus', c:'bs', t:400}, FMA73463:{n:'Brachium of the right inferior colliculus', c:'bs', t:400}, FMA73464:{n:'Brachium of the left inferior colliculus', c:'bs', t:400},
    FMA73303:{n:'Right lateral geniculate body', c:'deep', t:400}, FMA73304:{n:'Left lateral geniculate body', c:'deep', t:400}, FMA73309:{n:'Right medial geniculate body', c:'deep', t:400}, FMA73310:{n:'Left medial geniculate body', c:'deep', t:400},
    FMA274027:{n:'Right choroid plexus of the lateral ventricle', c:'chor', t:2200}, FMA274029:{n:'Left choroid plexus of the lateral ventricle', c:'chor', t:2200},
    FMA78454:{n:'Third ventricle', c:'vent', t:1600}, FMA78469:{n:'Fourth ventricle', c:'vent', t:1800}, FMA78467:{n:'Cerebral aqueduct', c:'vent', t:500}, FMA75351:{n:'Interventricular foramina (Monro)', c:'vent', t:600},
  }},
};
if (process.argv[1].endsWith('part.mjs')) {
  const [src, ...only] = process.argv.slice(2), STL = src + '/assets/BodyParts3D_data/stl/';
  for (const sim in ADD) {
    if (only.length && !only.includes(sim)) continue; const X = ADD[sim], R = read(sim, X.bin); R.parts = R.parts.filter(p => !(p.m.id in X.parts)); let n = 0, w = 0;
    for (const [id, o] of Object.entries(X.parts)) {
      const m = readSTL(STL + id + '.stl'); m.n = normals(m.p, m.i); let I = m.i.length / 3 > o.t ? S.simplifyWithAttributes(m.i.slice(), m.p, 3, m.n, 3, [0.02, 0.02, 0.02], null, o.t * 3, 1, ['ErrorAbsolute']) : [m.i.slice(), 0]; const err = I[1]; I = I[0];
      const [map, v] = E.reorderMesh(I, true, true), P = new Float32Array(v * 3); for (let i = 0; i < map.length; i++) if (map[i] !== 0xffffffff) P.set(m.p.subarray(i * 3, i * 3 + 3), map[i] * 3);
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < P.length; k++) { lo[k % 3] = Math.min(lo[k % 3], P[k]); hi[k % 3] = Math.max(hi[k % 3], P[k]); } for (let k = 0; k < 3; k++) { lo[k] = +(lo[k] - 1e-4).toFixed(4); hi[k] = +(hi[k] + 1e-4).toFixed(4); }
      const q = new Uint16Array(v * 3); for (let k = 0; k < q.length; k++) q[k] = Math.max(0, Math.min(65535, Math.round((P[k] - lo[k % 3]) / (hi[k % 3] - lo[k % 3]) * 65535)));
      const {t: _, ...rest} = o, meta = {id, n:o.n, c:o.c, v, t:I.length / 3, lo, hi}; if (o.a) meta.a = o.a; if (v > 65535) throw new Error('too many points');
      // behind the last part of the same kind, so that lists by kind stay together
      let k = R.parts.length; for (let j = R.parts.length - 1; j >= 0; j--) if (R.parts[j].m.c === o.c) { k = j + 1; break; }
      R.parts.splice(k, 0, {m:meta, q:Buffer.from(q.buffer), ix:Buffer.from(new Uint16Array(I).buffer), a:Buffer.alloc(v * (o.a || 0))}); n++; w += I.length / 3; if (err > 0.05) console.log('  coarse:', id, o.n, (err * 10).toFixed(2), 'mm');
    }
    for (const p of R.parts) if (X.names && X.names[p.m.id]) p.m.n = X.names[p.m.id];
    console.log(sim, n, 'parts,', w, 'triangles; model', write(sim, X.bin, R), 'bytes');
  }
}
