import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
d=np.load('/tmp/anatomy-inside/pa.npz'); I=d['I'].astype(bool); D=d['D']; lo=d['lo']; h=float(d['h']); idx=-np.ones(I.shape,int); P=np.argwhere(I); idx[tuple(P.T)]=np.arange(len(P)); print(len(P))
r=[];c=[];w=[]
for dx in(-1,0,1):
    for dy in(-1,0,1):
        for dz in(-1,0,1):
            if (dx,dy,dz)<=(0,0,0): continue
            Q=P+[dx,dy,dz]; ok=((Q>=0)&(Q<I.shape)).all(1); q=np.full(len(P),-1); q[ok]=idx[tuple(Q[ok].T)]; k=q>=0; a=np.nonzero(k)[0]; b=q[k]; L=np.sqrt(dx*dx+dy*dy+dz*dz)*h; co=L*(1/(D[tuple(P[a].T)]+.03)**2+1/(D[tuple(P[b].T)]+.03)**2)/2; r+=list(a)+list(b); c+=list(b)+list(a); w+=list(co)*2
G=coo_matrix((w,(r,c)),shape=(len(P),)*2).tocsr(); W=lo+(P+.5)*h; s=int(np.argmin(((W-[2.6,128.6,12.0])**2).sum(1))); dist,pre=dijkstra(G,indices=s,return_predecessors=True); g=np.isfinite(dist)
def path(e):
    o=[]; k=e
    while k!=s and k>=0: o.append(k); k=pre[k]
    return np.array(o[::-1])
# ends: local maxima of distance in thin parts
R=D[tuple(P.T)]; from scipy.ndimage import maximum_filter
F=np.full(I.shape,-1.); F[tuple(P[g].T)]=dist[g]; mx=(maximum_filter(F,9)==F)&(F>0); E=[idx[tuple(e)] for e in np.argwhere(mx)]; print(len(E))
out={}
for e in sorted(E,key=lambda e:-dist[e]):
    p=path(e); x=W[p]; L=np.linalg.norm(np.diff(x,axis=0),axis=1).sum()
    if L<5: continue
    k=np.linspace(0,len(p)-1,9).astype(int); print(np.round(W[e],1),'len',round(L,1),'|',' '.join('%.1f,%.1f,%.1f(%.2f)'%(*W[p[i]],R[p[i]]) for i in k)); out[len(out)]=(x,R[p])
np.save('/tmp/anatomy-inside/pa_paths.npy',out,allow_pickle=True)
