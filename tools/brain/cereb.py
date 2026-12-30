# the three pairs of arteries of the cerebellum: a free part around the brainstem, then along the surface of the cerebellum
import sys,pickle; sys.path.insert(0,'/tmp/q/br')
from route import *; from under import crom,clear
O=pickle.load(open('/tmp/q/br/hull.pkl','rb')); Z=np.load('/tmp/q/br/f.npz'); al=sd(Z['g']|Z['gb']|Z['gs']); db=Z['db']; out={}
C=O['C']; print('cerebellum',C['v'].min(0).round(2),C['v'].max(0).round(2),'stem side',(C['sol']<0).mean())
PLAN={'SCA':(.062,.022,[[0,-5.16,1.14],[.5,-5.22,1.14],[1.02,-5.22,.92],[1.45,-5.2,.42],[1.78,-5.16,-.1],[2.0,-5.02,-.62]],[('p',2.1,-4.7,-1.0),('p',2.2,-4.2,-1.9),('p',1.8,-3.8,-2.8),('p',1.3,-3.5,-3.8),('p',1.4,-3.7,-4.9),('p',1.6,-4.3,-5.9),('p',1.7,-5.2,-6.6)]),
 'AICA':(.052,.02,[[0,-6.45,1.08],[.5,-6.6,1.1],[1.02,-6.72,.86],[1.45,-6.72,.42],[1.78,-6.6,-.1],[2.05,-6.4,-.5]],[('p',2.3,-6.1,-.75),('p',2.9,-6.0,-.7),('p',3.6,-6.1,-.9),('p',4.3,-6.2,-1.2),('p',4.9,-6.5,-1.8),('p',5.2,-6.9,-2.7)]),
 'PICA':(.062,.022,[[.76,-8.42,-.86],[1.12,-8.72,-1.12],[1.38,-8.7,-1.65],[1.3,-8.45,-2.2],[1.05,-8.2,-2.6]],[('p',.8,-7.9,-3.0),('p',.65,-7.8,-3.8),('p',1.1,-8.1,-4.4),('p',1.9,-8.15,-4.9),('p',2.6,-7.9,-5.5),('p',3.0,-7.3,-6.1)])}
for S,s in (('L',1),('R',-1)):
    H_=Side('C',C,7+s); H_.sg=s
    for id,(r0,r1,A,W) in PLAN.items():
        I=H_.go(W,groove=.5,wild=.35,snap=.25,free=True); B,_=lay(H_,I,(r0*.8,r1),db,sink=.5,deep=.06,vary=.04); a=crom(np.array(A)*[s,1,1]); n0=len(a); P=np.vstack([a,B]); P=even(P,.08); P=smooth(P,5); r=np.linspace(r0,r1,len(P))
        k=int(len(P)*n0/(n0+len(B)*.1/.08)); f=np.minimum(al,9) ; Q=clear(P,al,np.where(np.arange(len(P))<k,.8*r,-9),ends=(False,False)); out[S+'_'+id]=dict(p=Q,r=r); d=at(al,Q); print(S,id,len(Q),'len %.1f'%np.linalg.norm(np.diff(Q,axis=0),axis=1).sum(),'dist',d[::12].round(2).tolist())
pickle.dump(out,open('/tmp/q/br/cb.pkl','wb'))
