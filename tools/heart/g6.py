# every great vessel as a real tube: outer wall, inner lining and the straight cut edge between them, open into its chamber. Writes shell_<g>.pkl: points, triangles, flag (0 outside, 1 cut edge, 2 lining), for the rest of the lung vessels points, triangles
import sys
from g4 import *
import g3
from g3 import coverage, MEM
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter, binary_dilation, binary_erosion, label
import fast_simplification as fs
H=0.05
WALLT=dict(asc=0.19,arch=0.18,desc=0.16,bca=0.12,rcca=0.09,rsca=0.09,lcca=0.09,lsca=0.10,svc=0.065,rbcv=0.055,lbcv=0.055,rscv=0.05,lscv=0.05,rijv=0.05,lijv=0.05,ivc=0.08,pa=0.12,pv=0.075)
import json
LM=json.load(open(REPO+'/heart/lmk.json')); ROOT=(np.array(LM['root']['c']),np.array(LM['AVn'])/np.linalg.norm(LM['AVn']))
def inner(v,f,parts,lo,hi,tgt):
    """the lining: the surface that lies one wall thickness under the outside"""
    m=trimesh.Trimesh(v,f,process=False); n=np.ceil((hi-lo)/H).astype(int); g3.H=H; C=sum(coverage([m],lo,n,ax) for ax in range(3))/3; ix=np.stack(np.where(C>0.5),1); P=lo+(ix+0.5)*H; q=trimesh.sample.sample_surface(m,int(m.area/0.03**2),seed=1)[0]; d=cKDTree(q).query(P,workers=4)[0]
    if len(parts)>1: D=np.stack([cKDTree(samp(mesh(G[k]),0.05)).query(P,workers=4)[0] for k in parts],1); w=np.exp(-(D-D.min(1,keepdims=True))/0.25); t=(w*np.array([WALLT[k] for k in parts])).sum(1)/w.sum(1)
    else: t=np.full(len(P),WALLT[parts[0]])
    if 'asc' in parts:       # the root itself belongs to the heart wall: there the aorta begins with a thin edge inside it
        h=(P-ROOT[0])@ROOT[1]; r=np.linalg.norm(P-ROOT[0]-h[:,None]*ROOT[1],axis=1); u=np.clip((h-1.25)/0.95,0,1); t=np.where((r<2.3)&(h<2.3),0.03+(t-0.03)*u*u*(3-2*u),t)
    L=np.full(n,-0.04,np.float32); L[tuple(ix.T)]=d-t; L=gaussian_filter(L,0.7); a,b,_,_=marching_cubes(np.pad(L,1,constant_values=-0.04),0.0); a=lo+(a-0.5)*H; mm=trimesh.Trimesh(a,b,process=False)
    cc=trimesh.graph.connected_components(mm.face_adjacency,nodes=np.arange(len(b))); keep=np.concatenate([c for c in cc if len(c)>300]); b=b[keep]
    if trimesh.Trimesh(a,b,process=False).volume<0: b=b[:,::-1]
    a2,b2=fs.simplify(a.astype(np.float32),b.astype(np.int32),target_reduction=max(0,1-tgt/len(b))); return man(a2,b2)
def cavity(grow=1):
    Z=np.load('cavity.npz'); lo=Z['lo']; c=Z['lab']==Z['ids'][0]; st=np.ones((3,3,3),bool); st6=np.zeros((3,3,3),bool); st6[1,1]=st6[1,:,1]=st6[:,1,1]=True
    e=binary_erosion(c,st6,iterations=4); l,k=label(e); s=np.bincount(l.ravel())[1:]; two=np.argsort(s)[::-1][:2]+1; print('right and left heart',(s[two-1]*H**3).round(1).tolist()); e=np.isin(l,two); e=binary_dilation(e,st6,iterations=5+grow); W=np.load('wallfill.npz')['C']>127; e&=c|(binary_dilation(c&binary_dilation(e,st),st6,iterations=grow)); x=gaussian_filter(np.pad(e,1).astype(np.float32),0.9); a,b,_,_=marching_cubes(x,0.5); a=lo+(a-0.5)*H
    if trimesh.Trimesh(a,b,process=False).volume<0: b=b[:,::-1]
    a2,b2=fs.simplify(a.astype(np.float32),b.astype(np.int32),target_reduction=max(0,1-60000/len(b))); return man(a2,b2)
