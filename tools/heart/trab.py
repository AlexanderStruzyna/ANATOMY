# the inside of the ventricles in relief: papillary muscles with several heads and roots, muscle ridges and bridges (trabeculae carneae), comb muscles of the right atrium.
# Strands are laid along the wall, joined and rounded in a fine grid of distances and turned into one skin each. Writes trab.pkl {name: (points, triangles, tip whiteness)}
import sys, time, pickle
from w1 import *
from noise import fbm
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
import fast_simplification as fs
L=json.load(open(REPO+'/heart/lmk.json')); A=lambda k:np.array(L[k],float); un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12); rng=np.random.default_rng(5)
t0=time.time(); P=wallmesh(); wv,wf,wa=P['Heart wall (myocardium)']; wm=trimesh.Trimesh(wv,wf,process=False); wn=np.asarray(wm.vertex_normals); out=np.unpackbits(np.fromfile('outer0.bin',np.uint8),bitorder='little')[:len(wv)].astype(bool)
# which chamber each inner point faces: nearest open cell, cells shared out by way from the middle of each chamber
Z=np.load('cavity.npz'); lo=Z['lo']; H0=0.05
def chambers():
    cav=Z['lab']==Z['ids'][0]; import scipy.ndimage as nd; st=nd.generate_binary_structure(3,1); e=nd.binary_erosion(cav,st,iterations=4); l,k=nd.label(e); s=np.bincount(l.ravel())[1:]; two=np.argsort(s)[::-1][:2]+1; ix=np.stack(np.where(np.isin(l,two)),1); p=lo+(ix+0.5)*H0
    V=json.load(open('valve.json')); r=np.isin(l[tuple(ix.T)],[l[tuple(((A('cRV')-lo)/H0).astype(int))]]); ch=np.zeros(len(p),int); ch[r]=np.where((p[r]-np.array(V['tricuspid']['c']))@np.array(V['tricuspid']['n'])>0.1,1,0); ch[~r]=np.where((p[~r]-np.array(V['mitral']['c']))@np.array(V['mitral']['n'])>0.1,3,2)
    # beside its ring each atrium reaches past the plane: decide by the side of the wall there
    return p,ch
cp,cc=chambers(); T=cKDTree(cp); d,i=T.query(wv+wn*0.22,workers=4); lab=np.where(d<0.6,cc[i],-1); print('inner points by chamber',[int(((lab==k)&~out).sum()) for k in range(4)],round(time.time()-t0,1),'s')
def relax(x,it,m):
    e=np.vstack([wf[:,[0,1]],wf[:,[1,2]],wf[:,[2,0]]]); import scipy.sparse as sp; G=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(wv),)*2).tocsr(); G.data[:]=1; g=np.asarray(G.sum(1))+1e-9
    for _ in range(it): x=0.5*x+0.5*(G@x)/g
    return x
sn=un(relax(wn,8,None))       # smooth directions of the wall; they point out of the muscle, into the chamber
class Room:
    def __init__(s,k): m=(lab==k)&~out; s.v=wv[m]; s.n=sn[m]; s.T=cKDTree(s.v); s.k=k
    def on(s,p):
        d,i=s.T.query(p,k=5); w=1/(d+1e-3)**2; w/=w.sum(-1,keepdims=True); q=(s.v[i]*w[...,None]).sum(-2); n=un((s.n[i]*w[...,None]).sum(-2)); return q,n,d[...,0]
R=[Room(k) for k in range(4)]
def trace(room,p,di,steps,ds,turn,seed):
    """a course along the wall: di(p,n) gives the direction, bent by a slow noise"""
    Q=[];N=[]; q,n,_=room.on(p); h=None
    for k in range(steps):
        t=di(q,n); t=un(t-n*(t@n)); b=np.cross(n,t); a=turn*2*(fbm((q*0.8+seed)[None],2)[0]-0.5); t=t*np.cos(a)+b*np.sin(a)
        if h is not None: t=un(0.55*h+0.45*t)
        Q.append(q);N.append(n); q2,n2,d=room.on(q+t*ds)
        if d>0.35 or np.linalg.norm(q2-q)<0.25*ds: break
        h=un(q2-q); q,n=q2,n2
    return np.array(Q),np.array(N)
def net(room,ok,di,space,length,rad,lift,turn,seed,join=0.32,n=1500,flat=1.45):
    """strands over the part of the wall where ok(p) > random; they end on their neighbors"""
    rng=np.random.default_rng(seed); S=[]; o=rng.permutation(len(room.v)); taken=np.zeros((0,3)); w=ok(room.v,room.n)
    for i in o:
        if len(S)>=n: break
        if rng.random()>w[i]: continue
        p=room.v[i]
        if len(taken) and np.linalg.norm(taken-p,axis=1).min()<space: continue
        l=length*(0.5+rng.random()); a,na=trace(room,p,di,int(l/2/0.1),0.1,turn,seed+len(S)*0.37); b,nb=trace(room,p,lambda q,n:-di(q,n),int(l/2/0.1),0.1,turn,seed+len(S)*0.37)
        q=np.vstack([b[::-1],a[1:]]); nq=np.vstack([nb[::-1],na[1:]])
        if len(q)<5: continue
        if len(taken):      # near another strand the course ends on it
            d=np.linalg.norm(q[:,None]-taken[None],axis=2).min(1); m=len(b)-1; j=m
            while j<len(q)-1 and d[j]>join*0.45: j+=1
            k=m
            while k>0 and d[k]>join*0.45: k-=1
            q=q[k:j+1]; nq=nq[k:j+1]
        if len(q)<5: continue
        r=rad[0]+(rad[1]-rad[0])*rng.random()**1.6; u=np.linspace(0,1,len(q)); free=rng.random()<lift[0]; up=(-0.25+(1.25+lift[1]*rng.random() if free else 0.55+0.35*rng.random())*np.sin(np.pi*u)**0.7)*r; rr=r*(1.25-0.42*np.sin(np.pi*u)*(1 if free else 0.5))*(0.9+0.25*fbm(q*2.3+seed,2))
        S.append((q+nq*up[:,None],rr,nq,1.0 if free else flat)); taken=np.vstack([taken,q[::2]])
    return S
