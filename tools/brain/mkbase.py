# writes brain-sim/brainbase.js with the table of nerves.py
import json
T=json.load(open('/tmp/q/br/nerves.json'))
# numbers in 1/1000 cm, [r0, r1, x,y,z, x,y,z ...]
def pack(L): return [[round(a*1000),round(b*1000)]+[round(v*1000) for p in P for v in p] for a,b,P in L]
tab=json.dumps({k:{n:pack(v) for n,v in d.items()} for k,d in T.items()},separators=(',',':'))
js=open('/tmp/q/br/brainbase.src.js').read().replace('/*TABLE*/null',tab)
open('/home/user/anatomy/brain-sim/brainbase.js','w').write(js); print(len(js))
