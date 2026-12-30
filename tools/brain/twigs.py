# twigs.py R|L : named twigs and the fine net of one half
from load import REPO,WORK
from net import *
k=sys.argv[1]; O=pickle.load(open(WORK+'hull.pkl','rb')); g=np.load(WORK+'f.npz')['g']; X=LO[0]+H*(np.arange(N[0])+.5); dh=sd(g&((X<0) if k=='R' else (X>0))[:,None,None]); S=Side(k,O[k],5); T=pickle.load(open(WORK+f'as_{k}.pkl','rb')); t0=time.time()
sg=S.sg; med=(S.n[:,0]*sg<-.3)&(np.abs(S.v[:,0])<.9); hid=(S.sol<0)&~med; ok=~hid; ids=[i for i,o in T.items() if o.get('v') and i[:3]!='MMA']; art=[i for i in ids if T[i]['art']]; ven=[i for i in ids if not T[i]['art']]
def tree(names,groove,wild,seed): 
    n=Net(S,groove,wild,seed,ok)
    for i in names: a,b=T[i]['v']; n.add(ids.index(i),T[i]['p'][a:b],base=.0 if i[:4]!='acav' else 4)
    n.start(); return n
A=tree(art,.55,.85,(3 if k=='R' else 8)); TW=A.twigs([(ids.index(i),T[i]['p'][slice(*T[i]['v'])]) for i in art],2.1); print('twigs',len(TW),sum(w is None for *_,w in TW),round(time.time()-t0,1))
A.fill([1.0,.62,.4],.42); V=tree(ven,.80,.70,(4 if k=='R' else 9)); V.fill([1.3,.75,.46],.32); print(round(time.time()-t0,1),'s')
cA=A.chains(.0065,.42,.034); cV=V.chains(.0085,.43,.05)
print('art chains',len(cA),'points',sum(len(q[0]) for q in cA),'ven',len(cV),sum(len(q[0]) for q in cV),'r',np.percentile(np.concatenate([q[1] for q in cA]),[10,50,90,100]).round(4),np.percentile(np.concatenate([q[1] for q in cV]),[10,50,90,100]).round(4))
pickle.dump(dict(ids=ids,A=cA,V=cV,TW=TW),open(WORK+f'net_{k}.pkl','wb'))
import unroll; v=S.v*[-sg,1,1] if k=='L' else S.v; o=O[k]; val=235-np.clip(o['ray0'],0,1.0)*90-np.clip(o['gr0'],0,0.2)*120; val[o['sol']<0]*=.55; vv=S.v*[1 if k=='R' else -1,1,1]
P=[(vv[q[0]],(70,70,215),1+int(q[1].max()>.018)+int(q[1].max()>.03)) for q in cV]+[(vv[q[0]],(225,40,50),1+int(q[1].max()>.014)+int(q[1].max()>.024)) for q in cA]+[(T[i]['p'][slice(*T[i]['v'])]*[1 if k=='R' else -1,1,1],(200,10,20) if T[i]['art'] else (30,30,170),6) for i in ids]
unroll.draw(v,val,R=104,S=9,paths=P,grid=False).save(WORK+f'net_{k}.png'); print(round(time.time()-t0,1),'s')
