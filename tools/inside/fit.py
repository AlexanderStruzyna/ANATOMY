# fit.py V|N : moves the paths of vessels or nerves to where they run: under the skin, not through bones, between the muscles, joined to what they come from
import sys,re,time,pickle; from hand import *; from solid import Field
SUB,DEEP,FREE='sub','deep','free'
ASYM=r'n_a?phr|n_phab|iphr'          # laid apart on both sides
VC=dict(ulnrec=(.9,DEEP),iuca=(.9,DEEP),radrec=(1.3,DEEP),saphb=(.4,SUB),pbra=(1.6,DEEP),ita=(1.6,DEEP),gonv=(.7,DEEP),mcv=(.34,SUB),bas=(.36,SUB),ceph=(.36,SUB),
  iepi=(1.7,DEEP),thac=(1.5,DEEP),itv=(1.6,DEEP),pauri=(.3,SUB),aurb=(.22,SUB),gona=(.7,DEEP),perf3=(1.4,DEEP),ilab=(.45,DEEP),angart=(.35,SUB),
  supv=(.25,SUB),infor=(.5,DEEP),sta=(.28,SUB),img=(.7,DEEP),gastv=(1.1,DEEP),fac=(.5,DEEP),facv=(.4,SUB),supor=(.3,SUB),suptr=(.3,SUB),dnas=(.22,SUB),aaur=(.2,SUB),epud=(.45,SUB),suca=(.9,DEEP),almal=(.4,DEEP),
  perfp=(.5,DEEP),stym=(1.2,DEEP),tfac=(.5,DEEP),ej=(.36,SUB),ophth=(.45,DEEP),aeth=(.45,DEEP),
  dvnh=(.2,SUB),dvnh2=(.2,SUB),mav=(.3,SUB),gsv=(.36,SUB),ssv=(.36,SUB),dvarch=(.2,SUB),latmv=(.22,SUB),aasv=(.36,SUB))
for k in 'brach brv pbra suca iuca radrec ulnrec cfa sfa pop cfv fv popv pfa dfv lcfa lcfaa lcfat mcfa perf1 perf2 perf3 cruc dgen slg smg ilg img mgen sural gastv tpt atrec ptrec cfib rad radsn dpa_arch uln spa_arch spbr pcarp dcarp aint pint radv ulnv mpl lpl pta ptv pera perv ata atv dpa fdma arcua ltars perfv1 perfv2 mcalc lcalc'.split(): VC[k]=(.25,DEEP)
for k in 'dig1 dig2 dig3 dig4 dig5 dig1b dig2b dig3b dig4b dig5b'.split(): VC[k]=(.16,FREE)
NC=[(r'n_(sur|saph|sfn|msc)$',.36,SUB),(r'n_clu|ic_(ac|lc)|mbr_T|lbr_T|n_ihy_lc',.3,FREE),(r'ic_T|n_ihy|n_iin$|dr_',.45,FREE),(r'cn7_(temp|zyg|bucc|marg|cerv|pa)|cn5_(so|st|3a|io|mn)|n_(go|ga|lo|tc)',.26,FREE),(r'n_scl',.33,FREE),(r'n_(mcal|lcal|mcrc)',.25,SUB),(r'n_(idcf|ldc|mdcf)|n_ddig|n_srdd|n_udcb|n_upcb|n_mpcb',.16,FREE),(r'n_(pdig|pldig|cpd3|lplc)|n_dfnw',.18,FREE),(r'n_(mcf|lcfa|mca|lfcn|ipb|lsc|scb|acft_\d)$',.3,SUB),
  (r'cn5_zf',.3,SUB),(r'gn_',.3,DEEP),(r'n_pfc$',.5,SUB),(r'cn5_io$',.5,DEEP),(r'n_psln|n_pfc_p|n_per$',.3,SUB),(r'p_gon|n_cav|n_dnp',.5,DEEP),
  (r'n_(med|med1|uln|usb|udb|rad|srad|ain|pin|rmb|tib|mpl|lpl|dfn|lpld|lpls|ical|musc|cfn|sci|fem)$',.25,DEEP),(r'mb_',.25,FREE)]
