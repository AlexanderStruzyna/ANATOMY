// reads {k:[key,p,t,r,[f,...]]} and writes the points of every crown
import fs from 'fs'; import {crown} from '../../nervous-system/twigs.js';
const J = JSON.parse(fs.readFileSync(process.argv[2])); fs.writeFileSync(process.argv[3], JSON.stringify(J.map(([k, p, t, r, F]) => F.map(f => crown(k, p, t, r, f).flatMap(b => b.x).map(v => +v.toFixed(3))))));
