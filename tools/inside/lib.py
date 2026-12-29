# distances to the skin and to bones and muscles of BodyParts3D, in the simulators' space (cm)
import numpy as np, json, os, trimesh
from scipy.spatial import cKDTree
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; REPO=os.path.abspath(HERE+'../..')+'/'; STL=os.environ.get('BODYPARTS3D','').rstrip('/')+'/'      # folder with the original shapes (stl)
OLD='ad3c8106a335063e7991707647a139bd1e84a11d'      # the last version with the paths drawn by hand: everything is measured from there
os.makedirs('/tmp/anatomy-inside',exist_ok=True)
def stl(f):
    b=np.fromfile(STL+f+'.stl',np.uint8); n=int(b[80:84].view('<u4')[0]); t=b[84:84+n*50].reshape(n,50)[:,12:48].copy().view('<f4').reshape(-1,3,3).astype(float)
    return np.stack([t[...,0],t[...,2],-t[...,1]],-1)*0.1
def samples(t,dens,seed=0):
    # points spread over triangles t (n,3,3), dens per cm2, with their normals
    n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); a=np.linalg.norm(n,axis=1); ok=a>1e-12; t,n,a=t[ok],n[ok],a[ok]; n=n/a[:,None]; a=a/2
    N=int(a.sum()*dens)+50; g=np.random.default_rng(seed); k=g.choice(len(a),N,p=a/a.sum()); u=g.random((N,2)); f=u.sum(1)>1; u[f]=1-u[f]
    return t[k,0]+(t[k,1]-t[k,0])*u[:,:1]+(t[k,2]-t[k,0])*u[:,1:], n[k]
class Skin:
    """The outer skin of the original scan (as fine/skin01 shows it)."""
    def __init__(s,dens=60):
        f='/tmp/anatomy-inside/skin_samples.npz'
        if not os.path.exists(f):
            t=stl('FMA7163'); t=t[np.fromfile('/tmp/anatomy-fine/outer.bin',np.uint8)>0]; v,k=np.unique(np.round(t.reshape(-1,3),5),axis=0,return_inverse=True)
            import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
            F=k.reshape(-1,3); e=np.concatenate([F[:,[0,1]],F[:,[1,2]]]); _,l=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),)*2),directed=False); q=np.bincount(l).argmax(); t=t[l[F[:,0]]==q]
            c,n=samples(t,dens); j=c[:,1].argmax(); n=n*(1 if n[j,1]>0 else -1); np.savez(f,c=c.astype('f4'),n=n.astype('f4'),dens=dens)
        z=np.load(f); s.c=z['c'].astype(float); s.n=z['n'].astype(float); s.dens=float(z['dens']); s.T=cKDTree(s.c); g=np.random.default_rng(3).choice(len(s.c),90000,replace=False); s.far=[(s.c[h].astype('f4'),(s.n[h]*(len(s.c)/s.dens/len(h))/(4*np.pi)).astype('f4')) for h in (g[:9000],g)]
    def inside(s,p,d):       # for points far from the skin (d > 0.36): a grid of 0.4 cm that is filled from outside once
        f='/tmp/anatomy-inside/skin_grid.npz'
        if not hasattr(s,'g'):
            if not os.path.exists(f):
                from scipy import ndimage as nd
                lo=s.c.min(0)-1.2; n=np.ceil((s.c.max(0)+1.2-lo)/0.4).astype(int)+1; ax=[lo[k]+0.4*np.arange(n[k]) for k in range(3)]; far=np.zeros(n,bool)
                dd=np.zeros(n,'f4'); yz=np.stack(np.meshgrid(ax[1],ax[2],indexing='ij'),-1).reshape(-1,2)
                for i,x in enumerate(ax[0]): q=np.c_[np.full(len(yz),x),yz]; dd[i]=np.minimum(s.T.query(q,distance_upper_bound=1.2,workers=4)[0],1.2).reshape(n[1],n[2])
                l,m=nd.label(dd>0.85); g=np.where(l==0,0,np.where(l==l[0,0,0],-1,1)).astype('i1')      # openings of the skin are narrower than 1.7 cm
                for _ in range(12):   # then outward to the cells near the skin, never across it
                    for ax_ in range(3):
                        for sh in (1,-1):
                            q=np.roll(g,sh,ax_); e=np.roll(dd,sh,ax_); t=(g==0)&(q!=0)&(np.maximum(dd,e)>0.41)&(dd>0.3); g[t]=q[t]
                np.savez_compressed(f,lo=lo,g=g)
            z=np.load(f); s.lo,s.g=z['lo'],z['g']
        b=np.round((p-s.lo)/0.4).astype(int); out=np.zeros(len(p),int); best=np.asarray(d,float).copy()
        for o in np.stack(np.meshgrid(*[[0,-1,1]]*3,indexing='ij'),-1).reshape(-1,3):
            j=b+o; ok=((j>=0)&(j<np.array(s.g.shape))).all(1); j=np.where(ok[:,None],j,0); v=np.where(ok,s.g[j[:,0],j[:,1],j[:,2]],0); r=np.linalg.norm(s.lo+j*0.4-p,axis=1); m=(v!=0)&(r<best); out[m]=v[m]; best[m]=r[m]
        far=~((p>s.lo).all(1)&(p<s.lo+0.4*(np.array(s.g.shape)-1)).all(1)); out[far]=-1; return out
    def wind(s,p,fine):
        c,n=s.far[1 if fine else 0]; o=np.zeros(len(p)); p=p.astype('f4'); cn=(c*n).sum(1); cc=(c*c).sum(1)
        for a in range(0,len(p),256):
            q=p[a:a+256]; o[a:a+256]=((cn[None]-q@n.T)/np.maximum(cc[None]-2*q@c.T+(q*q).sum(1)[:,None],1e-3)**1.5).sum(1)
        return o
    def depth(s,p):   # >0 inside, with the direction outward at the nearest skin
        d,i=s.T.query(p,k=8,workers=4); w=p[:,None]-s.c[i]; side=np.einsum('ijk,ijk->ij',w,s.n[i])<=0; v=side.sum(1); sg=np.where(v>=4,1,-1)
        for m,fine in ((d[:,0]>1.5,False),((d[:,0]>0.45)&(d[:,0]<=1.5)&(v>0)&(v<8),True)):
            h=np.flatnonzero(m)
            if len(h): q=s.inside(p[h],d[h,0]); sg[h]=np.where(q!=0,q,sg[h]); h=h[q==0]
            if len(h): sg[h]=np.where(s.wind(p[h],fine)>0.5,1,-1)
        u=p-s.c[i[:,0]]; l=np.linalg.norm(u,axis=1)[:,None]; out=np.where(d[:,:1]>0.05,-sg[:,None]*u/np.maximum(l,1e-9),s.n[i[:,0]])   # away from the inside
        return sg*d[:,0], out
