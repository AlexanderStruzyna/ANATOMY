"""twigs.py : gives every nerve that ends in a muscle or under the skin the crown of fine branches it has there (d.f), as large as fits inside. Same drawing code as the simulator (nervous-system/twigs.js)"""
import sys; sys.argv=[sys.argv[0],'N']; import fit; from fit import *; import target as TG, subprocess
fit.init(); S,O=fit.S,fit.O; F=REPO+'nervous-system/nerves.json'; J=json.load(open(F)); N=J['nerves']
def packN(n):
    n=np.asarray(n,float); n=n/np.abs(n).sum(); x,y=n[0],n[1]
    if n[2]<0: x,y=(1-abs(n[1]))*(1 if n[0]>=0 else -1),(1-abs(n[0]))*(1 if n[1]>=0 else -1)
    return [int(round(x*50)),int(round(y*50))]
SKIN=re.compile(r'n_|ic_|mbr_|lbr_|cn5_|cn7_|dr_'); NOT=re.compile(r'n_(ain|pin|udb|phr|aphr|phab|vag|oi$|qf$|cav|cc\d|csn|thoracic)|cn5_(gang|v\d)'); C=[]; SZ=[1,.82,.66,.52,.4,.3]
E=np.array([d['pts'][-1] for d in N],float); dep,out=fit.Fields().skin(E)
def base2(n,u,ax):       # the angle of the fiber direction in the sheet, as twigs.js counts it
    w=np.cross(n,u); return np.degrees(np.arctan2(ax@w,ax@u))%180
for i,d in enumerate(N):
    d.pop('f',None); k=d['k']
    if d.get('e',0)%3!=2: continue
    x=catmull(d['pts'],.06)[0]; t=x[-1]-x[max(0,len(x)-6)]; t/=np.linalg.norm(t); r=float(np.atleast_1d(d['r'])[-1])
    if k.startswith('mb_'):
        T=TG.tree(TG.ids(k)); q=x[-1]; dd,ii=T[2].query(q,k=6); n=T[1][ii].mean(0); n/=np.linalg.norm(n); near_=T[0][np.linalg.norm(T[0]-q,axis=1)<2.5]; ax=np.linalg.svd(near_-near_.mean(0),full_matrices=False)[2][0]; Lm=float(np.clip(r*26,.6,1.7))
    elif SKIN.match(k) and not NOT.match(k) and dep[i]<1.1: n=out[i]; ax=None; Lm=float(np.clip(r*30,.5,2.4)); Lm=min(Lm,.5) if re.match('n_p?ddig|n_pdig|n_pldig',k) else Lm
    else: continue
    u=t-(t@n)*n
    if np.linalg.norm(u)<.15:
        u=np.array([n[1]*n[0],n[1]*n[1]-1,n[1]*n[2]]) if abs(n[1])<.9 else np.array([1-n[0]**2,-n[0]*n[1],-n[0]*n[2]])
    u/=np.linalg.norm(u); a=-1 if ax is None else int(round(base2(n,u,ax)/2)); f=packN(n); C.append((d,x[-1],t,r,[[*f,a,max(3,int(round(Lm*s*20)))] for s in SZ],T if k.startswith('mb_') else None,float(dep[i])))
json.dump([[c[0]['k'],c[1].tolist(),c[2].tolist(),c[3],c[4]] for c in C],open('/tmp/anatomy-inside/tw_in.json','w')); subprocess.run(['node','--experimental-default-type=module',HERE+'twigs.mjs','/tmp/anatomy-inside/tw_in.json','/tmp/anatomy-inside/tw_out.json'],check=True)
P=json.load(open('/tmp/anatomy-inside/tw_out.json')); fl=[]; own=[]
for i,ps in enumerate(P):
    for j,p in enumerate(ps): a=np.array(p).reshape(-1,3); fl.append(a); own+=[(i,j)]*len(a)
A=np.concatenate(fl); own=np.array(own); D,_=fit.Fields().skin(A); B=near(O,A)[0]; ok=(D>.09)&(B>-.02); kept=[]
for i,c in enumerate(C):
    for j,f in enumerate(c[4]):
        m=(own[:,0]==i)&(own[:,1]==j); good=ok[m]
        if c[5] is not None: q=A[m]; dd,ii=c[5][2].query(q,k=4); ins=(((q[:,None]-c[5][0][ii])*c[5][1][ii]).sum(2)<0).sum(1)>=2; good=good&(ins|(dd[:,0]<.05))
        else: good=good&(D[m]<max(1.3,c[6]+.6))
        if good.mean()>.97: c[0]['f']=f; kept.append((c[0]['k'],f[3]*.05,j)); break
print(len(C),'ends,',len(kept),'crowns; sizes',np.percentile([k[1] for k in kept],[5,25,50,75,95]).round(2),'at full size',sum(k[2]==0 for k in kept)); print('without:',[c[0]['k'] for c in C if 'f' not in c[0]][:60])
json.dump(J,open(F,'w'),separators=(',',':'),ensure_ascii=False); print(__import__('os').path.getsize(F),'bytes')
