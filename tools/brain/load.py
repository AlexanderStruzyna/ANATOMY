import numpy as np
META=[[110001,219998],[35002,70000],[12001,23998]]
def load(f='/home/user/anatomy/brain-sim/brain.bin'):
    b=open(f,'rb').read(); o=0; R=[]
    for nv,nf in META:
        p=np.frombuffer(b,'<f4',nv*3,o).reshape(-1,3).copy(); o+=nv*12; F=np.frombuffer(b,'<u4',nf*3,o).reshape(-1,3).copy(); o+=nf*12; R.append((p.astype(float),F.astype(int)))
    assert o==len(b); return R
def normals(p,F):
    a,b,c=p[F[:,0]],p[F[:,1]],p[F[:,2]]; n=np.cross(b-a,c-a); N=np.zeros_like(p)
    for k in range(3): np.add.at(N,F[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]
