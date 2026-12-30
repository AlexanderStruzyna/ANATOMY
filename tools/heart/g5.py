# lung arteries and veins: cut straight across in the hilum, every branch with its wall; what lies beyond goes to the lungs
from g4 import *
from g2 import field, rings
from b1 import V as WV, out, TO
import g4
def tree(g,cut_only=False):
    t0=time.time(); id_=G[g]; m=mesh(id_); S=solid(m); S=S.simplify(0.012); m0=S.to_mesh(); v=np.asarray(m0.vert_properties)[:,:3].astype(float); f=np.asarray(m0.tri_verts).astype(np.int64); print(g,'triangles',S.num_tri(),'pieces',len(S.decompose()),round(time.time()-t0,1),'s')
    # where to cut: planes in which each vessel is still one round tube, a little beyond the heart (looked up with dbg3.py): middle, direction away from the heart
    nl=np.array([0.62,0.12,-0.78]); CUT=dict(pa=[([-3.4,4.75,-2.7],[-1,0,0]),([2.54,5.24,-2.81],nl)],pv=[([-4.35,0.4,-5.0],[-1,0,0]),([-4.3,2.0,-3.4],[-1,0,0]),([2.75,0.0,-4.7],[1,0,0]),([2.75,2.9,-3.1],[1,0,0])])[g]
    A=S; cups=[]
    for c,n in CUT:
        c=np.array(c,float); n=np.array(n,float); n/=np.linalg.norm(n); best=None
        for p in A.transform(tolocal(c,n)).slice(0.0).to_polygons():
            p=np.asarray(p); x,y=p.T; ar=0.5*np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y); di=np.linalg.norm(p.mean(0))
            if ar>0.05 and (best is None or di<best[0]): best=(di,p,ar)
        di,p,ar=best; print('  cut at',c.round(1).tolist(),'outline off by %.2f'%di,'r %.2f'%np.sqrt(ar/np.pi),'round %.2f'%(4*np.pi*ar/np.linalg.norm(p-np.roll(p,1,0),axis=1).sum()**2))
        sl=M3.Manifold.extrude(M3.CrossSection([p]).offset(0.05,M3.JoinType.Round,2.0,16),0.004,0).transform(np.array([[1,0,0,0],[0,1,0,0],[0,0,1,-0.002]],float)).transform(toworld(c,n)).as_original(); TOOL.append((sl.original_id(),1)); A=A-sl; cups.append((c,n,np.sqrt(ar/np.pi),p,ar))
    D=A.decompose(); root=mesh('FMA7246').vertices.mean(0) if g=='pa' else None; main=[];rest=[]
    for c in D:
        vv=np.asarray(c.to_mesh().vert_properties)[:,:3]; di=cKDTree(vv).query(root)[0] if g=='pa' else np.sort(TO.query(vv)[0])[:20].mean(); near=(di<1.6 if g=='pa' else vv[:,0].min()>-4.5 and vv[:,0].max()<2.9); (main if near else rest).append(c); print('  piece',c.num_tri(),'vol %.2f'%c.volume(),'box',vv.min(0).round(1).tolist(),vv.max(0).round(1).tolist(),'near' if near else '') if c.num_tri()>200 else None
    M=M3.Manifold.batch_boolean(main,M3.OpType.Add)
    if cut_only: return M,cups,M3.Manifold.batch_boolean(rest,M3.OpType.Add)
    for c,n,r,p,ar in cups: M=cup1(M,c-n*0.002,n,0.10 if r>0.8 else 0.055,min(1.0,r*(0.75 if g=='pa' else 1.1)),p,ar)
    v1,f1,fl=finish(M); rs=M3.Manifold.batch_boolean(rest,M3.OpType.Add); m2=rs.to_mesh(); v2=np.asarray(m2.vert_properties)[:,:3].astype(float); f2=np.asarray(m2.tri_verts).astype(np.int64); print(g,'main',len(f1),'cut',(fl==1).sum(),'inside',(fl==2).sum(),'rest',len(f2),round(time.time()-t0,1),'s'); return v1,f1,fl,v2,f2
def pieces(g): return tree(g,True)
if __name__=='__main__':
    O={g:tree(g) for g in sys.argv[1:] or('pa','pv')}
    for g,o in O.items(): pickle.dump(o,open(f'great_{g}.pkl','wb'))
