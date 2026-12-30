# writes brain-sim/brainbase.js with the table of nerves.py
from load import REPO,WORK
import json
T=json.load(open(WORK+'nerves.json'))
# numbers in 1/1000 cm, [r0, r1, x,y,z, x,y,z ...]
def pack(L): return [[round(a*1000),round(b*1000)]+[round(v*1000) for p in P for v in p] for a,b,P in L]
tab=json.dumps({k:{n:pack(v) for n,v in d.items()} for k,d in T.items()},separators=(',',':'))
js=open(REPO+'tools/brain/brainbase.src.js').read().replace('/*TABLE*/null',tab)
open(REPO+'brain-sim/brainbase.js','w').write(js); print(len(js))
