# the great vessels as one smooth surface for each tree (aorta with its branches; the veins into the right atrium), from the original scan: filled into fine cells, the joints
# between the pieces closed and rounded, ends cut straight. Writes great.npz: points, triangles, normals, which part each triangle belongs to
import sys, time
from load import *
from g3a import solid, G
import manifold3d as M3
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import fast_simplification as fs
H=0.05
JO=dict(A=[('asc','arch'),('desc','arch'),('bca','arch'),('lcca','arch'),('lsca','arch'),('rcca','bca'),('rsca','bca')],V=[('rbcv','svc'),('lbcv','svc'),('rscv','rbcv'),('rijv','rbcv'),('lscv','lbcv'),('lijv','lbcv')],I=[])
MEM=dict(A=['asc','arch','desc','bca','rcca','rsca','lcca','lsca'],V=['svc','rbcv','lbcv','rscv','lscv','rijv','lijv'],I=['ivc'])
TGT=dict(A=22000,V=11000,I=3200)
def samp(m,d=0.025):
    n=int(m.area/d**2); return trimesh.sample.sample_surface(m,n,seed=1)[0]
def coverage(ms,lo,n,ax):
    """how much of each cell lies in the solids, measured exactly along the lines of one axis"""
    o=[i for i in range(3) if i!=ax]; a=lo[o[0]]+(np.arange(n[o[0]])+0.5)*H; b=lo[o[1]]+(np.arange(n[o[1]])+0.5)*H; C=np.zeros((n[o[0]]*n[o[1]],n[ax]),np.float32); zc=lo[ax]+np.arange(n[ax])*H
    for m in ms:
        l,h=m.bounds; ia=np.where((a>l[o[0]])&(a<h[o[0]]))[0]; ib=np.where((b>l[o[1]])&(b<h[o[1]]))[0]; A,B=np.meshgrid(ia,ib,indexing='ij'); A=A.ravel();B=B.ravel(); org=np.zeros((len(A),3)); org[:,o[0]]=a[A]+1.3e-5; org[:,o[1]]=b[B]+0.7e-5; org[:,ax]=l[ax]-1; di=np.zeros_like(org); di[:,ax]=1
        p,r,t=m.ray.intersects_location(org,di,multiple_hits=True); z=p[:,ax]; k=np.lexsort((z,r)); r=r[k];z=z[k]; cnt=np.bincount(r,minlength=len(A)); good=cnt%2==0; k=good[r]; r=r[k];z=z[k]; r0=r[::2]; z0=z[::2]; z1=z[1::2]; col=A[r0]*n[o[1]]+B[r0]
        for i in range(0,len(col),60000):
            q0=np.clip((z0[i:i+60000,None]-zc)/H,0,1); q1=np.clip((z1[i:i+60000,None]-zc)/H,0,1); np.add.at(C,col[i:i+60000],(q1-q0).astype(np.float32))
    C=np.minimum(C,1).reshape(n[o[0]],n[o[1]],n[ax]); return np.moveaxis(C,2,ax)
def build(g):
    t0=time.time(); ms={k:mesh(G[k]) for k in MEM[g]}; pts={k:samp(m) for k,m in ms.items()}; tr={k:cKDTree(p) for k,p in pts.items()}; plugs=[]; J=[]
    for a,b in JO[g]:
        th=0.10; 
        while True:
            pa=pts[a][tr[b].query(pts[a])[0]<th]; pb=pts[b][tr[a].query(pts[b])[0]<th]
            if len(pa)>200 and len(pb)>200 or th>0.5: break
            th+=0.05
        q=np.vstack([pa,pb]); c=q.mean(0); _,sv,vt=np.linalg.svd(q-c,full_matrices=False); print(a,b,'touch within %.2f'%th,len(pa),len(pb),c.round(1).tolist(),'size',(sv/np.sqrt(len(q))).round(2).tolist()); J.append((a,b,c,q[::25],float(np.linalg.norm(q-c,axis=1).max())))
        h=trimesh.convex.convex_hull(q); 
        if (sv/np.sqrt(len(q)))[2]<0.16: plugs.append(h)
    al=list(ms.values())+plugs; lo=np.min([m.bounds[0] for m in al],0)-0.3; hi=np.max([m.bounds[1] for m in al],0)+0.3; n=np.ceil((hi-lo)/H).astype(int); print(g,'cells',n,round(np.prod(n)/1e6),'M',round(time.time()-t0,1),'s')
    C=sum(coverage(al,lo,n,ax) for ax in range(3))/3; print('filled',round(time.time()-t0,1),'s'); S1=gaussian_filter(C,0.8); 
    if J:
        # rounder where two vessels meet
        for a,b,c,q,r in J:
            i0=np.maximum(((c-r-0.9-lo)/H).astype(int),0); i1=np.minimum(((c+r+0.9-lo)/H).astype(int)+1,n); sl=tuple(slice(x,y) for x,y in zip(i0,i1)); gx=np.stack(np.meshgrid(*[lo[k]+(np.arange(i0[k],i1[k])+0.5)*H for k in range(3)],indexing='ij'),-1); d=cKDTree(q).query(gx.reshape(-1,3),workers=4)[0].reshape(gx.shape[:3]); w=np.exp(-(np.maximum(d-0.08,0)/0.26)**2); S1[sl]=S1[sl]*(1-w)+gaussian_filter(C[sl],2.6)*w
    v,f,_,_=marching_cubes(S1,0.5); v=lo+(v+0.5)*H; print('surface',len(v),len(f),round(time.time()-t0,1),'s'); m=trimesh.Trimesh(v,f,process=False); cc=trimesh.graph.connected_components(m.edges_unique,nodes=np.arange(len(v))); print('pieces',sorted([len(x) for x in cc])[::-1][:5])
    if m.volume<0: f=f[:,::-1]
    v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=1-TGT[g]/len(f)); v2=v2.astype(float); m=trimesh.Trimesh(v2,f2,process=False); print(g,'kept',len(v2),len(f2),'closed',m.is_watertight,round(time.time()-t0,1),'s')
    # how far from the original surface
    d=np.min([tr[k].query(v2)[0] for k in ms],0); print('off the scan: median %.3f 95%% %.3f most %.3f'%(np.median(d),np.percentile(d,95),d.max()))
    np.savez(f'great_{g}.npz',v=v2,f=f2); return v2,f2
if __name__=='__main__':
    for g in sys.argv[1:] or 'AVI': build(g)
