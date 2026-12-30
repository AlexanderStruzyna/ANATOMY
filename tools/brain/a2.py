# plump: the walls of the grooves come closer until a thin gap stays; crowns, wide fissures and the outline keep their place
import sys,time; sys.path.insert(0,'/tmp/q/br')
from load import *; from vox import *
import scipy.sparse as sp
def adj(n,F):
    E=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0); A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); return A,np.maximum(np.asarray(A.sum(1)).ravel(),1)
def width(p,n,d,smax=0.6,st=0.025):
    s=np.arange(st,smax,st); D=np.stack([at(d,p+n*x) for x in s],1); gr=np.diff(D,axis=1)/st; stop=gr<0.3; i=np.where(stop.any(1),stop.argmax(1),99); return np.where(i<99,s[np.minimum(i,len(s)-1)],9.0)
def plump(p,F,g2=0.035,w0=0.22,w1=0.42,rounds=4,frac=0.5,other=None,log=print):
    A,dg=adj(len(p),F); p0=p.copy(); tot=np.zeros(len(p))
    for r in range(rounds):
        g=fill(p,F)|(other if other is not None else False); d=sd(g); n=normals(p,F); hw=width(p,n,d); w=1-np.clip((hw-w0)/(w1-w0),0,1); w=w*w*(3-2*w)
        de=np.clip(hw-g2,0,None)*w*np.where(hw<9,1,0); m=de.copy()
        for _ in range(6): m=0.5*m+0.5*(A@m)/dg
        de=np.minimum(m,np.where(hw<9,np.clip(hw-g2,0,None),9))*frac; tot+=de; p=p+n*de[:,None]
        # calm the walls a little (volume stays: a step in, a step out)
        k=np.clip(tot/0.05,0,1)[:,None]*0.5
        for f in (0.5,-0.53): p=p+k*f*((A@p)/dg[:,None]-p)
        log(r,'narrow',round((hw<9).mean(),3),'half width',np.percentile(hw[hw<9],[25,50,75]).round(3),'moved',np.percentile(np.linalg.norm(p-p0,axis=1),[50,90,99]).round(3))
    return p
if __name__=='__main__':
    t=time.time(); R=load(); p,F=R[0]; q=plump(p,F); print(round(time.time()-t,1),'s'); np.save('/tmp/q/br/cer1.npy',q); print('vol',round(fill(q,F).sum()*H**3,1))
