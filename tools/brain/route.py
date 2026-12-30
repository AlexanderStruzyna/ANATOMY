# lays a vessel on the outline of the brain from landmark to landmark, along the grooves
import sys,pickle; sys.path.insert(0,'/tmp/q/br')
import numpy as np, scipy.sparse as sp; from scipy.sparse.csgraph import dijkstra; from scipy.spatial import cKDTree
from vox import *; import unroll
class Side:
    def __init__(s,k,o,seed=1):
        s.k=k; s.sg=-1 if k=='R' else 1; s.v,s.n,F=o['v'].astype('f8'),o['n'].astype('f8'),o['F']; s.sol=o['sol']; m=len(s.v)
        e=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0); A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(m,m)); A=(A+A.T).tocsr(); s.A=A
        B=((A@A)+A).tocoo(); k_=B.row<B.col; s.e=np.stack([B.row[k_],B.col[k_]],1); d=sp.diags(1/np.asarray(A.sum(1)).ravel())
        q=np.clip(o['gr0']/0.07,0,1)*.45+np.clip((o['ray0']-0.03)/0.35,0,1)*.55; q=np.maximum(q,(d@A)@q*0.9)      # 0 on a crown, 1 in a groove
        s.q=q; s.t=cKDTree(s.v); r=np.random.default_rng(seed); z=r.normal(size=m)
        for _ in range(60): z=d@(A@z)*.7+z*.3
        s.z=z/z.std(); s.use=np.zeros(m); s.map=unroll.to(s.v*[-s.sg,1,1] if k=='L' else s.v); s.len=np.linalg.norm(s.v[s.e[:,0]]-s.v[s.e[:,1]],axis=1)
        lat=s.n[:,0]*s.sg; s.lat=lat>-0.2; ok=np.nonzero(s.lat&(s.sol>=0))[0]; R_=np.linalg.norm(s.v*[-s.sg if k=='L' else 1,1,1]-unroll.C0,axis=1); tt=cKDTree(s.map[ok]); nb=tt.query(s.map[ok],k=40)[1]; mx=R_[ok][nb].max(1); s.lat[ok[R_[ok]<mx-0.45]]=False
        import scipy.sparse.csgraph as cg; c_=cg.connected_components(A)[1]; big=np.bincount(c_).argmax(); s.lat&=c_==big; s.main=c_==big; s.tm=cKDTree(np.where(s.lat[:,None]&(s.sol>=0)[:,None],s.map,1e4))
    def at(s,w):
        """landmark to the nearest point: (a,b) map degrees; ('m',z,y) inner side; ('u',x,z) lower side; ('p',x,y,z) x counted outward"""
        if w[0]=='m': k=np.nonzero(s.main&(s.n[:,0]*s.sg<-0.05)&(np.abs(s.v[:,0])<1.6))[0]; return k[np.argmin((s.v[k,2]-w[1])**2+(s.v[k,1]-w[2])**2+0.05*np.abs(s.v[k,0]))]
        if w[0]=='u': k=np.nonzero(s.main&(s.n[:,1]<-0.15)&(s.v[:,1]<-1.5))[0]; e=(s.v[k,0]*s.sg-w[1])**2+(s.v[k,2]-w[2])**2; c=k[e<e.min()+0.03]; return c[np.argmin(s.v[c,1])]
        if w[0]=='p': return s.t.query([w[1]*s.sg,w[2],w[3]])[1]
        return s.tm.query(w)[1]
    def snap(s,i,r=0.35):          # into the nearest groove
        k=np.array(s.t.query_ball_point(s.v[i],r)); return k[np.argmax(s.q[k]-0.9*np.linalg.norm(s.v[k]-s.v[i],axis=1)/r)]
    def go(s,W,groove=0.8,wild=0.25,snap=0.3,free=False,avoid=3.0):
        """indices of the course through all landmarks"""
        I=[s.at(w) for w in W]; I=[I[0]]+[s.snap(i,snap) if snap else i for i in I[1:-1]]+[I[-1]]
        c=(1-groove*s.q)*np.exp(wild*s.z)+avoid*s.use
        if not free: c=c+np.where(s.sol<0,4.0,0)
        w=s.len*(c[s.e[:,0]]+c[s.e[:,1]])/2; G=sp.coo_matrix((w,(s.e[:,0],s.e[:,1])),(len(s.v),)*2).tocsr(); out=[I[0]]
        for a,b in zip(I,I[1:]):
            if a==b: continue
            _,p=dijkstra(G,directed=False,indices=a,return_predecessors=True); q=[b]
            while q[-1]!=a and q[-1]>=0: q.append(p[q[-1]])
            out+=q[::-1][1:]
        return out
    def mark(s,P,r,val=1.0):       # keep other vessels at a distance
        d,_=cKDTree(P).query(s.v,distance_upper_bound=r); s.use=np.maximum(s.use,np.where(np.isfinite(d),val*(1-np.minimum(d/r,1)),0))
def even(P,step):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=max(2,int(round(d[-1]/step))+1); t=np.linspace(0,d[-1],n); return np.stack([np.interp(t,d,P[:,k]) for k in range(3)],1)
def smooth(P,n=6,keep=True):
    P=P.copy()
    for _ in range(n): Q=P.copy(); Q[1:-1]=P[1:-1]*.5+(P[:-2]+P[2:])*.25; P=Q
    return P
def lay(S,I,r,f,step=0.1,sink=0.55,n=7,it=3,deep=0.12,gap=None,vary=0.09,seed=3):
    """smooth course that lies in the mouth of the groove or half sunk on the crown. r: radius at start and end; f: distance field of the own tissue; deep: how far below the level of the crowns it may go"""
    P=even(S.v[I],step) if not isinstance(I,np.ndarray) or I.ndim<2 else I; P=smooth(P,n); P=even(P,step); g=np.random.default_rng(seed+len(P)); 
    for k in range(it):
        _,j=S.t.query(P,k=6); N=S.n[j].mean(1); N/=np.linalg.norm(N,axis=1)[:,None]; V=S.v[j].mean(1); m=len(P); R=np.linspace(r[0],r[1],m); P=P-N*((P-V)*N).sum(1)[:,None]
        if k==0: z=g.normal(size=m); z=nd.gaussian_filter1d(z,5); z=(z-z.min())/(np.ptp(z)+1e-9)
        lim=deep+vary*(np.interp(np.linspace(0,1,m),np.linspace(0,1,len(z)),z)-.35)
        s=np.arange(-0.35 if gap is None else -0.7,deep+vary+.001,0.015); D=np.stack([at(f,P-N*x) for x in s],1); hit=D<=((sink*R) if gap is None else np.full(m,gap))[:,None]; i=np.where(hit.any(1),hit.argmax(1),len(s)-1); x=np.minimum(s[i],lim)
        x=np.convolve(np.r_[[x[0]]*3,x,[x[-1]]*3],np.array([1,2,3,4,3,2,1])/16,'valid'); P=P-N*x[:,None]; P=smooth(P,2 if k<it-1 else 1)
    return P,N