base=lambda k: re.sub(r'_[RL]$','',k)
def cls(sim,k):
    b=base(k)
    if sim=='V': return VC.get(b)
    for p,d,l in NC:
        if re.match(p,b): return d,l
bold=lambda r: r*(1+0.6*np.clip((0.36-r)/0.3,0,1))
def arc(x): return np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))]
def gauss(s,sig):
    G=np.exp(-0.5*((s[:,None]-s[None])/sig)**2); G[np.abs(s[:,None]-s[None])>3*sig]=0; return G/G.sum(1,keepdims=True)
class Fields:
    "skin, bones, muscles for many points at once; the side of far points is remembered between calls"
    def __init__(s): s.sg=None
    def skin(s,p):
        d,i=S.T.query(p,k=6,workers=4); w=p[:,None]-S.c[i]; v=(np.einsum('ijk,ijk->ij',w,S.n[i])<=0).sum(1); sg=np.where(v>=3,1,-1)
        if s.sg is None or len(s.sg)!=len(p):
            far=(d[:,0]>0.45)|((v>0)&(v<6)); h=np.flatnonzero(far)
            if len(h): q=S.inside(p[h],d[h,0]); sg[h]=np.where(q!=0,q,sg[h]); h=h[q==0]
            if len(h): sg[h]=np.where(S.wind(p[h],True)>0.5,1,-1)
        else: sg=np.where((d[:,0]>0.35)|((v>0)&(v<6)&(d[:,0]>0.12)),s.sg,sg)
        s.sg=sg; u=p-S.c[i[:,0]]; l=np.maximum(d[:,:1],1e-9); return sg*d[:,0],np.where(d[:,:1]>0.05,-sg[:,None]*u/l,S.n[i[:,0]])
def near(F,p,k=8):         # like Field.dist, all at once
    d,i=F.T.query(p,k=k,workers=4); q=p[:,None]-F.c[i]; side=np.einsum('ijk,ijk->ij',q,F.n[i]); w=F.w[i]; eq=w[:,:,None]==w[:,None,:]; vote=(eq*(np.sign(side)/(d+0.02))[:,None,:]).sum(2); ins=vote<0
    out=d[:,0]*np.where(ins[:,0],-1,1); l=np.maximum(d[:,:1],1e-9); dr=np.where(d[:,:1]>0.04,np.where(ins[:,:1],-1,1)*q[:,0]/l,F.n[i[:,0]])
    other=ins&(eq.sum(2)>=2)&(d<0.4); j=np.where(other.any(1),other.argmax(1),-1); h=np.flatnonzero((j>0)&(out>0))      # inside a part that is not the nearest
    if len(h): jj=j[h]; out[h]=-d[h,jj]; dr[h]=F.n[i[h,jj]]
    return out,dr