class Solid:                     # many closed parts together
    def __init__(s,parts,dens=60):   # parts: list of (name, triangles)
        C,N,W=[],[],[]; s.names=[]
        for j,(nm,t) in enumerate(parts):
            c,n=samples(t,dens); v=t.reshape(-1,3); k=c[:,1].argmax()
            # which way do the normals point: volume sign
            vol=np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2])).sum()/6; n=n if vol>0 else -n; C.append(c); N.append(n); W.append(np.full(len(c),j)); s.names.append(nm)
        s.c=np.concatenate(C); s.n=np.concatenate(N); s.w=np.concatenate(W); s.T=cKDTree(s.c)
    def dist(s,p,far=6):         # >0 outside; the direction away from the part; which part
        d,i=s.T.query(p,k=24,workers=4); w=p[:,None]-s.c[i]; out=np.full(len(p),9.0); dr=np.zeros((len(p),3)); wh=np.full(len(p),-1)
        side=(w*s.n[i]).sum(2)>0
        for a in range(len(p)):
            seen={}
            for b in range(24):
                q=s.w[i[a,b]]
                if q in seen: continue
                seen[q]=1; v=d[a,b] if side[a,b] else -d[a,b]
                if v<out[a]: out[a]=v; dr[a]=s.n[i[a,b]]; wh[a]=q
        return out,dr,wh
def catmull(pts,step=0.25):
    # three.js CatmullRomCurve3 'centripetal', sampled about every step cm
    P=np.array(pts,float)
    if len(P)==2: n=max(2,int(np.ceil(np.linalg.norm(P[1]-P[0])/step))+1); u=np.linspace(0,1,n)[:,None]; return P[0]+(P[1]-P[0])*u, np.linspace(0,1,n)
    out=[]; own=[]; L=len(P)
    for i in range(L-1):
        p1,p2=P[i],P[i+1]; p0=P[i-1] if i>0 else 2*P[0]-P[1]; p3=P[i+2] if i+2<L else 2*P[-1]-P[-2]
        d0=max(((p1-p0)**2).sum()**0.25,0); d1=((p2-p1)**2).sum()**0.25; d2=((p3-p2)**2).sum()**0.25
        if d1<1e-4: d1=1.0
        if d0<1e-4: d0=d1
        if d2<1e-4: d2=d1
        t1=(p1-p0)/d0-(p2-p0)/(d0+d1)+(p2-p1)/d1; t2=(p2-p1)/d1-(p3-p1)/(d1+d2)+(p3-p2)/d2; t1=t1*d1; t2=t2*d1
        n=max(1,int(np.ceil(np.linalg.norm(p2-p1)/step))); t=np.arange(n)/n; c0=p1; c1=t1; c2=-3*p1+3*p2-2*t1-t2; c3=2*p1-2*p2+t1+t2
        out.append(c0+c1*t[:,None]+c2*t[:,None]**2+c3*t[:,None]**3); own.append((i+t)/(L-1))
    out.append(P[-1:]); own.append([1.0]); return np.concatenate(out),np.concatenate(own)
def meta(sim='musculoskeletal'): return json.load(open(REPO+sim+'/meta.json'))
