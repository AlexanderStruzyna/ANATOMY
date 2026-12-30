import numpy as np
from scipy import ndimage as nd
H=0.05; LO=np.array([-7.4,-11.6,-10.0]); HI=np.array([7.4,6.2,8.8]); N=np.ceil((HI-LO)/H).astype(int)
def fill(p,F):                       # inside mask by walls crossed on the way up (y)
    t=p[F]; X=LO[0]+H*(np.arange(N[0])+.5)+1.3e-5; Z=LO[2]+H*(np.arange(N[2])+.5)+0.9e-5; flip=np.zeros((N[0],N[2],N[1]+1),np.int16)
    a,b,c=t[:,0],t[:,1],t[:,2]; D=(b[:,0]-a[:,0])*(c[:,2]-a[:,2])-(b[:,2]-a[:,2])*(c[:,0]-a[:,0]); lo,hi=t.min(1),t.max(1)
    i0,i1,j0,j1=np.searchsorted(X,lo[:,0]),np.searchsorted(X,hi[:,0]),np.searchsorted(Z,lo[:,2]),np.searchsorted(Z,hi[:,2]); ok=(np.abs(D)>1e-14)&(i1>i0)&(j1>j0)
    a,b,c,D,i0,i1,j0,j1=[v[ok] for v in (a,b,c,D,i0,i1,j0,j1)]; wi,wj=i1-i0,j1-j0; cnt=wi*wj; k=np.repeat(np.arange(len(a)),cnt); off=np.arange(cnt.sum())-np.repeat(np.r_[0,np.cumsum(cnt)[:-1]],cnt)
    ii=i0[k]+off//wj[k]; jj=j0[k]+off%wj[k]; px,pz=X[ii],Z[jj]; A,B,C=a[k],b[k],c[k]; d=D[k]
    u=((px-A[:,0])*(C[:,2]-A[:,2])-(pz-A[:,2])*(C[:,0]-A[:,0]))/d; v=((B[:,0]-A[:,0])*(pz-A[:,2])-(B[:,2]-A[:,2])*(px-A[:,0]))/d; o=(u>=0)&(v>=0)&(u+v<=1)
    y=A[:,1]+u*(B[:,1]-A[:,1])+v*(C[:,1]-A[:,1]); q=np.clip(np.ceil((y[o]-LO[1])/H-.5).astype(int),0,N[1]); np.add.at(flip,(ii[o],jj[o],q),1)
    return (np.cumsum(flip[...,:-1],2)%2==1).transpose(0,2,1)
def sd(g): return ((nd.distance_transform_edt(~g)-nd.distance_transform_edt(g)+np.where(g,.5,-.5))*H).astype('f4')
def at(f,p,order=1): return nd.map_coordinates(f,((np.atleast_2d(p)-LO)/H-.5).T,order=order,mode='nearest')
def grad(f,p,e=0.08):
    g=np.stack([at(f,p+np.eye(3)[k]*e)-at(f,p-np.eye(3)[k]*e) for k in range(3)],1); return g/np.maximum(np.linalg.norm(g,axis=1),1e-6)[:,None]
