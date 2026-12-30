# writes brain-sim/brainves.js (courses of all named vessels) and brain-sim/brainnet.bin (the fine net)
from load import REPO,WORK
import sys,pickle,json,base64,gzip
from net import *
OUT=REPO+'brain-sim/'
O=pickle.load(open(WORK+'hull.pkl','rb')); Z=np.load(WORK+'f.npz'); g,gb=Z['g'],Z['gb']; X=LO[0]+H*(np.arange(N[0])+.5); P_=lambda n:pickle.load(open(WORK+''+n+'.pkl','rb')); un,cb=P_('un'),P_('cb'); AS={k:P_('as_'+k) for k in 'LR'}; NT={k:P_('net_'+k) for k in 'LRC'}
F={'L':sd(g&(X>0)[:,None,None]),'R':sd(g&(X<0)[:,None,None]),'C':Z['db']}
VES={}
for k in 'LR':
    for i,o in AS[k].items(): VES[k+'_'+i]=dict(p=o['p'],r=(o['r'][0],o['r'][-1]),v=o.get('v') if i[:3]!='MMA' or True else None)
for i,o in cb.items(): VES[i]=dict(p=o['p'],r=(o['r'][0],o['r'][-1]),v=None)
for i,o in un.items():
    if i=='_SSS': continue
    VES[i]=dict(p=o['p'],r=(o['r'][0],o['r'][-1]),v=None)
ss=un['_SSS']['p']; zc=[(0,6.94),(1,3.79),(2,.55),(3,-2.41),(4,-5.45)]; ix=[0]+[int(np.argmin(np.abs(ss[:,2]-z)+np.where(ss[:,1]<0,9,0))) for _,z in zc[1:]]+[len(ss)-1]; rr=[.025,.12,.16,.2,.24,.27]
for j in range(5): VES['SSS%d'%j]=dict(p=ss[ix[j]:ix[j+1]+1],r=(rr[j],rr[j+1]),v=None)
# one vessel goes over into the next without a kink: chains of vessels are smoothed as a whole, whatever branches off at a joint moves along
def trunk(ids,sig,clr=()):
    from scipy.ndimage import gaussian_filter1d as gf
    from under import clear
    Ps=[np.asarray(VES[i]['p'],float) for i in ids]; J=[p[-1].copy() for p in Ps[:-1]]
    for a,b in zip(Ps,Ps[1:]): assert np.linalg.norm(a[-1]-b[0])<.15,(ids,np.linalg.norm(a[-1]-b[0]))
    C=np.vstack([Ps[0]]+[p[1:] for p in Ps[1:]]); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; cut=L[np.cumsum([len(Ps[0])-1]+[len(p)-1 for p in Ps[1:]])]
    h=.04; n=max(8,int(L[-1]/h)); t=np.linspace(0,L[-1],n+1); Q=np.stack([np.interp(t,L,C[:,k]) for k in range(3)],1); m=min(n,int(4*sig/h)+1)
    W=np.vstack([2*Q[0]-Q[m:0:-1],Q,2*Q[-1]-Q[-2:-m-2:-1]]); Q=gf(W,sig/h,axis=0)[m:-m]
    if clr:
        A=np.load(WORK+'f.npz'); al=A['al'] if 'al' in A and A['al'].dtype!=bool else sd(A['g']|A['gb']|A['gs']); g=np.zeros(len(Q)); k0=0
        for i,c in zip(ids,cut):
            k1=int(round(c/L[-1]*n)); g[k0:k1+1]=clr.get(i,-9)*np.interp(np.linspace(0,1,k1+1-k0),[0,1],VES[i]['r']) if i in clr else -9; k0=k1
        Q=clear(Q,al,g,it=8,ends=(False,False))
    k0=0; ix=[0]+[int(round(c/L[-1]*n)) for c in cut]; ix[-1]=n
    for i,a,b in zip(ids,ix,ix[1:]): VES[i]['p']=Q[a:b+1]
    mv=0
    for j,a in zip(J,ix[1:-1]):
        d=Q[a]-j; mv=max(mv,np.linalg.norm(d))
        for i,o in VES.items():
            if i in ids: continue
            p=np.asarray(o['p'],float)
            for e in (0,-1):
                if np.linalg.norm(p[e]-j)<.03:
                    l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; l=l if e==0 else l[-1]-l; w=np.clip(1-l/min(.7,l.max()),0,1); w=w*w*(3-2*w); p=p+d*w[:,None]; o['p']=p
    print('trunk',ids[0],'..',ids[-1],'joints moved %.3f'%mv)
