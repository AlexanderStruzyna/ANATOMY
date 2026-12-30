# the small vessels under the epicardium: two trees (arteries, veins) grown over the outside from the big branches, thicker where many twigs come together
from b1 import *
from noise import *
import scipy.sparse as sp, time
from scipy.sparse.csgraph import dijkstra
Z=np.load('wall.npz'); NP=Z['V']; ch=Z['ch']; F=Z['F']; fat=Z['fat']; J=json.load(open('ves.json')); o=np.where(out)[0]; n=len(NP)
lm=json.load(open(REPO+'/heart/lmk.json')); apex=np.array(lm['apex']); avc=np.array(lm['avc']); ax=(avc-apex)/np.linalg.norm(avc-apex)
E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.unique(np.sort(E,1),axis=0); E=E[out[E].all(1)]
# second neighbors too: the ways get more directions to go
A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); A2=sp.triu(A@A,1).tocoo(); E2=np.column_stack([A2.row,A2.col]); E=np.unique(np.vstack([E,E2]),axis=0); print('ways',len(E))
P0=NP[E[:,0]]; P1=NP[E[:,1]]; e=P1-P0; l=np.linalg.norm(e,axis=1)+1e-9; mid=(P0+P1)/2; wm=trimesh.Trimesh(NP,F,process=False); WN=np.asarray(wm.vertex_normals); nn=WN[E[:,0]]+WN[E[:,1]]; nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
def grow(kind,levels,seed,aniso,lam,r0,power):
    """twigs are added in rounds, first a few long ones, then more and shorter ones. Each joins the vessel where the way to the heart's root is short as a whole (lam), so it
    leaves its parent at an acute angle and points away from the root, as real ones do"""
    rng=np.random.default_rng(seed); vent=(ch==1)|(ch==3)
    g=-ax-nn*(nn@-ax)[:,None]; g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9; c=np.einsum('ij,ij->i',e/l[:,None],g)**2; v2=vent[E].all(1)
    w=l*(1+np.where(v2,aniso,0.0)*(1-c))*np.exp(1.9*(vn(mid*2.6+seed)-0.5)+1.2*(vn(mid*6.1+seed*3)-0.5))
    w=np.where((~v2)&(ch[E[:,0]]!=ch[E[:,1]]),w*6,w)
    # the big branches with their way from the root
    LEN={}; S=[];SD=[]
    for v in J:
        p=np.array(v['pts']); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; base=0 if v['p'] is None else LEN[v['p']][0]+LEN[v['p']][1]*v['tp']; LEN[v['k']]=(base,L[-1])
        if v['kind']!=kind or v['part'] in('lsep','rsep','lm'): continue
        s=np.arange(0.1,L[-1]+0.01,0.06); S.append(np.stack([np.interp(s,L,p[:,k]) for k in range(3)],1)); SD.append(base+s)
    S=np.vstack(S); SD=np.concatenate(SD); d,i=TO.query(S); ok=d<0.3; D0=np.full(n,np.inf); np.minimum.at(D0,oi[i[ok]],SD[ok])
    pr=np.full(n,-1); tree=np.isfinite(D0); root=tree.copy(); cnt=np.zeros(n); tips=[]
    fac=np.exp(0.7*(fbm(NP*0.6+seed*5,2)-0.5))*np.where(vent,1,1.5)
    for space in levels:
        src=np.where(tree)[0]; m=len(src); G=sp.coo_matrix((np.r_[w,w,lam*D0[src]+1e-3],(np.r_[E[:,0],E[:,1],np.full(m,n)],np.r_[E[:,1],E[:,0],src])),shape=(n+1,n+1)).tocsr()
        dist,pred=dijkstra(G,indices=n,return_predecessors=True); dist=dist[:n]; pred=pred[:n]
        dd=cKDTree(NP[src]).query(NP[o])[0]; cand=rng.permutation(o[(dd>space*0.62)&np.isfinite(dist[o])]); T=cKDTree(NP[cand]); dead=np.zeros(len(cand),bool); new=[]
        near=T.query_ball_point(NP[cand],space*fac[cand])
        for a in range(len(cand)):
            if not dead[a]: new.append(cand[a]); dead[near[a]]=True
        for t in new:
            q=t; way=[]
            while not tree[q] and pred[q]<n: way.append(q); pr[q]=pred[q]; q=pred[q]
            if not tree[q]: continue
            for z in way[::-1]: D0[z]=D0[pr[z]]+np.linalg.norm(NP[z]-NP[pr[z]]); tree[z]=True
            tips.append(t)
    for t in tips:
        q=t
        while pr[q]>=0: cnt[q]+=1; q=pr[q]
    nodes=np.where((cnt>0))[0]; alln=np.unique(np.r_[nodes,pr[nodes]]); idx=np.full(n,-1); idx[alln]=np.arange(len(alln)); X=NP[alln].copy(); isS=root[alln]; P_=np.where(cnt[alln]>0,idx[np.maximum(pr[alln],0)],-1); c=np.maximum(cnt[alln],1)
    a=np.where(P_>=0)[0]; W=sp.coo_matrix((np.r_[c[a],c[a]],(np.r_[a,P_[a]],np.r_[P_[a],a])),shape=(len(alln),)*2).tocsr(); dg=np.asarray(W.sum(1)).ravel(); tip=np.array(W.getnnz(1)==1)
    # where a twig meets a big branch it starts at the branch's middle line, not at the nearest point of the wall
    dS,iS=cKDTree(S).query(X[isS]); X[isS]=S[iS]
    for _ in range(4):
        m=(W@X)/dg[:,None]; f=np.where(isS|tip,0.0,0.6)[:,None]; X=X*(1-f)+m*f
    X+=((np.stack([vn(X*1.7+11),vn(X*1.7+23),vn(X*1.7+37)],1)-0.5)*0.13+(np.stack([vn(X*3.7+11),vn(X*3.7+23),vn(X*3.7+37)],1)-0.5)*0.10)*(~isS)[:,None]
    r=r0*c**power; kids={}
    for i in a: kids.setdefault(P_[i],[]).append(i)
    ch_=[]
    for i in list(kids):
        if len(kids[i])==1 and P_[i]>=0 and not isS[i]: continue
        for k in kids[i]:
            q=[i,k]
            while k in kids and len(kids[k])==1 and not isS[k]: k=kids[k][0]; q.append(k)
            R=r[q].copy(); R[0]=min(R[0],R[1]*1.15) if not isS[i] else R[1]*1.15; R[-1]*= 0.35 if k not in kids else 1; ch_.append((X[q],R))
    print(kind,'ends',len(tips),'chains',len(ch_),'points',sum(len(q) for q,_ in ch_),'length',round(sum(np.linalg.norm(np.diff(q,axis=0),axis=1).sum() for q,_ in ch_)),'cm, r',np.round(np.percentile(np.concatenate([x for _,x in ch_]),[5,50,95,100]),3))
    return ch_
