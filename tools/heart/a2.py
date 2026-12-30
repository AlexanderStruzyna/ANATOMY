# middle lines of the scanned coronary tubes: bands of equal way over the surface from the root, each band's middle = one point
from load import *
import scipy.sparse as sp, pickle, sys
from scipy.sparse.csgraph import dijkstra, connected_components
def line(m, root, h=0.1):
    vv,ff=trimesh.remesh.subdivide_to_size(m.vertices,m.faces,max_edge=0.035); m=trimesh.Trimesh(vv,ff,process=True); v=np.asarray(m.vertices); e=m.edges_unique; l=np.linalg.norm(v[e[:,0]]-v[e[:,1]],axis=1); n=len(v)
    G=sp.coo_matrix((np.r_[l,l],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr()
    s=np.argsort(np.linalg.norm(v-root,axis=1))[:6]; d=dijkstra(G,indices=s,min_only=True)
    ok=np.isfinite(d); b=np.where(ok,np.floor(d/h),-1).astype(int)
    # neighboring points in one band belong together
    same=b[e[:,0]]==b[e[:,1]]; H=sp.coo_matrix((np.ones(same.sum()),(e[same,0],e[same,1])),shape=(n,n)); nc,c=connected_components(H,directed=False)
    P=[];R=[];B=[];S=[]
    ids=np.unique(c[ok]); re={k:i for i,k in enumerate(ids)}
    for k in ids:
        q=v[c==k]; p=q.mean(0); P.append(p); R.append(np.median(np.linalg.norm(q-p,axis=1))); B.append(b[c==k][0]); S.append(len(q))
    P=np.array(P);R=np.array(R);B=np.array(B);S=np.array(S)
    # which band touches which
    E=set()
    for x,y in e[~same]:
        if ok[x] and ok[y]:
            a,g=re[c[x]],re[c[y]]
            if a!=g: E.add((min(a,g),max(a,g)))
    return P,R,B,S,sorted(E)
if __name__=='__main__':
    lm=mesh(COR['lm']); print('lm',lm.vertices.min(0),lm.vertices.max(0))
    out={}
    roots=dict(lm=None,lad=None,lcx=None,rca=None)
    M={k:mesh(i) for k,i in {**COR,**VEIN}.items()}
    # root of the left main: the end nearest the aortic root
    ao=np.array([-0.78,1.903,-0.026])
    r={'lm':M['lm'].vertices[np.argmin(np.linalg.norm(M['lm'].vertices-ao,axis=1))]}
    e=M['lm'].vertices[np.argmax(np.linalg.norm(M['lm'].vertices-r['lm'],axis=1))]
    r['lad']=e; r['lcx']=e; r['rca']=M['rca'].vertices[np.argmin(np.linalg.norm(M['rca'].vertices-ao,axis=1))]
    print({k:np.round(x,2) for k,x in r.items()})
    from scipy.spatial import cKDTree
    def nearest(a,b):
        d,ix=cKDTree(b.vertices).query(a.vertices); i=d.argmin(); return a.vertices[i],d.min()
    for k,p in dict(am='rca',pda='rca',pl='rca',lsep='lad',rsep='pda',gcv='cs',mcv='cs',pvl='cs',acv='rca').items():
        r[k],d=nearest(M[k],M[p]); print(k,'meets',p,'at',np.round(r[k],2),'gap',round(d,3))
    cs=M['cs'].vertices; r['cs']=cs[np.argmin(np.linalg.norm(cs-np.array([-2.4,-1.9,-1.0]),axis=1))]
    for k,m in M.items():
        for j,q in enumerate(m.split(only_watertight=False)):
            root=r[k]; root=q.vertices[np.argmin(np.linalg.norm(q.vertices-root,axis=1))]
            if len(q.vertices)<30: continue
            L=line(q,root); out[k+str(j)]=L
            P,R,B,S,E=L; deg=np.bincount(np.array(E).ravel(),minlength=len(P)); print(k+str(j),'points',len(P),'ends',int((deg==1).sum()),'forks',int((deg>2).sum()),'r',np.round(np.percentile(R,[5,50,95]),3),'len',round(len(set(B))*0.09,1))
    pickle.dump(out,open('lines.pkl','wb'))
