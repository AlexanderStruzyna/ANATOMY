import sys,json; sys.path.insert(0,'/tmp/q/br')
from vox import *
Z=np.load('/tmp/q/br/f.npz'); al=Z['al']; L=json.loads(json.load(open('/tmp/q/br/parts.json')))
rows=[]
for g,n,op,p in L:
    p=np.array(p).reshape(-1,3); d=at(al,p); f=(d>.02).mean(); rows.append((f,g,n,op,round(float(d.max()),2),p.mean(0).round(2).tolist()))
for r in sorted(rows,key=lambda r:-r[0]):
    if r[0]>.01 and not (r[1] in('dura',) ) : print('%.2f'%r[0],r[1],r[2][:60],r[3],'out by',r[4],r[5])