def shell(S,I,ends,Cav,name):
    """ends: middle, direction, outline, wall thickness, depth"""
    I=I.as_original(); TOOL.append((I.original_id(),2)); T=[]
    for c,n,p,t in ends:
        n=n/np.linalg.norm(n); m=p.mean(0); R=frame(n); c2=c+R[:,:2]@m; inn=M3.CrossSection([p-m]).offset(-t,M3.JoinType.Round,2.0,24).simplify(0.004); x=M3.Manifold.extrude(inn,0.40,2,0.0,(0.97,0.97)).transform(np.array([[1,0,0,0],[0,1,0,0],[0,0,-1,0.06]],float)).transform(toworld(c2,n)).as_original(); TOOL.append((x.original_id(),2)); T.append(x)
    J=M3.Manifold.batch_boolean([I]+T,M3.OpType.Add); s=S-J; Cv=Cav.as_original(); TOOL.append((Cv.original_id(),3)); s=s-Cv; D=s.decompose(); D=sorted(D,key=lambda x:-x.num_tri()); print(name,'pieces',[(x.num_tri(),round(x.volume(),2)) for x in D[:6]],'status',s.status()); s=M3.Manifold.batch_boolean([x for x in D if x.volume()>0.02],M3.OpType.Add); return finish(s)
if __name__=='__main__':
    t0=time.time(); Cv=cavity(); print('cavity',Cv.status(),Cv.num_tri(),'vol %.1f'%Cv.volume(),round(time.time()-t0,1),'s')
    for g in sys.argv[1:]:
        if g in 'AVI':
            Z=np.load(f'great_{g}.npz'); v,f=Z['v'],Z['f']; S=man(v,f); en=[]
            for k,c,n,r in ends(g):
                S=cutoff(S,c,n,r*1.7+0.1); c0=c-n/np.linalg.norm(n)*0.012; _,p,a=section(S,c0,n); en.append((c,n,p,WALLT[k]))
            if g=='A': S=cutoff(S,ROOT[0]+ROOT[1]*1.3,-ROOT[1],2.4,4.0)
            I=inner(v,f,MEM[g],v.min(0)-0.2,v.max(0)+0.2,dict(A=15000,V=7500,I=2400)[g]); print('lining',I.status(),I.num_tri(),round(time.time()-t0,1),'s')
            v,f,fl=shell(S,I,en,Cv,g); v,f,fl,pl=label_(v,f,fl,g) if False else __import__('g4').label(v,f,fl,g); pickle.dump((v,f,fl,pl,MEM[g]),open(f'shell_{g}.pkl','wb')); print(g,'triangles',len(f),'outside/edge/lining/chamber side',np.bincount(fl,minlength=4).tolist(),{k:int((pl==i).sum()) for i,k in enumerate(MEM[g])},round(time.time()-t0,1),'s')
        else:
            import g5; m0,cups,rest=g5.pieces(g); q=m0.to_mesh(); v=np.asarray(q.vert_properties)[:,:3].astype(float); f=np.asarray(q.tri_verts).astype(np.int64); I=inner(v,f,[g],v.min(0)-0.2,v.max(0)+0.2,6000); print('lining',I.status(),I.num_tri(),round(time.time()-t0,1),'s'); en=[(c-n*0.002,n,p,WALLT[g] if r>0.8 else 0.06) for c,n,r,p,ar in cups]
            v,f,fl=shell(m0,I,en,Cv,g); m2=rest.to_mesh(); pickle.dump((v,f,fl,np.asarray(m2.vert_properties)[:,:3].astype(float),np.asarray(m2.tri_verts).astype(np.int64)),open(f'shell_{g}.pkl','wb')); print(g,'triangles',len(f),'outside/edge/lining/chamber side',np.bincount(fl,minlength=4).tolist(),round(time.time()-t0,1),'s')