def field(S,room,box,Hh,k=24.,sink=0.03):
    """one skin around the strands S, running out into the wall"""
    a,b=box; n=np.ceil((b-a)/Hh).astype(int); E=np.zeros(n,np.float32)
    for s_ in S:
        q,r=s_[:2]; nq=s_[2] if len(s_)>2 else None; fl=s_[3] if len(s_)>3 else 1.
        for i in range(len(q)-1):
            p0,p1,r0,r1=q[i],q[i+1],r[i],r[i+1]; m=max(r0,r1)*(fl if fl>1 else 1)+0.22; i0=np.maximum(((np.minimum(p0,p1)-m-a)/Hh).astype(int),0); i1=np.minimum(((np.maximum(p0,p1)+m-a)/Hh).astype(int)+1,n)
            if (i1<=i0).any(): continue
            g=[a[c]+(np.arange(i0[c],i1[c])+0.5)*Hh for c in range(3)]; X=np.stack(np.meshgrid(*g,indexing='ij'),-1)-p0; ax=p1-p0; t=np.clip((X@ax)/(ax@ax+1e-12),0,1); Y=X-t[...,None]*ax; d2=(Y**2).sum(-1); up_=(Y@nq[i])**2 if nq is not None and fl!=1 else 0; d=np.sqrt(np.maximum(d2-up_,0)/fl**2+up_*(1.18 if fl!=1 else 0))*(1.12 if fl!=1 else 1)-(r0+(r1-r0)*t); sl=tuple(slice(x,y) for x,y in zip(i0,i1)); np.maximum(E[sl],np.exp(-k*np.maximum(d,-0.25)),out=E[sl]) if False else E.__setitem__(sl,E[sl]+np.exp(-k*np.clip(d,-0.25,0.4))*0.5)
    D=-np.log(np.maximum(E,1e-6))/k; near=np.stack(np.where(D<0.26),1); X=a+(near+0.5)*Hh; return D,near,X,a,n
_q,_ti=trimesh.sample.sample_surface(wm,900000,seed=3); _T=cKDTree(_q)
def signed(X):
    """way to the inner skin of the wall: positive in the open chamber; and the nearest place of the wall"""
    fn=np.asarray(wm.face_normals)[_ti]; d,i=_T.query(X,workers=4); return d*np.sign(np.einsum('ij,ij->i',X-_q[i],fn[i])+1e-9),i
from scipy.ndimage import distance_transform_edt as _edt
_Z=np.load('cavity.npz'); _gd=(_edt(~_Z['G'])*0.05).astype(np.float32)       # way to the great vessels
def beyond(X,room,dw,i):
    """above 0 where a strand would come out on the far side of a thin wall or in a great vessel"""
    fl=wf[_ti]; own=((lab[fl]==room.k)&~out[fl]).any(1); r=np.full(len(X),-1.); k=np.where(~own[i]|(dw<0))[0]; d1=cKDTree(_q[own]).query(X[k],workers=4,distance_upper_bound=0.6)[0]; d2=cKDTree(_q[~own]).query(X[k],workers=4,distance_upper_bound=0.5)[0]
    r[k]=np.where(np.isfinite(d2),(np.minimum(d1,0.6)-0.62*np.minimum(d2,1))*0.8,-1.); c=np.clip(((X-_Z['lo'])/0.05).astype(int),0,np.array(_gd.shape)-1); return np.maximum(r,(0.09-_gd[tuple(c.T)])*0.8)
def skin(S,room,Hh,tris,k=24.,name=''):
    al=np.vstack([s_[0] for s_ in S]); D,near,X,a,n=field(S,room,(al.min(0)-0.5,al.max(0)+0.5),Hh,k); dw,_i=signed(X); ds=D[tuple(near.T)]; we=dw+0.02+np.maximum(0,ds-0.10); kk=28.; m=-np.log(np.exp(-kk*np.clip(ds,-0.5,1))+np.exp(-kk*np.clip(we,-0.5,1)))/kk; m=np.maximum(m,-(dw+0.09)); m=np.maximum(m,beyond(X,room,dw,_i)); F=np.full(n,0.2,np.float32); F[tuple(near.T)]=m; F=gaussian_filter(F,0.55)
    v,f,_,_=marching_cubes(np.pad(F,1,constant_values=0.2),0.0); v=a+(v-0.5)*Hh; mm=trimesh.Trimesh(v,f,process=False); f=f if mm.volume>0 else f[:,::-1]; cc=trimesh.graph.connected_components(trimesh.Trimesh(v,f,process=False).face_adjacency,nodes=np.arange(len(f))); f=f[np.concatenate([c for c in cc if len(c)>200])]
    v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=max(0,1-tris/len(f))); m2=trimesh.Trimesh(v2,f2,process=False); print(name,'strands',len(S),'cells',n.tolist(),'triangles',len(f),'to',len(f2),'closed',m2.is_watertight,round(time.time()-t0,1),'s'); return v2.astype(float),f2.astype(np.int64)
