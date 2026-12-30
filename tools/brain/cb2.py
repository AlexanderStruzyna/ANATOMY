# new fields and outline for the smoothed cerebellum and the round cord
import sys,pickle,time; sys.path.insert(0,'/tmp/q/br')
from load import *; from vox import *; from b1 import mc,biggest,calm
t=time.time(); R=load('/tmp/q/br/brain0.bin'); Z=dict(np.load('/tmp/q/br/f.npz')); cb,bs=np.load('/tmp/q/br/cb1.npy'),np.load('/tmp/q/br/bs1.npy'); gb=fill(cb,R[1][1]); gs=fill(bs,R[2][1]); al=sd(Z['g']|gb|gs)
Z.update(gb=gb,gs=gs,al=al,db=sd(gb),ds=sd(gs)); np.savez('/tmp/q/br/f.npz',**Z); print('fields',round(time.time()-t))
O=pickle.load(open('/tmp/q/br/hull.pkl','rb')); o=O['C']; dd=Z['db']; h=sd(sd(dd<.25)<-.25+H*.5); v,F=mc(h); v,F=biggest(v,F); v=calm(v,F); n=normals(v,F)
if ((v+n*0.2-v.mean(0))**2).sum()<((v-v.mean(0))**2).sum(): F=F[:,::-1]; n=-n
s=np.arange(0,1.2,0.025); S=np.stack([at(dd,v-n*x) for x in s],1); i=S<0; ray=np.where(i.any(1),s[i.argmax(1)],1.2); gr=at(dd,v-n*.12); sol=at(al,v+n*.12); O['C']=dict(v=v,F=F,n=n,ray=ray,gr=gr,sol=sol,ray0=ray,gr0=np.maximum(gr,-9)); print('outline',len(v),'covered',(sol<0).mean().round(3),round(time.time()-t)); pickle.dump(O,open('/tmp/q/br/hull.pkl','wb'))
