import sys; from lib import *
class Field:
    """many closed parts: how far outside (>0) or inside the nearest one, the way out, which one"""
    def __init__(s,f,names=None):
        z=np.load(f); s.names=[str(x) for x in z['names']]; w=z['w']; ok=slice(None)
        if names is not None: ok=np.isin(w,[i for i,n in enumerate(s.names) if names(n)])
        s.c=z['c'][ok].astype(float); s.n=z['n'][ok].astype(float); s.w=w[ok]; s.T=cKDTree(s.c)
    def dist(s,p,k=12):
        d,i=s.T.query(p,k=k,workers=4); q=p[:,None]-s.c[i]; side=np.einsum('ijk,ijk->ij',q,s.n[i]); w=s.w[i]; same=w==w[:,:1]
        # vote among the samples of the nearest part
        v=np.where(same,np.sign(side)*(1/(d+0.02)),0).sum(1); sg=np.where(v>=0,1,-1); out=sg*d[:,0]; u=q[:,0]; l=np.linalg.norm(u,axis=1)[:,None]; dr=np.where(d[:,:1]>0.04,sg[:,None]*u/np.maximum(l,1e-9),s.n[i[:,0]])
        # inside another part that is not the nearest: its samples among the k say so
        for j in range(1,k):
            o=(~same[:,j])&(side[:,j]<0)&(out>0)&(d[:,j]<0.35)
            # only when all its samples in reach say inside
            if o.any():
                for a in np.flatnonzero(o):
                    m=w[a]==w[a,j]
                    if (side[a,m]<0).all() and m.sum()>=2: out[a]=-d[a,j]; dr[a]=s.n[i[a,j]]
        return out,dr,w[:,0]
