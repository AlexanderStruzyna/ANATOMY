# the cerebellum without its coarse wood grain (the folds come from the shader): smoothed, volume kept
import sys; sys.path.insert(0,'/tmp/q/br')
from load import *
import scipy.sparse as sp
R=load('/tmp/q/br/brain0.bin'); p,F=R[1]; it=int(sys.argv[1]) if len(sys.argv)>1 else 24
a=np.r_[F[:,0],F[:,1],F[:,2]]; b=np.r_[F[:,1],F[:,2],F[:,0]]; W=sp.coo_matrix((np.ones(len(a)),(a,b)),shape=(len(p),)*2).tocsr(); W=((W+W.T)>0).astype(float); dg=np.asarray(W.sum(1)).ravel()[:,None]; q=p.copy()
for i in range(it):
    for z in (.6,-.62): q=q+z*((W@q)/dg-q)
d=np.linalg.norm(q-p,axis=1); print('moved',np.percentile(d,[50,90,99,100]).round(3)); np.save('/tmp/q/br/cb1.npy',q)