for k in 'LR':
    f=lambda *a:[k+'_'+i for i in a]
    trunk(f('VA2','VA3','VAp','VAd'),.34,{k+'_VAp':1.0,k+'_VAd':1.0})
    trunk(f('CCA','ICAc','ICA','ICAt'),.16,{k+'_ICA':1.0,k+'_ICAt':.9}); trunk(f('ECA','STA'),.3); trunk(f('P1','P2'),.1,{k+'_P1':.9,k+'_P2':.8}); trunk(f('TSa','TSb','SIG','IJV'),.3,{k+'_TSa':.75,k+'_TSb':.75,k+'_SIG':.9})
    trunk(f('MAX'),.2)
    q=VES[k+'_MMA']['p']; m=VES[k+'_MAX']['p']; j=int(np.argmin(np.linalg.norm(m-q[0],axis=1))); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; w=np.clip(1-l/1.4,0,1); w=w*w*(3-2*w); print(k,'MMA moved %.2f'%np.linalg.norm(m[j]-q[0])); VES[k+'_MMA']['p']=q+(m[j]-q[0])*w[:,None]
trunk(['BA_lo','BA_up'],.12,{'BA_lo':1.0,'BA_up':1.0}); trunk(['GALv','STR'],.2)
# slow and quick bends: one field in space moves every point, so what is joined stays joined
WAVES=[]
def bend(p,amp=((1.7,.075),(.62,.036),(.30,.016))):
    if not WAVES:
        q=np.random.default_rng(11)
        for w,_ in amp: n=np.ceil((HI-LO)/(w*.42)).astype(int)+4; g=[nd.gaussian_filter(q.normal(size=n),.8) for _ in range(3)]; WAVES.append((w*.42,[x/x.std() for x in g]))
    o=np.zeros_like(p)
    for (h,g),(_,a) in zip(WAVES,amp): c=((p-LO)/h+1).T; o+=a*np.stack([nd.map_coordinates(x,c,order=3,mode='nearest') for x in g],1)
    return o
