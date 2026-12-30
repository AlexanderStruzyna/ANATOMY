# hull of each hemisphere (grooves closed over) as a mesh, with what lies below it
import sys,time,pickle; sys.path.insert(0,'/tmp/q/br')
from load import *; from vox import *
from skimage.measure import marching_cubes
import trimesh
def mc(f,step=2):
    v,fa,_,_=marching_cubes(np.pad(f,4,constant_values=9.0),0.0,step_size=step); v=LO+(v-4+.5)*H; return v,fa[:,::-1]
def calm(v,F,it=8):
    import scipy.sparse as sp
    E=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0); n=len(v); A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); dg=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]
    for i in range(it):
        for f in (0.5,-0.52): v=v+f*((A@v)/dg-v)
    return v
def biggest(v,F):
    m=trimesh.Trimesh(v,F,process=False); L=trimesh.graph.connected_component_labels(m.face_adjacency,node_count=len(F)); k=np.bincount(L).argmax(); F=F[L==k]; u,i=np.unique(F,return_inverse=True); return v[u],i.reshape(-1,3)
if __name__=='__main__':
    t=time.time(); src=sys.argv[1]; R=load('/tmp/q/br/brain0.bin'); C=np.load(src); g=fill(C,R[0][1]); gb=fill(*R[1]); gs=fill(*R[2]); d=sd(g); al=sd(g|gb|gs); np.savez('/tmp/q/br/f.npz',g=g,gb=gb,gs=gs,d=d,al=al,db=sd(gb),ds=sd(gs)); print('fields',round(time.time()-t))
    X=LO[0]+H*(np.arange(N[0])+.5); out={}
    for nm,m,r in (('L',g&(X>0)[:,None,None],0.45),('R',g&(X<0)[:,None,None],0.45),('C',gb,0.25)):
        dd=sd(m); h=sd(sd(dd<r)<-r+H*0.5); v,F=mc(h); v,F=biggest(v,F); v=calm(v,F); n=normals(v,F)
        if ((v+n*0.2-v.mean(0))**2).sum()<((v-v.mean(0))**2).sum(): F=F[:,::-1]; n=-n
        s=np.arange(0,1.2,0.025); S=np.stack([at(dd,v-n*x) for x in s],1); i=S<0.0; ray=np.where(i.any(1),s[i.argmax(1)],1.2)          # how deep the tissue lies straight below
        gr=at(dd,v-n*0.12); sol=at(al if nm!='C' else al,v+n*0.12)                                                                    # room 1.2 mm below the outline; tissue in front: covered
        out[nm]=dict(v=v,F=F,n=n,ray=ray,gr=gr,sol=sol); print(nm,len(v),len(F),'crown',(ray<0.08).mean().round(2),'groove',(ray>0.2).mean().round(2),'covered',(sol<0).mean().round(3),round(time.time()-t))
    pickle.dump(out,open('/tmp/q/br/hull.pkl','wb'))
