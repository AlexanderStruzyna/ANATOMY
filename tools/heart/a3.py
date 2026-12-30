# the bands become a tree of branches: list of {id, parent, at (index in the parent's points), pts, r}
from load import *
import pickle, sys
from scipy.ndimage import gaussian_filter1d
L=pickle.load(open('lines.pkl','rb')); out={}
import scipy.sparse as sp
from scipy.sparse.csgraph import minimum_spanning_tree, breadth_first_order
def tree(P,R,B,S,E):
    E=np.array(E); w=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1)+1e-6; n=len(P); root=int(np.argmin(B))
    T0=minimum_spanning_tree(sp.coo_matrix((w,(E[:,0],E[:,1])),shape=(n,n)).tocsr()); T0=(T0+T0.T).tocsr(); order,pred=breadth_first_order(T0,root,directed=False)
    kid={int(k):[] for k in order}
    for k in order[1:]: kid[int(pred[k])].append(int(k))
    W=lambda a,b: float(np.linalg.norm(P[a]-P[b]))
    # length of the way below each point, counting the longest
    far={int(k):0. for k in order}
    for n in map(int,order[::-1]):
        for c in kid[n]: far[n]=max(far[n],far[c]+W(n,c))
    br=[]
    def walk(n,par,at):
        path=[n]; me=len(br); br.append(None); kids=[]
        while True:
            cs=list(kid[path[-1]])
            if not cs: break
            # goes on with the child that is widest and longest
            cs.sort(key=lambda c:-(far[c]+W(path[-1],c))*(0.02+np.median([R[k] for k in [c]+kid[c]])))
            for c in cs[1:]:
                if far[c]+W(path[-1],c)>0.35: kids.append((c,len(path)-1))
            path.append(cs[0])
        br[me]=dict(par=par,at=at,n=path)
        for c,a in kids: walk(c,me,a)
    walk(root,-1,0)
    res=[]
    for b in br:
        q=P[b['n']]; r=R[b['n']].copy()
        if b['par']>=0: q=np.vstack([P[br[b['par']]['n'][b['at']]],q]); r=np.r_[r[0],r]
        l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
        res.append(dict(par=b['par'],at=b['at'],p=q,r=r,len=l[-1]))
    return res
for k,l in L.items():
    t=tree(*l); out[k]=t
    print(k,' '.join(f"{i}:{b['len']:.1f}cm r{np.median(b['r'][:6]):.2f}>{np.median(b['r'][-5:]):.2f}{'' if b['par']<0 else ' of '+str(b['par'])}" for i,b in enumerate(t)))
pickle.dump(out,open('tree.pkl','wb'))