# fine net: nodes of one surface, smoothed along the tree, sunk into the tissue
def net(k):
    S=Side(k,O[k],5); n=NT[k]; f=F[k]; out=[]
    for kind,cs in ((0,n['A']),(1,n['V'])):
        nodes=np.unique(np.concatenate([q[0] for q in cs])); idx=np.full(len(S.v),-1); idx[nodes]=np.arange(len(nodes)); Q=S.v[nodes].copy(); a=np.concatenate([idx[q[0][:-1]] for q in cs]); b=np.concatenate([idx[q[0][1:]] for q in cs]); w=np.concatenate([np.repeat(q[1].max()**1.5,len(q[0])-1) for q in cs]); W=sp.coo_matrix((np.r_[w,w],(np.r_[a,b],np.r_[b,a])),shape=(len(nodes),)*2).tocsr(); dg=np.asarray(W.sum(1)).ravel()
        root=np.zeros(len(nodes),bool); tip=np.asarray(W.getnnz(1)).ravel()==1; R=np.zeros(len(nodes)); par={}
        for q,r,own,lev,isr in cs:
            i=idx[q]; np.maximum.at(R,i,r)
            if isr: root[i[0]]=True; par[i[0]]=own
        for i,own in par.items():                        # a twig starts on the middle line of its parent
            if k=='C': nm=n['ids'][own]; p=cb[nm]['p'] if nm in cb else np.vstack([x[0] for x in n['VL'] if x[2]==own])
            else: p=AS[k][n['ids'][own]]['p']
            d=np.linalg.norm(p-Q[i],axis=1); j=d.argmin(); Q[i]=p[j] if d[j]<.45 else Q[i]
        _,h=S.t.query(Q); Nn=S.n[h]
        for it in range(3):
            fx=np.where(root|tip,0,.62 if it<2 else .3)[:,None]; M=(W@Q)/dg[:,None]; Q=Q*(1-fx)+M*fx
            _,h=S.t.query(Q,k=4); Nn=S.n[h].mean(1); Nn/=np.linalg.norm(Nn,axis=1)[:,None]; V=S.v[h].mean(1); P0=Q-Nn*((Q-V)*Nn).sum(1)[:,None]; s=np.arange(-.12,.075,.01); D=np.stack([at(f,P0-Nn*x) for x in s],1); hit=D<=(.35*R)[:,None]; x=np.where(hit.any(1),s[hit.argmax(1)],s[-1]); x=np.minimum(x,.02+R*1.2); T=P0-Nn*x[:,None]; Q=np.where(root[:,None],Q,T)
        # winding, along the surface, then back to its level above the tissue
        _,h=S.t.query(Q,k=4); Nn=S.n[h].mean(1); Nn/=np.linalg.norm(Nn,axis=1)[:,None]; f0=at(f,Q); w=bend(Q)*(.75 if k=='C' else 1); w-=Nn*(w*Nn).sum(1)[:,None]; w*=np.where(root,0,1)[:,None]; Q1=Q+w
        s=np.arange(-.12,.105,.0075); D=np.stack([at(f,Q1-Nn*x) for x in s],1); hit=D<=np.clip(f0,-.01,.05)[:,None]; x=np.where(hit.any(1),s[hit.argmax(1)],0); Q=np.where(root[:,None],Q,Q1-Nn*x[:,None])
        for q,r,own,lev,isr in cs: out.append((kind,n['ids'][own],lev,Q[idx[q]],r))
        if k=='C' and kind==1:
            for p,r,own in n['VL']:                       # its last stretch runs free, as a bridging vein, into the wall of its sinus
                q=np.asarray(VES[n['ids'][own]]['p'],float); q=q if len(q)>3 else even(q,.1); q=np.vstack([even(q[i:i+2],.05) for i in range(len(q)-1)]); j=np.argmin(np.linalg.norm(q-p[-1],axis=1)+.35*np.abs(np.linspace(0,1,len(q))-.5)); g=np.linalg.norm(q[j]-p[-1]); print('  bridge',n['ids'][own],'gap %.2f'%g)
                if .1<g<3.2: t=np.linspace(0,1,max(4,int(g/.1)))[1:,None]; a=p[-1]; u=p[-1]-p[-6]; u/=np.linalg.norm(u); m=q[j]; h=(2*t**3-3*t*t+1)*a+(t**3-2*t*t+t)*u*g*.8+(3*t*t-2*t**3)*m+(t**3-t*t)*(m-a)*.6; p=np.vstack([p,h]); r=np.r_[r,np.full(len(h),r[-1])]
                out.append((1,n['ids'][own],0,p,r))
    return out
def dp(P,tol):                    # leave out points that a straight line hits anyway
    keep=np.zeros(len(P),bool); keep[[0,-1]]=True; st=[(0,len(P)-1)]
    while st:
        a,b=st.pop()
        if b<=a+1: continue
        u=P[b]-P[a]; L=np.linalg.norm(u)+1e-9; q=P[a+1:b]-P[a]; t=np.clip(q@u/L**2,0,1); d=np.linalg.norm(q-t[:,None]*u,axis=1); i=d.argmax()
        if d[i]>tol: keep[a+1+i]=True; st+=[(a,a+1+i),(a+1+i,b)]
    return np.where(keep)[0]
