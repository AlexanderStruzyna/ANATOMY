# the fine arteries and veins of the pia: first the named twigs of every branch, then two trees that fill the space between, mostly along the grooves
import sys,pickle,time; sys.path.insert(0,'/tmp/q/br')
from route import *
def field(S,seed,wild):          # slow and fast random change of the cost, so no course is straight
    r=np.random.default_rng(seed); d=sp.diags(1/np.asarray(S.A.sum(1)).ravel()); out=np.zeros(len(S.v))
    for n,a in((3,.75),(10,.9),(45,.7)):
        z=r.normal(size=len(S.v))
        for _ in range(n): z=d@(S.A@z)*.75+z*.25
        out+=a*z/z.std()
    return out*wild
class Net:
    def __init__(s,S,groove,wild,seed,ok):
        s.S=S; s.ok=ok; c=(1-groove*S.q)*np.exp(np.clip(field(S,seed,wild),-2.4,2.0)); c=np.where(ok,c,6.0); s.w=S.len*(c[S.e[:,0]]+c[S.e[:,1]])/2; n=len(S.v); s.D=np.full(n,np.inf); s.own=np.full(n,-1); s.pr=np.full(n,-1); s.rng=np.random.default_rng(seed); s.root=None; s.lev=np.zeros(n,int); s.tips=[]
    def add(s,k,P,base=0.0):      # a big vessel: its points and the way from its root
        L=base+np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; d,i=s.S.t.query(P); m=d<.3
        for j,x in zip(i[m],L[m]):
            if x<s.D[j]: s.D[j]=x; s.own[j]=k
    def way(s,src,cost):
        n=len(s.S.v); e=s.S.e; m=len(src); G=sp.coo_matrix((np.r_[s.w,s.w,cost+1e-3],(np.r_[e[:,0],e[:,1],np.full(m,n)],np.r_[e[:,1],e[:,0],src])),shape=(n+1,n+1)).tocsr(); d,p=dijkstra(G,indices=n,return_predecessors=True); return d[:n],p[:n]
    def join(s,t,p,lev):
        n=len(s.S.v); q=t; W=[]
        while not s.tree[q] and 0<=p[q]<n: W.append(q); s.pr[q]=p[q]; q=p[q]
        if not s.tree[q]: return None
        for z in W[::-1]: a=s.pr[z]; s.D[z]=s.D[a]+np.linalg.norm(s.S.v[z]-s.S.v[a]); s.own[z]=s.own[a]; s.tree[z]=True; s.lev[z]=lev
        s.tips.append(t); return W[::-1]
    def start(s): s.tree=np.isfinite(s.D); s.root=s.tree.copy()
    def twigs(s,B,far):           # three named twigs per branch: into the emptiest place beside it, left and right in turn
        out=[]; v=s.S.v
        for k,P in B:
            L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
            for j,t in enumerate((.35,.6,.85)):
                a=np.array([np.interp(t*L[-1],L,P[:,c]) for c in range(3)]); b=np.array([np.interp(min(1,t+.05)*L[-1],L,P[:,c]) for c in range(3)]); i=s.S.t.query(a)[1]; near=np.array(s.S.t.query_ball_point(v[i],far*1.05)); n=s.S.n[i]; side=np.cross(b-a,n); side/=np.linalg.norm(side)+1e-9
                T=cKDTree(v[s.tree]); q=v[near]-v[i]; dl=np.linalg.norm(q,axis=1); em=T.query(v[near])[0]; sc=np.minimum(em,.9)+.25*s.S.q[near]+.22*(q@side)/far*(1 if j%2 else -1)-.35*np.abs(dl-far*.8)/far; sc[(dl<far*.45)|(~s.ok[near])|(s.S.n[near]@n<.1)]=-9
                src=np.where(s.own==k)[0]; src=src[np.linalg.norm(v[src]-a,axis=1)<.45]; src=src if len(src) else np.array([i]); e=s.way(src,np.linalg.norm(v[src]-a,axis=1)*1.5); t_=near[sc.argmax()]; old=s.tree.copy(); W=s.join(t_,e[1],1); out.append((k,t,None if not W else [int(s.pr[W[0]])]+W))
        return out
    def fill(s,levels,lam,first=2):
        v=s.S.v
        for li,space in enumerate(levels):
            src=np.where(s.tree)[0]; d,p=s.way(src,lam*np.minimum(s.D[src],60)); dd=cKDTree(v[src]).query(v)[0]; c=s.rng.permutation(np.where(s.ok&(dd>space*.6)&np.isfinite(d))[0]); T=cKDTree(v[c]); dead=np.zeros(len(c),bool); near=T.query_ball_point(v[c],space); n=0
            for a in range(len(c)):
                if not dead[a]: dead[near[a]]=True; n+=s.join(c[a],p,first+li) is not None
            print('  spacing',space,'new',n)
    def chains(s,r0,power,rmax):
        n=len(s.S.v); cnt=np.zeros(n)
        for t in s.tips:
            q=t
            while s.pr[q]>=0: cnt[q]+=1; q=s.pr[q]
        node=np.where(cnt>0)[0]; r=np.minimum(r0*np.maximum(cnt,1)**power,rmax); kids={}
        for i in node: kids.setdefault(int(s.pr[i]),[]).append(int(i))
        out=[]
        for i in list(kids):
            if len(kids[i])==1 and s.pr[i]>=0 and not s.root[i]: continue
            for k in kids[i]:
                q=[i,k]
                while k in kids and len(kids[k])==1 and not s.root[k]: k=kids[k][0]; q.append(k)
                R=r[q].copy(); R[0]=R[1]*1.12 if s.root[i] else min(R[0],R[1]*1.2); R[-1]*=.4 if k not in kids else 1; out.append((np.array(q),R,int(s.own[q[1]]),int(s.lev[q[1]]),bool(s.root[i])))
        return out
