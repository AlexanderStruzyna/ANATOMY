import sys, json, numpy as np
from lib import *
from scipy import ndimage as nd
t=stl('FMA66326'); print(t.shape, t.reshape(-1,3).min(0), t.reshape(-1,3).max(0)); h=.1; lo=t.reshape(-1,3).min(0)-.3; n=np.ceil((t.reshape(-1,3).max(0)+.3-lo)/h).astype(int)
def parity(ax):
    u,v=[k for k in range(3) if k!=ax]; g=(t-lo)/h; cr=np.zeros((n[u],n[v],n[ax]+1),np.int32)
    a,b,c=g[:,0],g[:,1],g[:,2]; mnu=np.floor(g[:,:,u].min(1)).astype(int); mxu=np.ceil(g[:,:,u].max(1)).astype(int); mnv=np.floor(g[:,:,v].min(1)).astype(int); mxv=np.ceil(g[:,:,v].max(1)).astype(int)
    W=(mxu-mnu+1).max(); H=(mxv-mnv+1).max(); d=(b[:,v]-c[:,v])*(a[:,u]-c[:,u])+(c[:,u]-b[:,u])*(a[:,v]-c[:,v]); ok=np.abs(d)>1e-12; e=1.37e-4
    for i in range(W):
        for j in range(H):
            U=mnu+i; Q=mnv+j; m=ok&(U<=mxu)&(Q<=mxv)&(U<n[u])&(Q<n[v]); pu=U+.5+e; pv=Q+.5+2.1*e
            w0=((b[:,v]-c[:,v])*(pu-c[:,u])+(c[:,u]-b[:,u])*(pv-c[:,v]))/np.where(ok,d,1); w1=((c[:,v]-a[:,v])*(pu-c[:,u])+(a[:,u]-c[:,u])*(pv-c[:,v]))/np.where(ok,d,1); w2=1-w0-w1
            k=m&(w0>=0)&(w1>=0)&(w2>=0); z=np.ceil((w0*a[:,ax]+w1*b[:,ax]+w2*c[:,ax])[k]-.5).astype(int).clip(0,n[ax]); np.add.at(cr,(U[k],Q[k],z),1)
    I=np.cumsum(cr,2)[:,:,:-1]%2; return np.moveaxis(I,2,ax)
I=sum(parity(a) for a in range(3))>=2; print('inside',I.sum()*h**3,'cm3'); D=nd.distance_transform_edt(I)*h; np.savez_compressed('pa.npz',I=I,D=D.astype(np.float32),lo=lo,h=h)
k=np.argsort(D.ravel())[::-1][:1]; print('widest',lo+(np.array(np.unravel_index(k[0],D.shape))+.5)*h,D.max())
for x in(-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7):
    i=int((x-lo[0])/h); s=D[i]; j=np.unravel_index(s.argmax(),s.shape); print(x,np.round(lo[1:]+(np.array(j)+.5)*h,2),round(float(s.max()),2))
