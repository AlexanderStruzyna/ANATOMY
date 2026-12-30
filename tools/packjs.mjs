// The packed model as a JavaScript file, for places that cannot fetch files (a page opened from the disk, a Claude artifact): base64 of the .mpk.
// The simulators read it with unpackMesh(bytes) from meshpack.js.
//   cd tools && node packjs.mjs ../vascular vasc.mpk vascbin.js
import fs from 'fs'; import path from 'path';
const [dir, pack, out] = process.argv.slice(2); if (!out) { console.error('usage: node packjs.mjs <folder> <pack> <file.js>'); process.exit(1); }
fs.writeFileSync(path.join(dir, out), 'export default "' + fs.readFileSync(path.join(dir, pack)).toString('base64') + '";\n'); console.log(path.join(dir, out), fs.statSync(path.join(dir, out)).size);
