# cavities: space inside the heart that is neither wall nor vessel nor reachable from outside. Writes cavity.npz (cells) and prints volumes
from w1 import *
from scipy.ndimage import binary_dilation, label
import pickle
from g4 import man
t0=time.time(); Z=np.load('wallfill.npz'); lo=Z['lo']; W=Z['C']>127; n=np.array(W.shape); g3.H=H=0.05
def cov(v,f):
    m=trimesh.Trimesh(v,f,process=False); return sum(coverage([m],lo,n,ax) for ax in range(3))/3>0.5
G=np.zeros_like(W)
for g in 'AVI': z=np.load(f'great_{g}.npz'); G|=cov(z['v'],z['f'])
S={}
for g in('pa','pv'): m=mesh(dict(pa='FMA66326',pv='FMA66643')[g]); s=solid(m) if False else None; from g3a import solid; s=solid(m).simplify(0.012).to_mesh(); G|=cov(np.asarray(s.vert_properties)[:,:3].astype(float),np.asarray(s.tri_verts).astype(np.int64))
print('vessels',round(time.time()-t0,1),'s'); U=W|G; st=np.ones((3,3,3),bool); D=binary_dilation(U,st,iterations=3); lab,k=label(~D); o=lab==lab[0,0,0]; o=binary_dilation(o,st,iterations=3)&~U; cav=~(U|o); lab,k=label(cav); sz=np.bincount(lab.ravel()); ids=np.argsort(sz[1:])[::-1][:6]+1; print('parts',[(int(i),round(sz[i]*H**3,2),[ (lo+(np.array(np.where(lab==i)).mean(1)+0.5)*H).round(1).tolist()]) for i in ids],round(time.time()-t0,1),'s')
np.savez_compressed('cavity.npz',lab=np.isin(lab,ids[:6])*lab,ids=ids,lo=lo,G=G)
