# plump with a V-shaped opening: what lies deep in a groove moves together more than its lips
import sys,time; sys.path.insert(0,'/tmp/q/br')
from load import *; from vox import *; from a2 import adj,width
def hull(d,r=0.5): return sd(sd(d<r)<-r+H*0.5)          # below 0 = under the outline with its grooves closed over
def plump(p,F,g2,w0,w1,rounds=4,frac=0.55,dep=0.35,lip=0.25,log=print):
    A,dg=adj(len(p),F); p0=p.copy(); tot=np.zeros(len(p)); hd=None
    for r in range(rounds):
        g=fill(p,F); d=sd(g); n=normals(p,F); hw=width(p,n,d,0.7)
        if hd is None: hd=np.clip(-at(hull(d),p),0,None); np.save('/tmp/q/br/depth.npy',hd); log('under the outline',np.percentile(hd,[25,50,75,95]).round(2))
        k=np.clip(hd/dep,0,1); k=k*k*(3-2*k); gg=g2+(1-k)*lip                       # wanted half gap: wide at the lips, thin below
        w=1-np.clip((hw-w0)/(w1-w0),0,1); w=w*w*(3-2*w); lim=np.where(hw<9,np.clip(hw-gg,0,None),0)
        de=lim*w; m=de.copy()
        for _ in range(8): m=0.5*m+0.5*(A@m)/dg
        de=np.minimum(m,np.where(hw<9,np.clip(hw-g2,0,None),9))*frac; tot+=de; p=p+n*de[:,None]
        q=np.clip(tot/0.05,0,1)[:,None]*0.5
        for f in (0.5,-0.53): p=p+q*f*((A@p)/dg[:,None]-p)
        log(r,'narrow',round((hw<9).mean(),3),'half width',np.percentile(hw[hw<9],[25,50,75]).round(3),'moved',np.percentile(np.linalg.norm(p-p0,axis=1),[50,90,99]).round(3))
    return p
if __name__=='__main__':
    R=load('/tmp/q/br/brain0.bin'); p,F=R[0]; a=[float(x) for x in sys.argv[2:]]; q=plump(p,F,*a[:3],lip=a[3],dep=a[4]); np.save(sys.argv[1],q)