t=time.time(); vA=grow('a',(1.5,0.85,0.5),5,0.9,0.5,0.0075,0.42); vV=grow('v',(1.4,0.75,0.42),9,0.6,0.42,0.0085,0.42); print(round(time.time()-t,1),'s')
# thin out the points: every 0.13 cm is enough, forks and ends stay
def thin(q,r,h=0.13):
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; m=max(2,int(round(L[-1]/h))+1); s=np.linspace(0,L[-1],m); return np.stack([np.interp(s,L,q[:,k]) for k in range(3)],1),np.interp(s,L,r)
out_=[]; 
for k,C_ in((0,vA),(1,vV)):
    for q,r in C_: out_.append((k,*thin(q,r)))
print('points kept',sum(len(q) for _,q,_ in out_))
pickle.dump(out_,open('net.pkl','wb'))
# file: uint16 number of chains; for each: uint8 points, uint8 kind; then all points as int16 (0.0004 cm steps would need 14 bits: +-8 cm / 32767), then radii in 1/2000 cm
hd=np.array([[len(q),k] for k,q,_ in out_],np.uint8); P_=np.vstack([q for _,q,_ in out_]); R_=np.concatenate([r for *_,r in out_])
qi=np.round(P_/8*32767).astype(np.int16); dl=np.vstack([qi[:1],np.diff(qi,axis=0)]).astype(np.int16)
b=np.array([len(hd),len(P_)],np.uint32).tobytes()+hd.tobytes()+dl.T.astype('<i2').tobytes()+np.clip(np.round(R_*2000),1,255).astype(np.uint8).tobytes(); open(REPO+'/fine/heartnet.bin','wb').write(b)
import gzip; print(len(b),'bytes, packed',len(gzip.compress(b,9)))
