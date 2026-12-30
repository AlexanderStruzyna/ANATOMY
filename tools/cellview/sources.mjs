// Reads words/sources.lst: scene -> [[name, link], ...]
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const L = {}, S = {};
for (const l of fs.readFileSync(fileURLToPath(new URL('words/sources.lst', import.meta.url)), 'utf8').split('\n')) {
  let m; if ((m = /^(\w+) \| (.+) \| (PMC|NBK)?(\d+)$/.exec(l))) L[m[1]] = [m[2], m[3] === 'NBK' ? `https://www.ncbi.nlm.nih.gov/books/NBK${m[4]}/` : m[3] ? `https://pmc.ncbi.nlm.nih.gov/articles/PMC${m[4]}/` : `https://pubmed.ncbi.nlm.nih.gov/${m[4]}/`];
  else if ((m = /^(\w+) \| (.+) \| DM([0-9a-f-]{36})$/.exec(l))) L[m[1]] = [m[2], `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${m[3]}`];   // NIH DailyMed drug label
  else if ((m = /^([\w:-]+): (.+)$/.exec(l)) && !/ [|]/.test(l) && /^[a-z0-9 ]+$/i.test(m[2])) S[m[1]] = m[2].trim().split(/ +/);
}
export const sources = k => S[k]?.map(c => { if (!L[c]) throw Error(`${k}: unknown source ${c}`); return L[c]; });
export const known = () => Object.keys(S);
