# straight cuts with a visible wall at every open end of the great vessels; lung arteries and veins cut in the hilum; every triangle knows its part. Writes great.pkl
import sys, time, pickle
from load import *
from g3a import solid, G
from g3 import MEM, JO, samp
import manifold3d as M3
from scipy.spatial import cKDTree
import scipy.sparse as sp; from scipy.sparse.csgraph import dijkstra, connected_components
np.set_printoptions(suppress=True)
def man(v,f): return M3.Manifold(M3.Mesh(vert_properties=np.asarray(v,np.float32),tri_verts=np.asarray(f,np.uint32)))
def frame(n):
    n=n/np.linalg.norm(n); a=np.array([1.,0,0]) if abs(n[0])<0.8 else np.array([0,1.,0]); x=np.cross(a,n); x/=np.linalg.norm(x); y=np.cross(n,x); return np.stack([x,y,n],1)       # columns: x y n
def toworld(c,n): R=frame(n); return np.column_stack([R,c])                                          # 3 x 4: local (x, y, along n) to the body
def tolocal(c,n): R=frame(n); return np.column_stack([R.T,-R.T@c])
def section(S,c,n):
    """the outline of the vessel around c in the plane through c"""
    P=S.transform(tolocal(c,n)).slice(0.0).to_polygons(); best=None
    def area(p): x,y=p.T; return 0.5*np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)
    for p in P:
        p=np.asarray(p); 
        if area(p)<=0.01: continue
        x,y=p.T; x2,y2=np.roll(x,-1),np.roll(y,-1); ins=np.sum((y>0)!=(y2>0)&((x2-x)*(0-y)/(y2-y+1e-12)+x>0)) if False else 0
        cr=((y>0)!=(y2>0)); xi=(x2-x)*(0-y)/np.where(y2==y,1e-12,y2-y)+x; inside=(np.sum(cr&(xi>0))%2)==1; d=0 if inside else np.linalg.norm(p,axis=1).min()
        if best is None or d<best[0]: best=(d,p,area(p))
    return best
def sections(S,c,n,P,th=0.22):
    """all outlines in the plane that run along the points P (a ring across a vessel that is just dividing has two)"""
    out_=[]; L=((P-c)@frame(n))[:,:2]; T=cKDTree(L); from scipy.spatial import ConvexHull; h=ConvexHull(L); hc=L[h.vertices].mean(0)
    for p in S.transform(tolocal(c,n)).slice(0.0).to_polygons():
        p=np.asarray(p); x,y=p.T; a=0.5*np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)
        m=p.mean(0); inside=(h.equations[:,:2]@(hc+(m-hc)*0.85)+h.equations[:,2]).max()<0
        if a>0.012 and (inside or np.median(T.query(p)[0])<th): out_.append((p,a))
    return out_
def cup(S,c,n,t,depth,log='',P=None):
    """S ends in the plane through c (n points out): takes the inside out, a wall of thickness t stays"""
    n=n/np.linalg.norm(n); c0=c-n*0.012; bs=[section(S,c0,n)[1:]] if P is None else sections(S,c0,n,P)
    for p,a in bs: S=cup1(S,c,n,t,min(depth,1.5*np.sqrt(a/np.pi)),p,a)
    return S
def cup1(S,c,n,t,depth,p,a):
    # the outline around its own middle, so that the inside narrows toward it
    m=p.mean(0); R=frame(n); c=c+R[:,:2]@m; p=p-m; inn=M3.CrossSection([p]).offset(-t,M3.JoinType.Round,2.0,24)
    if inn.is_empty(): return S
    inn=inn.simplify(0.004); k=max(0.6,1-0.25*depth/np.sqrt(a/np.pi)); T=M3.Manifold.extrude(inn,depth+0.05,3,0.0,(k,k)).transform(np.array([[1,0,0,0],[0,1,0,0],[0,0,-1,0.05]],float))     # goes inward from 0.05 outside
    T=T.transform(toworld(c,n)).as_original(); TOOL.append((T.original_id(),2)); return S-T
TOOL=[]
def cutoff(S,c,n,r,h=1.6):
    """everything beyond the plane through c, within r of c, goes"""
    T=M3.Manifold.cylinder(h,r,r,48).transform(toworld(c,n)).as_original(); TOOL.append((T.original_id(),1)); return S-T
def finish(S):
    """points, triangles, flag (0 wall, 1 cut edge of the wall, 2 inside)"""
    m=S.to_mesh(); v=np.asarray(m.vert_properties)[:,:3].astype(float); f=np.asarray(m.tri_verts).astype(np.int64); fl=np.zeros(len(f),int); ri=np.asarray(m.run_index)//3; ro=np.asarray(m.run_original_id); D=dict(TOOL)
    for a,b,o in zip(ri[:-1],ri[1:],ro): fl[a:b]=D.get(int(o),0)
    return v,f,fl