if __name__=='__main__':
    # named twigs
    TW={}
    for k in 'LR':
        n=NT[k]; S=Side(k,O[k],5)
        for own,t,w in n['TW']:
            if not w: continue
            P=S.v[w]; nm=n['ids'][own]; p=AS[k][nm]['p']; P=np.vstack([p[np.linalg.norm(p-P[0],axis=1).argmin()],P[1:]]); P,_=lay(S,smooth(even(P,.1),3),(.032,.014),F[k],sink=.45,deep=.05,vary=.04); P[0]=p[np.linalg.norm(p-P[0],axis=1).argmin()]; TW[(k+'_'+nm,t)]=P
    for (nm,t),P in TW.items(): VES[nm+'@%d'%round(t*100)]=dict(p=P,r=(.032,.013),v=None)
    pts=[]; tab={}; n=0
    for i,o in sorted(VES.items()):
        P=o['p']; v=o.get('v'); k=set(dp(P,.006).tolist())|({v[0],v[1]-1} if v else set())
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; last=0; k=sorted(k); full=[k[0]]
        for a in k[1:]:                                   # no gap longer than 0.6 cm, so the curve does not swing
            m=int((L[a]-L[full[-1]])//.6); 
            for j in range(1,m+1): full.append(int(np.searchsorted(L,L[k[k.index(a)-1]]+(L[a]-L[k[k.index(a)-1]])*j/(m+1))))
            full.append(a)
        full=sorted(set(full)); Q=P[full]; tab[i]=[len(Q),round(o['r'][0]*1e4),round(o['r'][1]*1e4)]+([full.index(v[0]),full.index(v[1]-1)+1] if v else []); pts.append(Q)
    q=np.round(np.vstack(pts)*1000).astype('<i2'); b=base64.b64encode(q.tobytes()).decode()
    js='''/* ===== brainves.js: the course of every named vessel of the brain simulator (made by tools/brain/, do not edit by hand).
   Surface arteries and veins follow the grooves of the brain model from landmark to landmark; the vessels of the base lie in the
   free space under the brain. T: points, radius at the start and the end (1/10000 cm), first and last point on the surface. ===== */
window.BRAINVES=(()=>{const T=%s,b=atob('%s'),n=b.length/2,q=new Int16Array(n);for(let i=0;i<n;i++)q[i]=b.charCodeAt(2*i)|(b.charCodeAt(2*i+1)<<8);
 const D={};let o=0;for(const k in T){const t=T[k],p=[];for(let i=0;i<t[0];i++,o+=3)p.push([q[o]/1000,q[o+1]/1000,q[o+2]/1000]);D[k]={p,r0:t[1]/1e4,r1:t[2]/1e4,v:t.length>3?[t[3],t[4]]:null}}return D})();
'''%(json.dumps(tab,separators=(',',':')),b)
    open(OUT+'brainves.js','w').write(js); print('named vessels',len(tab),'points',len(q),'file',len(js),'packed',len(gzip.compress(js.encode(),9)))
    N_=[]
    for z,k in enumerate('LRC'): N_+=[(z,)+c for c in net(k)]
    N_.sort(key=lambda c:-c[5].max()); names=sorted({c[2] if '_' in c[2] or c[2] in('GALv','STR') else 'LRC'[c[0]]+'_'+c[2] for c in N_}); full=lambda c:c[2] if '_' in c[2] or c[2] in('GALv','STR') else 'LRC'[c[0]]+'_'+c[2]
    ch=[]
    for c in N_:
        P,r=c[4],c[5]; k=list(dp(P,.0085)); m=[k[0]]
        for b in k[1:]:                                   # no step longer than 0.45 cm
            e=m[-1]
            for j in range(e+1,b+1):
                if np.abs(P[min(j+1,b)]-P[m[-1]]).max()>.45 or j==b: m.append(j)
        ch.append((c[0],c[1],names.index(full(c)),P[m],r[m]))
    st=np.array([np.round(c[3][0]*1000) for c in ch]).astype('<i2'); D=[]; err=0
    for c,a in zip(ch,st):
        q=np.round((c[3]-a/1000)*250).astype(int); q[0]=0; D.append(np.diff(q,axis=0)); err=max(err,np.abs(q/250+a/1000-c[3]).max())
    D=np.vstack(D); assert np.abs(D).max()<128,np.abs(D).max(); hd=np.array([[len(c[3]),c[0]*2+c[1],c[2],np.clip(round(c[4][0]*3000),1,255),np.clip(round(c[4][-1]*3000),1,255)] for c in ch],np.uint8); np_=int(hd[:,0].astype(int).sum()); nm=json.dumps(names,separators=(',',':')).encode(); nm+=b' '*(-len(nm)%4)
    b=np.array([len(ch),np_,len(nm)],'<u4').tobytes()+nm+st.T.tobytes()+hd.T.tobytes()+D.astype(np.int8).T.tobytes(); open(OUT+'brainnet.bin','wb').write(b); print('net chains',len(ch),'points',np_,'file',len(b),'packed',len(gzip.compress(b,9)),'longest',hd[:,0].max(),'rounding',round(err,4))
