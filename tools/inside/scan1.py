# the scanned great vessels, measured: true middle of the wall and the shape of the cross section every 0.25 cm (r(angle) in the frame carried along the line)
import sys, json, pickle, warnings, numpy as np; warnings.filterwarnings('ignore')
from lib import *
from concurrent.futures import ProcessPoolExecutor
V={v['k']:v for v in json.load(open(REPO+'vascular/vessels.json'))['v']}; M={p['ves']:p['id'] for p in json.load(open(REPO+'vascular/meta.json'))['parts'] if p.get('c')=='ves'}
NA=48; TH=np.arange(NA)/NA*2*np.pi
def frames(c):
    T=np.gradient(c,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; n=np.array([0,0,1.]) if abs(T[0,2])<=.9 else np.array([1.,0,0]); N=[]
    for t in T: n=n-n@t*t; n/=np.linalg.norm(n); N.append(n)
    N=np.array(N); return T,N,np.cross(T,N)
def even(c,step):
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; n=max(3,int(np.ceil(s[-1]/step))+1); x=np.linspace(0,s[-1],n); return np.stack([np.interp(x,s,c[:,k]) for k in range(3)],1)
def smooth(c,sig,valid=None):
    n=len(c); x=np.arange(n); w=np.exp(-((x[:,None]-x[None])**2)/(2*sig*sig)); 
    if valid is not None: w=w*valid[None]
    A=np.zeros_like(c)
    for i in range(n):   # local straight line, so ends do not shrink
        W=w[i]; X=np.c_[np.ones(n),x-i]; G=(X*W[:,None]).T@X+np.eye(2)*1e-9; A[i]=np.linalg.solve(G,(X*W[:,None]).T@c)[0]
    return A
def slices(t,nrm,c,T,N,B):
    R=np.full((len(c),NA),np.nan)
    for i in range(len(c)):
        d=(t-c[i])@T[i]; k=(d.min(1)<0)&(d.max(1)>0)&(np.abs(t[:,0]-c[i]).max(1)<2.6)
        if not k.any(): continue
        q=t[k]; dd=d[k]; nn=nrm[k]; P=[]
        for a,b in((0,1),(1,2),(2,0)): m=(dd[:,a]<0)!=(dd[:,b]<0); f=dd[:,a]/np.where(m,dd[:,a]-dd[:,b],1); P.append((m,q[:,a]+(q[:,b]-q[:,a])*f[:,None]))
        S=np.zeros((len(q),2,3)); cnt=np.zeros(len(q),int)
        for m,p in P: j=np.nonzero(m)[0]; S[j,cnt[j]]=p[j]; cnt[j]+=1
        ok=cnt==2; S=S[ok]-c[i]; nn=nn[ok]; x=np.stack([S@N[i],S@B[i]],-1)      # segments in the plane
        cap=np.abs(nn@T[i])>.8
        for a in range(NA):
            e=np.array([np.cos(TH[a]),np.sin(TH[a])]); p,q2=x[:,0],x[:,1]; dx=q2-p; den=dx[:,0]*-e[1]+dx[:,1]*e[0]; den=np.where(np.abs(den)<1e-12,1e-12,den)
            # p + u dx = r e
            u=(p[:,0]*e[1]-p[:,1]*e[0])/den; r=(p+u[:,None]*dx)@e; h=(u>=-1e-6)&(u<=1+1e-6)&(r>0.02)
            if h.any(): j=np.nonzero(h)[0]; j=j[r[j].argmin()]; R[i,a]=np.nan if cap[j] else r[j]
    return R
def fit(k):
    v=V[k]; t=stl(M[k]); n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); n/=np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None]
    c=even(catmull(v['pts'],.1)[0],.25)
    for it in range(6):
        T,N,B=frames(c); R=slices(t,n,c,T,N,B); g=np.isfinite(R).mean(1); ok=g>.8; Rf=np.where(np.isfinite(R),R,np.nanmedian(R,axis=1,keepdims=True)); med=np.nanmedian(np.where(ok[:,None],R,np.nan)); Rf=np.where(np.isfinite(Rf),Rf,med)
        A=(Rf**2).mean(1); cx=(Rf**3*np.cos(TH)).mean(1)/A*2/3; cy=(Rf**3*np.sin(TH)).mean(1)/A*2/3   # centroid of the slice
        sh=np.where(ok,np.hypot(cx,cy),0); f=np.where(ok,np.minimum(1,.45/np.maximum(sh,1e-6)),0); c2=c+(N*cx[:,None]+B*cy[:,None])*f[:,None]
        if ok.sum()<3: return k,None
        c=even(smooth(c2,1.6 if it<5 else 1.2,ok.astype(float)*.98+.02),.25)
    T,N,B=frames(c); R=slices(t,n,c,T,N,B); ok=np.isfinite(R).mean(1)>.8
    return k,dict(c=c,R=R,ok=ok,tri=len(t),left=float(np.nanmax(sh)))
if __name__=='__main__':
    ks=[k for k in V if V[k].get('mesh')]
    with ProcessPoolExecutor(4) as ex: O=dict(ex.map(fit,ks,chunksize=2))
    pickle.dump(O,open('/tmp/anatomy-inside/scan1.pkl','wb'))
    for k in ks:
        o=O[k]
        if o is None: print(k,'NONE'); continue
        r=np.sqrt(np.nanmean(o['R']**2,axis=1)); ok=o['ok']; z=np.array([np.abs(np.fft.rfft(np.where(np.isfinite(x),x,np.nanmean(x)))[1:5])*2/NA/np.nanmean(x) for x in o['R'][ok]]); print(k,o['tri'],'n',len(ok),'ok',ok.sum(),'from',ok.argmax(),'to',len(ok)-1-ok[::-1].argmax(),'r %.2f..%.2f'%(np.nanmin(r[ok]),np.nanmax(r[ok])),'wave1-4',z.mean(0).round(3),'max2 %.2f'%z[:,1].max(),'left %.2f'%o['left'])