def solve(paths,rounds=50,far=1.2,only=None):
    # paths: list of dict(P0,r,dmin,layer[,D0,D1,start]); all are moved together
    import scipy.sparse as sp
    n=[len(p['P0']) for p in paths]; a=np.r_[0,np.cumsum(n)]; P0=np.concatenate([p['P0'] for p in paths]); r=np.concatenate([p['r'] for p in paths]); dmin=np.concatenate([np.full(m,p['dmin']) for m,p in zip(n,paths)]); ly=np.concatenate([np.full(m,{SUB:0,DEEP:1,FREE:2}[p['layer']]) for m,p in zip(n,paths)])
    ss=[arc(p['P0']) for p in paths]; D=np.concatenate([p['start']-p['P0'] if p.get('start') is not None else np.zeros_like(p['P0']) for p in paths]); E=[(h,e,p['D'+'01'[e]]) for h,p in enumerate(paths) for e in (0,1) if p.get('D'+'01'[e]) is not None]
    def ends(D,w):
        for h,e,t in E: q=slice(a[h],a[h+1]); x=ss[h] if e==0 else ss[h][-1]-ss[h]; D[q]+=np.outer(np.exp(-x/w),t-D[a[h] if e==0 else a[h+1]-1])
    ends(D,2.5); F=Fields(); sig=np.r_[np.repeat(np.geomspace(1.5,0.6,10),rounds//10),np.full(12,0.4)]; lam=np.r_[np.full(rounds//10*10,0.5),np.full(12,0.2)]; G={}; qs=[float(np.clip(x[-1]/12,0.6,1.9)) for x in ss]
    own=np.repeat(np.arange(len(n)),n); stp=np.repeat([x[-1]/max(1,len(x)-1) for x in ss],n); qq=np.repeat(qs,n); N_=len(own); ix=np.arange(N_)
    def bands(sg):           # the same smoothing for all paths in one sparse matrix, built along its diagonals
        w=stp/(sg*qq); R_=[ix]; C_=[ix]; W_=[np.ones(N_)]
        for d in range(1,int(np.ceil(3/w.min()))+1):
            m=ix[:-d][(own[:-d]==own[d:])&(d*w[:-d]<=3)]; e=np.exp(-0.5*(d*w[m])**2); R_+=[m,m+d]; C_+=[m+d,m]; W_+=[e,e]
        A=sp.csr_matrix((np.concatenate(W_),(np.concatenate(R_),np.concatenate(C_))),shape=(N_,N_)); return sp.diags(1/np.asarray(A.sum(1)).ravel())@A
    for it in range(len(sig)):
        if sig[it] not in G: G={sig[it]:bands(sig[it])}
        x=P0+D; dep,out=F.skin(x); bd,bdir=near(O,x); opp=(out*bdir).sum(1)>0.2; gap=dep+bd
        t=np.where(opp,np.minimum(dmin,np.maximum(gap*0.5,np.minimum(r+0.06,gap-r*0.6))),dmin); t=np.maximum(t,np.minimum(r+0.06,np.where(opp,gap*0.6,9)))
        m=-out*np.clip(t-dep,0,0.3)[:,None]; bc=np.where(opp&(gap<2*r+0.12),np.maximum(gap*0.4,0.02),r+0.03); m+=bdir*np.clip(bc-bd,0,0.3)[:,None]
        h=np.flatnonzero(ly<2)
        if len(h) and it<rounds*0.8:                # the muscles only guide, skin and bone decide
            md,mdir=near(MU,x[h]); rh=r[h]; su=ly[h]==0; room=np.clip(dep[h]-(rh+0.09),0,1); q=mdir*np.minimum(np.clip(rh*0.7-md,0,0.3),room)[:,None]; bh=bd[h]; fl=np.minimum(md,bh)     # skin veins lie on the muscles: out of them if there is room, down to them if they float
            q-=np.where((md<bh)[:,None],mdir,bdir[h])*(np.clip(np.where(fl<far,fl,0)-rh,0,0.12)*0.6)[:,None]; z=mdir*(np.clip(np.where(md>-0.55,rh*0.55-md,0),0,0.08)*(dep[h]>dmin[h]))[:,None]; m[h]+=np.where(su[:,None],q,z)      # deep ones run between the muscles
        for c,q in BALLS:                         # the eyeballs
            w=(x-c)/(q+r[:,None]); l=np.linalg.norm(w,axis=1); m+=((x-c)/np.maximum(np.linalg.norm(x-c,axis=1),1e-6)[:,None])*np.clip((1-l)*q.mean(),0,0.3)[:,None]
        D=D+m; D=D+lam[it]*(G[sig[it]]@D-D); ends(D,0.8)
    x=P0+D; return [x[a[h]:a[h+1]] for h in range(len(paths))]
def knots(x,tol=0.03,near=0.35):
    # as few points as needed so that the curve through them stays within tol of x; the worst place of every stretch gets one, then points that are not needed go again
    s=arc(x); K=[0,len(x)-1]
    if len(x)<3: return K
    def dist(K):             # to the pieces of the curve, not only to its samples
        c,_u=catmull(x[K],0.2); i=cKDTree(c).query(x)[1]; best=np.full(len(x),9.0)
        for a,b in ((np.maximum(i-1,0),i),(i,np.minimum(i+1,len(c)-1))):
            u=c[b]-c[a]; t=np.clip(((x-c[a])*u).sum(1)/np.maximum((u*u).sum(1),1e-12),0,1); best=np.minimum(best,np.linalg.norm(x-c[a]-u*t[:,None],axis=1))
        return best
    for _ in range(40):
        d=dist(K); new=[]
        for a,b in zip(K,K[1:]):
            if b-a<2: continue
            j=np.arange(a+1,b); j=j[(s[j]-s[a]>near*0.6)&(s[b]-s[j]>near*0.6)]
            if len(j) and d[j].max()>tol: new.append(int(j[d[j].argmax()]))
        if not new: break
        K=sorted(set(K)|set(new))
    return K
def smooth(x,sig):         # a calmer line with the same ends
    s=arc(x); q=float(np.clip(s[-1]/12,0.4,1.9))*sig; g=gauss(s,q); y=g@x; a,b=x[0]-y[0],x[-1]-y[-1]; return y+np.outer(np.exp(-s/q),a)+np.outer(np.exp(-(s[-1]-s)/q),b)
def turn(x,step=0.5):      # degrees per cm
    y=even(x,step); t=np.diff(y,axis=0); t/=np.maximum(np.linalg.norm(t,axis=1),1e-9)[:,None]; a=np.degrees(np.arccos(np.clip((t[1:]*t[:-1]).sum(1),-1,1))); return a.sum()/max(arc(y)[-1],0.5)
def even(x,step=0.2):      # the same line with even steps
    s=arc(x); n=max(3,int(np.ceil(s[-1]/step))+1); u=np.linspace(0,s[-1],n); return np.stack([np.interp(u,s,x[:,k]) for k in range(3)],1)
def init(): 
    global S,O,MU,BALLS; S=Skin(); O=Field('/tmp/anatomy-inside/bone.npz'); MU=Field('/tmp/anatomy-inside/muscle.npz'); BALLS=[(np.array([sx,152.726,15.893]),np.array([1.53,1.545,1.64])) for sx in (-2.88,2.745)]
def main(sim):
    t0=time.time(); init(); print('loaded',round(time.time()-t0,1)); f=REPO+('vascular/vessels.json' if sim=='V' else 'nervous-system/nerves.json'); J=json.loads(__import__('subprocess').run(['git','-C',REPO,'show',OLD+':'+f[len(REPO):]],capture_output=True).stdout); L=J['v' if sim=='V' else 'nerves']; pk='parent' if sim=='V' else 'par'; K={d['k']:d for d in L}
    CO={}; RR={}; NEW={}
    for f_ in ('arm.pkl','leg.pkl','trunk.pkl','face.pkl','chest.pkl','motor.pkl'):
        for sd,(o,r,X) in pickle.load(open('/tmp/anatomy-inside/'+f_,'rb')).items():
            q='_R' if sd=='right' else '_L'
            for k,p in o.items():
                if k+q in K: CO[k+q]=np.array(p,float)
            for k,p in r.items():
                if k+q in K: RR[k+q]=p
            for k,(par,p) in X.items():
                if par+q in K: NEW[k+q]=(par+q,np.array(p,float))
    mir=lambda x: np.asarray(x,float)*np.array([-1,1,1])+np.array([-0.1,0,0])
    for D_ in (CO,RR,NEW):
        for k in [q for q in D_ if q.endswith('_R')]:
            l=k[:-2]+'_L'
            if D_ is NEW: D_.setdefault(l,(D_[k][0][:-2]+'_L',mir(D_[k][1])))
            elif l in K and l not in D_: D_[l]=D_[k] if D_ is RR else mir(D_[k])
    old={k:catmull(d['pts'],0.15)[0] for k,d in K.items()}
    pickle.dump(dict(CO=CO,RR=RR,NEW=NEW),open('/tmp/anatomy-inside/co_%s.pkl'%sim,'wb')); print(len(CO),'laid by hand',len(NEW),'new',round(time.time()-t0,1))
    X={}; T=[]
    mir=lambda x: x*np.array([-1,1,1])+np.array([-0.1,0,0])
    def twin(k):          # is the left one the mirror image of the right one
        if re.match(ASYM,k): return False
        if not k.endswith('_L') or k[:-2]+'_R' not in old and k[:-2]+'_R' not in NEW: return False
        if k in CO or k in NEW: return True
        a,b=old[k],mir(old[k[:-2]+'_R']); return max(cKDTree(a).query(b)[0].max(),cKDTree(b).query(a)[0].max())<0.4
    todo=[k for k in K if (k in CO or cls(sim,k)) and 'mesh' not in K[k]]+list(NEW); left=[k for k in todo if twin(k)]; todo=[k for k in todo if k not in set(left)]
    if ONLY: todo=[k for k in todo if re.match(ONLY,k)]
    PA=[]
    for k in todo:
        P0=even(catmull(CO[k] if k in CO else NEW[k][1] if k in NEW else K[k]['pts'],0.1)[0]); P0=smooth(P0,0.7) if (k in CO and not re.match('dig|n_p',k)) else smooth(P0,0.35) if k in CO or k in NEW else P0; src=K.get(k) or K[NEW[k][0]]; rr=np.atleast_1d(RR.get(k,src['r'])); r=np.interp(np.linspace(0,1,len(P0)),np.linspace(0,1,len(rr)),rr) if len(rr)>1 else np.full(len(P0),float(rr[0])); r=bold(r) if sim=='V' else r
        dm,ly=cls(sim,k) or (.25,DEEP); PA.append(dict(k=k,P0=P0,r=r,dmin=dm,layer=ly))
    print(len(PA),'paths',sum(len(p['P0']) for p in PA),'samples',round(time.time()-t0,1)); import hashlib,inspect; cf='/tmp/anatomy-inside/cache_%s.pkl'%sim; CA=pickle.load(open(cf,'rb')) if __import__('os').path.exists(cf) else {}; sv=inspect.getsource(solve)
    hs=[hashlib.md5(p['P0'].tobytes()+np.asarray(p['r'],float).tobytes()+repr((p['dmin'],p['layer'],sv)).encode()).hexdigest() for p in PA]; nw=[i for i,h in enumerate(hs) if h not in CA]; print(len(nw),'to solve')
    if nw:
        for i,x in zip(nw,solve([PA[i] for i in nw])): CA[hs[i]]=smooth(x,0.3)
        pickle.dump(CA,open(cf,'wb'))
    R=[CA[h] for h in hs]; X={p['k']:(p['P0'],x,p['r']) for p,x in zip(PA,R)}
    for k in left:
        if k[:-2]+'_R' in X: a,b,c=X[k[:-2]+'_R']; X[k]=(mir(a),mir(b),c)
    pickle.dump(X,open('/tmp/anatomy-inside/x_%s.pkl'%sim,'wb')); print(len(X),'solved',round(time.time()-t0,1),'s')
    B=[]; ks=list(X); al=np.concatenate([X[k][1] for k in ks]); q=np.r_[0,np.cumsum([len(X[k][1]) for k in ks])]; dep=Fields().skin(al)[0]; bd=near(O,al)[0]; md=near(MU,al)[0]
    for h,k in enumerate(ks): P0,x,r=X[k]; z=slice(q[h],q[h+1]); B.append((k,(dep[z]-r).min(),(bd[z]-r).min(),md[z].min(),np.linalg.norm(x-P0,axis=1).max(),(md[z]<-0.15).mean(),turn(x)))
    B.sort(key=lambda a:a[1]); print('skin over the wall, thinnest:',[(b[0],round(float(b[1]),2)) for b in B[:14]]); B.sort(key=lambda a:a[2]); print('into bone:',[(b[0],round(float(b[2]),2)) for b in B[:14]]); B.sort(key=lambda a:-a[4]); print('moved most:',[(b[0],round(float(b[4]),2)) for b in B[:14]]); B.sort(key=lambda a:-a[5]); print('share inside a muscle:',[(b[0],round(float(b[5]),2)) for b in B if b[0][:2]!='mb'][:16]); B.sort(key=lambda a:-a[6]); print('most winding, degrees per cm:',[(b[0],int(b[6])) for b in B[:30]])
ONLY=None
if __name__=='__main__': ONLY=sys.argv[2] if len(sys.argv)>2 else None; main(sys.argv[1])
