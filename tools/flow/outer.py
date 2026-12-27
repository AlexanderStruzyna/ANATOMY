# One bit for each point of the heart wall: 1 = on the outside of the heart, 0 = facing blood. The cutaways use it to put fat and
# pericardial fluid on the outside only. A point faces blood when there is blood (the flow grid) just off its surface.
import numpy as np,json
from vox import M
from scipy.spatial import cKDTree
O='/home/user/anatomy/heart/flow/';J=json.load(open(O+'flow.json'));P=[]
for s in 'LR':
    d=J[s];n=d['cells'];a=np.fromfile(O+s+'.bin',np.uint8);P.append((np.array(d['lo'])+(a[:3*n].reshape(3,n).T+.5)*J['h'])[a[3*n:]&64==0])   # not the vessels outside the heart
V,I=[(m[3],m[4]) for m in M if m[1]=='wall'][0]
f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]);N=np.zeros_like(V)
for k in range(3): np.add.at(N,I[:,k],f)
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;T=cKDTree(np.concatenate(P))
a=T.query(V+N*.25)[0];b=T.query(V+N*.5)[0];o=(a>.24)&(b>.3)
# points in one small neighborhood agree with each other
for _ in range(3):
    s=np.zeros(len(V));c=np.zeros(len(V))
    for i,j in((0,1),(1,2),(2,0)):
        for x,y in((i,j),(j,i)): np.add.at(s,I[:,x],o[I[:,y]].astype(float));np.add.at(c,I[:,x],1.)
    o=(o+2*s/np.maximum(c,1))/3>.5
print(len(V),o.mean());np.packbits(o,bitorder='little').tofile(O+'outer.bin')