def ends(g):
    """open ends: middle, direction, radius"""
    E=[]
    for k in MEM[g]:
        jo=[j for j in JO[g] if k in j]; kids=[a for a,b in jo if b==k]; 
        if k in('asc','svc','arch','bca','rbcv','lbcv'): continue
        m=mesh(G[k]); v=m.vertices; s=samp(m,0.04)
        if k=='ivc': root=np.array([-3.5,-3.6,-0.4])
        else:
            par=[b for a,b in jo if a==k][0]; q=samp(mesh(G[par]),0.05); d=cKDTree(q).query(s)[0]; root=s[d<d.min()+0.08].mean(0)
        e=trimesh.graph.vertex_adjacency_graph if False else None
        w=np.linalg.norm(s-root,axis=1); far=s[w.argmax()]; 
        # the last centimeter: middle of thin slices, turned until the axis stands
        ax=far-root; ax/=np.linalg.norm(ax); near=s[np.linalg.norm(s-far,axis=1)<2.2]
        for _ in range(12):
            h=(near-far)@ax; top=h.max(); a=near[(h<top-0.15)&(h>top-0.45)].mean(0); b=near[(h<top-0.75)&(h>top-1.05)].mean(0); ax=a-b; ax/=np.linalg.norm(ax)
        h=(near-far)@ax; top=h.max(); c=near[(h<top-0.12)&(h>top-0.4)].mean(0); c=c+ax*((top-0.16)-(c-far)@ax); r=np.median(np.linalg.norm(np.cross(near[(h<top-0.12)&(h>top-0.4)]-c,ax),axis=1)); E.append((k,c,ax,r)); print(k,'ends at',c.round(1).tolist(),'dir',ax.round(2).tolist(),'r %.2f'%r)
    return E
def label(v,f,fl,g):
    """which part each triangle belongs to; triangles on a border are split where both parts are equally near"""
    ks=MEM[g]
    if len(ks)==1: return v,f,fl,np.zeros(len(f),int)
    T=[cKDTree(samp(mesh(G[k]),0.03)) for k in ks]; D=np.stack([t.query(v,workers=4)[0] for t in T],1)
    # distances are only told apart where one is clearly on a part; a little smoothing keeps the border from fraying
    e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(v),)*2).tocsr(); A.data[:]=1; g_=np.asarray(A.sum(1))
    for _ in range(4): D=0.5*D+0.5*(A@D)/g_
    L=D.argmin(1); V=[*v]; F=[];FL=[];PL=[]; mid={}
    def cut(i,j,a,b):
        k=(min(i,j),max(i,j))
        if k not in mid: s0=D[k[0],a]-D[k[0],b]; s1=D[k[1],a]-D[k[1],b]; u=np.clip(s0/(s0-s1) if s0!=s1 else .5,0.04,0.96); mid[k]=len(V); V.append(v[k[0]]*(1-u)+v[k[1]]*u)
        return mid[k]
    for t,x in zip(f,fl):
        l=L[t]
        if l[0]==l[1]==l[2]: F.append(t);FL.append(x);PL.append(l[0]); continue
        if len(set(l))==3: F.append(t);FL.append(x);PL.append(D[t].mean(0).argmin()); continue
        o=0 if l[1]==l[2] else 1 if l[0]==l[2] else 2; a,b,c=t[o],t[(o+1)%3],t[(o+2)%3]; la,lb=L[a],L[b]; p=cut(a,b,la,lb); q=cut(a,c,la,lb)
        F+=[[a,p,q],[p,b,c],[p,c,q]]; FL+=[x]*3; PL+=[la,lb,lb]
    return np.array(V),np.array(F),np.array(FL),np.array(PL)
def normals(v,f,fl):
    """separate points for wall, cut edge and inside, each with its own direction"""
    key=np.unique(np.column_stack([f.ravel(),np.repeat(fl,3)]),axis=0,return_inverse=True); u=key[0]; g=key[1].reshape(-1,3); V=v[u[:,0]]; n=np.zeros_like(V); c=np.cross(V[g[:,1]]-V[g[:,0]],V[g[:,2]]-V[g[:,0]])
    # weight by the angle at the corner
    for k in range(3):
        a=V[g[:,(k+1)%3]]-V[g[:,k]]; b=V[g[:,(k+2)%3]]-V[g[:,k]]; an=np.arccos(np.clip(np.einsum('ij,ij->i',a,b)/(np.linalg.norm(a,axis=1)*np.linalg.norm(b,axis=1)+1e-12),-1,1)); np.add.at(n,g[:,k],c/(np.linalg.norm(c,axis=1,keepdims=True)+1e-12)*an[:,None])
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; return V,g,n,u[:,1]
if __name__=='__main__':
    OUT={}
    WALLT=dict(rcca=0.085,lcca=0.085,rsca=0.085,lsca=0.085,desc=0.15,rscv=0.05,lscv=0.05,rijv=0.05,lijv=0.05,ivc=0.075)
    for g in 'AVI':
        Z=np.load(f'great_{g}.npz'); S=man(Z['v'],Z['f']); print(g,S.status(),S.num_tri(),'handles',S.genus()); 
        for k,c,n,r in ends(g):
            a=S.num_tri(); S=cutoff(S,c,n,r*1.7+0.1); S=cup(S,c,n,WALLT[k],min(1.15,r*1.5)); 
        v,f,fl=finish(S); print(g,'pieces',len(S.decompose()),'triangles',len(f),'cut edges',(fl==1).sum(),'inside',(fl==2).sum()); v,f,fl,pl=label(v,f,fl,g); OUT[g]=(v,f,fl,pl,MEM[g]); print({k:int((pl==i).sum()) for i,k in enumerate(MEM[g])})
    pickle.dump(OUT,open('great1.pkl','wb'))
