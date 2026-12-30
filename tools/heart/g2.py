# where a clean ring can be cut through the lung arteries and veins: way along the surface from the heart, rings of equal way
from b1 import *
import scipy.sparse as sp; from scipy.sparse.csgraph import dijkstra, connected_components
def tree(A,B):
    a,b=parts[A],parts[B]; v=np.vstack([a['v'],b['v']]); f=np.vstack([a['f'],b['f']+len(a['v'])]); at=np.vstack([a['a'],b['a']]); q=np.round(v/0.004).astype(np.int64); u,ix,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); f=inv[f]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]; return v[ix],f,at[ix]
def field(v,f,src,it=12):
    e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); e=np.unique(np.sort(e,1),axis=0); l=np.linalg.norm(v[e[:,0]]-v[e[:,1]],axis=1); n=len(v); G=sp.coo_matrix((np.r_[l,l],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr()
    d=dijkstra(G,indices=src,min_only=True); A=(G>0).astype(float); g=np.asarray(A.sum(1)).ravel(); d[~np.isfinite(d)]=999
    for _ in range(it): d=0.5*d+0.5*(A@d)/g
    return d,e
def rings(v,f,d,c):
    s=d[f]>c; m=s.any(1)&~s.all(1); T=f[m]; P={}; seg=[]
    for t in T:
        k=[]
        for a,b in ((0,1),(1,2),(2,0)):
            i,j=t[a],t[b]
            if (d[i]>c)!=(d[j]>c): 
                key=(min(i,j),max(i,j)); u=(c-d[key[0]])/(d[key[1]]-d[key[0]]); P[key]=v[key[0]]*(1-u)+v[key[1]]*u; k.append(key)
        seg.append(k)
    ks=list(P); id_={k:i for i,k in enumerate(ks)}; X=np.array([P[k] for k in ks]); S=np.array([[id_[a],id_[b]] for a,b in seg]); nc,lab=connected_components(sp.coo_matrix((np.ones(len(S)),(S[:,0],S[:,1])),shape=(len(X),)*2)); R=[]
    for k in range(nc):
        q=X[lab==k]; L=np.linalg.norm(X[S[lab[S[:,0]]==k][:,0]]-X[S[lab[S[:,0]]==k][:,1]],axis=1).sum(); c0=q.mean(0); _,sv,vt=np.linalg.svd(q-c0); R.append((L/(2*np.pi),c0,np.abs((q-c0)@vt[2]).max()))
    return sorted(R,key=lambda r:-r[0])
if __name__=='__main__':
    v,f,at=tree('Pulmonary trunk and arteries','Pulmonary trunk and arteries (in the lungs)'); PV=parts['Pulmonary valve']['v'].mean(0); src=np.where(np.linalg.norm(v-PV,axis=1)<1.3)[0]; src=src[v[src][:,1]<PV[1]+0.4] if (v[src][:,1]<PV[1]+0.4).any() else src; d,e=field(v,f,src); print('arteries: from',len(src),'points')
    for c in np.arange(3,14,0.5): print(c,[(round(r,2),q.round(1).tolist(),round(z,2)) for r,q,z in rings(v,f,d,c)[:7]])
    np.savez('pa.npz',v=v,f=f,d=d,at=at)
    v,f,at=tree('Pulmonary veins','Pulmonary veins (in the lungs)'); d0,_=TO.query(v); src=np.where(d0<0.12)[0]; d,e=field(v,f,src); print('veins: from',len(src),'points', 'never reached',(d>900).sum())
    for c in np.arange(0.5,5,0.5): print(c,[(round(r,2),q.round(1).tolist(),round(z,2)) for r,q,z in rings(v,f,d,c)[:9]])
    np.savez('pv.npz',v=v,f=f,d=d,at=at)
