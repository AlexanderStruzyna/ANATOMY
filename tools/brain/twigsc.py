# the fine net of the cerebellum
from load import REPO,WORK
from net import *
O=pickle.load(open(WORK+'hull.pkl','rb')); db=np.load(WORK+'f.npz')['db']; S=Side('C',O['C'],5); cb=pickle.load(open(WORK+'cb.pkl','rb')); un=pickle.load(open(WORK+'un.pkl','rb')); t0=time.time()
from folds import across
ok=S.sol>-0.35; ac=across(S.v,S.n)[0]; e_=S.v[S.e[:,1]]-S.v[S.e[:,0]]; e_/=np.linalg.norm(e_,axis=1)[:,None]; X_=np.abs((e_*ac[S.e[:,0]]).sum(1)); lean=lambda q,f:setattr(q,'w',q.w0*(1+f*(1-X_) if f>0 else 1-f*X_))   # big vessels run across the folds, the last twigs along them
ids=[]; n=Net(S,0,.4,3,ok)
for i,o in cb.items(): ids.append(i); n.add(len(ids)-1,o['p'][30:],base=2)
n.w0=n.w; lean(n,1.3); n.start(); n.fill([1.0,.6],.42); lean(n,-1.0); n.fill([.4],.42,4); cA=n.chains(.0068,.42,.032)
V=Net(S,0,.38,8,ok); VL=[]
def line(own,W,r):
    I=S.go([('p',*w) for w in W],groove=.3,wild=.4,snap=0,free=True); P,_=lay(S,I,r,db,sink=.4,deep=.05,vary=.03); ids.append(own) if own not in ids else 0; V.add(ids.index(own),P,base=1); VL.append((P,np.linspace(r[0],r[1],len(P)),ids.index(own)))
S.sg=1
for s in(1,-1):
    line('GALv',[(s*.75,-4.6,-6.2),(s*.5,-3.7,-4.8),(s*.35,-3.4,-3.4),(s*.25,-3.6,-2.6)],(.02,.045)); line('STR',[(s*1.5,-8.1,-4.2),(s*.85,-8.0,-4.9),(s*.55,-7.2,-5.8),(s*.35,-6.2,-6.2)],(.018,.042))
    line(('L' if s>0 else 'R')+'_TSa',[(s*1.9,-3.9,-3.2),(s*2.2,-4.2,-4.6),(s*2.6,-5.0,-6.2)],(.018,.04)); line(('L' if s>0 else 'R')+'_TSb',[(s*3.4,-4.6,-2.4),(s*4.1,-4.8,-3.4),(s*4.9,-5.3,-4.2)],(.016,.038)); line(('L' if s>0 else 'R')+'_SIG',[(s*3.0,-8.0,-3.6),(s*4.2,-7.7,-3.2),(s*5.2,-6.9,-3.2)],(.016,.038)); line(('L' if s>0 else 'R')+'_SPS',[(s*3.6,-6.9,-1.4),(s*3.2,-6.1,-.9),(s*3.0,-5.5,-.75)],(.018,.036))
V.w0=V.w; lean(V,1.5); V.start(); V.fill([1.1,.7],.32); lean(V,-.8); V.fill([.46],.32,4); cV=V.chains(.0082,.42,.036); print('art',len(cA),sum(len(q[0]) for q in cA),'ven',len(cV),sum(len(q[0]) for q in cV),round(time.time()-t0,1),'s')
pickle.dump(dict(ids=ids,A=cA,V=cV,VL=VL,TW=[]),open(WORK+'net_C.pkl','wb'))
