"""motor.py : lays the muscle branches that ended beside their muscle: from the nerve between the muscles (cheapest way through a grid) into the near side of their own muscle, then a little along its fibers.
Reads the finished nerves.json (the big nerves are in place there), writes motor.pkl for fit.py"""
import sys; sys.argv=[sys.argv[0],'N']+sys.argv[1:]; import fit; from fit import *; import target as TG
import scipy.sparse as sp; from scipy.sparse.csgraph import dijkstra
from multiprocessing import Pool
fit.init(); S,O,MU=fit.S,fit.O,fit.MU; J={d['k']:d for d in json.load(open(REPO+'nervous-system/nerves.json'))['nerves']}
H=0.18
def lay(k):
    d=J[k]; t=TG.tree(TG.ids(k)); C,Nn,TT=t; x=catmull(d['pts'],.1)[0]; A,E=x[0],x[-1]; L=arc(x)[-1]
    if L>9: E=x[np.searchsorted(arc(x),max(5,L*.5))]         # a long way beside the nerve is not needed
    cost_ok=(Nn*(A-C)).sum(1)>-0.3*np.linalg.norm(A-C,axis=1)    # the near side
    inn=C-Nn*0.22; dd,ii=TT.query(inn); thick=dd>0.17
    if (thick&cost_ok).sum()<20: thick=dd>0.08
    c=np.flatnonzero(thick&cost_ok); c=c if len(c) else np.arange(len(C)); g=np.linalg.norm(C[c]-E,axis=1); c=c[g<np.partition(g,min(len(g)-1,400))[min(len(g)-1,400)]+1.5]; g=np.linalg.norm(C[c]-E,axis=1)
    if len(c)>1500: c=c[np.random.default_rng(1).choice(len(c),1500,replace=False)]; g=np.linalg.norm(C[c]-E,axis=1)
    P=np.concatenate([C[c],[A,E]]); lo=P.min(0)-1.6; n=np.ceil((P.max(0)+1.6-lo)/H).astype(int)+1
    G=np.stack(np.meshgrid(*[lo[a]+H*np.arange(n[a]) for a in range(3)],indexing='ij'),-1).reshape(-1,3)
    bd=O.T.query(G,distance_upper_bound=1.5,workers=1); b=near1(O,G); m=near1(MU,G); own=TT.query(G)[0]; sk=S.T.query(G)[0]
    w=1+np.where(m<-.05,1.5,0)+np.where(b<.08,80,0)+np.where(b<-.05,200,0)+np.where(sk<.4,30*(1-sk/.4),0); s_=np.linalg.norm(G-A,axis=1); w=np.where(s_<.35,1,w)
    idx=np.arange(len(G)).reshape(n); R=[];Q=[];W=[]
    for a in (-1,0,1):
        for bb in (-1,0,1):
            for e in (0,1):
                if (e==0 and (bb<0 or (bb==0 and a<=0))): continue
                f=lambda q,o: slice(max(0,-o),q-max(0,o)); h=lambda q,o: slice(max(0,o),q-max(0,-o))
                u=idx[f(n[0],a),f(n[1],bb),f(n[2],e)].ravel(); v=idx[h(n[0],a),h(n[1],bb),h(n[2],e)].ravel(); R.append(u);Q.append(v);W.append((w[u]+w[v])/2*H*np.sqrt(a*a+bb*bb+e*e))
    M=sp.csr_matrix((np.concatenate(W),(np.concatenate(R),np.concatenate(Q))),shape=(len(G),)*2); cl=lambda p: np.ravel_multi_index(tuple(np.clip(np.round((p-lo)/H).astype(int),0,n-1).T),n)
    s0=int(cl(A[None])[0]); D,pr=dijkstra(M,directed=False,indices=s0,return_predecessors=True); dv=A-C[c]; dv/=np.maximum(np.linalg.norm(dv,axis=1),1e-6)[:,None]
    j=cl(C[c]+Nn[c]*0.12); sc=D[j]+0.45*g-0.5*(Nn[c]*dv).sum(1); q=int(np.argmin(sc)); e=c[q]; path=[]; z=int(j[q])
    while z!=s0 and z>=0: path.append(G[z]); z=int(pr[z])
    path=np.array([A]+path[::-1]) if path else np.array([A]); p=C[e]; nn=Nn[e]
    r=C[np.linalg.norm(C-p,axis=1)<3]; ax=np.linalg.svd(r-r.mean(0),full_matrices=False)[2][0]; ax=ax if ax@(p-A)>0 else -ax
    if abs(ax[1])>.5 and ax[1]>0 and not re.match('mb_(tfl|glut|gm(ed|in|ax)|rhm|subs|trap|scm|levs|tmaj)',k): ax=-ax            # down the limb
    best=None
    for L2 in (.9,.6,.35,.15):
        z=p-nn*.25+ax*L2; dq,iq=TT.query(z,k=6); ins=(((z-C[iq])*Nn[iq]).sum(1)<0).sum()>=4
        if ins and dq[0]>.1: best=z; break
    if best is None: best=p-nn*.12
    path=np.concatenate([path,[p-nn*.08],[best]]); y=even(path,.15); y=smooth(y,.55)
    return k,y,float(L),float(arc(y)[-1]),float(np.linalg.norm(y[-1]-E))
def near1(F,p):
    o=np.empty(len(p))
    for a in range(0,len(p),60000):
        q=p[a:a+60000]; d,i=F.T.query(q,k=5,workers=1); s=np.einsum('ijk,ijk->ij',q[:,None]-F.c[i],F.n[i]); o[a:a+60000]=d[:,0]*np.where((np.sign(s)/(d+.02)).sum(1)<0,-1,1)
    return o
if __name__=='__main__':
    t0=time.time(); todo=sorted({k[:-2]+'_R' for v,k,*_ in TG.check(J.values())[0] if v>.1}); print(len(todo),'branches',round(time.time()-t0,1),'s')
    with Pool(4) as po: R=po.map(lay,todo,chunksize=2)
    out={k[:-2]:y for k,y,*_ in R}; pickle.dump({'right':(out,{},{})},open('/tmp/anatomy-inside/motor.pkl','wb')); print(round(time.time()-t0,1),'s'); print(' '.join('%s %.1f>%.1f'%(k[3:-2],a,b) for k,_,a,b,_e in R))
