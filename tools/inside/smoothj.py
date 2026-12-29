# takes sharp bends out of vessels and out of the places where one goes on into the next: a vessel bends with a radius of at least about 2.3 times its own width/2
import sys, json, numpy as np
from lib import *
F=sys.argv[1]; LIM=.40; D=json.load(open(F)); L=D['v']; V={v['k']:v for v in L}; out=lambda v: v['kind']=='a' or v['k'] in('rpv','lpv')
bold=lambda r: r*(1+.6*np.clip((.36-r)/.3,0,1))
def way(c): return np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
def even(c,step):
    s=way(c); n=max(4,int(np.ceil(s[-1]/step))+1); x=np.linspace(0,s[-1],n); return np.stack([np.interp(x,s,c[:,k]) for k in range(3)],1)
J={}; kin={}
for v in L:
    p=V.get(v.get('parent')); 
    if not p: continue
    i=0 if out(v) else 1; pl=way(np.array(p['pts'],float))[-1]; x=(1 if v.get('tp') is None else v['tp'])*pl; own=-1 if p.get('parent') not in V else (0 if out(p) else 1); r=bold(v['r'][-1 if i else 0])
    for c in(1,0):
        R=bold(p['r'][-1 if c else 0])
        if c!=own and r>.4*R and (pl-x if c else x)<max(.3,.6*R): J[v['k'],i]=(p['k'],c); kin.setdefault((p['k'],c),[]).append(v['k']); break
nxt={}   # (vessel, end) -> (vessel, end) where exactly one goes on
for (k,i),(p,c) in J.items():
    if len(kin[p,c])==1: nxt[k,i]=(p,c); nxt[p,c]=(k,i)
seen=set(); chains=[]
for v in L:
    if v['k'] in seen: continue
    # walk back to the first vessel of the chain
    k,e=v['k'],0; guard=0
    while (k,e) in nxt and guard<20: a,b=nxt[k,e]; k,e=a,1-b; guard+=1
    ch=[]; e0=e
    while True:
        ch.append((k,e)); seen.add(k)          # e: the end it is entered by
        if (k,1-e) in nxt: a,b=nxt[k,1-e]; k,e=a,b
        else: break
        if k in seen: break
    chains.append(ch)
def ratio(c,r,h):
    n=len(c); K=np.zeros(n)
    m=np.maximum(1,np.round(np.maximum(.12,r*.8)/h).astype(int)); i=np.arange(n); a=np.maximum(0,i-m); b=np.minimum(n-1,i+m); u=c-c[a]; w=c[b]-c; lu=np.linalg.norm(u,axis=1); lw=np.linalg.norm(w,axis=1); ok=(lu>.05)&(lw>.05); cs=np.ones(n); cs[ok]=((u*w).sum(1)[ok]/(lu*lw)[ok]).clip(-1,1); K[ok]=np.arccos(cs[ok])/((lu+lw)[ok]/2)*r[ok]; return K
def pick(c,tol=.025,gap=.45):
    n=len(c); st=way(c); I=sorted(set(np.linspace(0,n-1,max(3,int(np.ceil(way(c)[-1]/2.6))+1)).round().astype(int)))
    for _ in range(60):
        q=catmull(c[I],.05)[0]; d=np.linalg.norm(c[:,None]-q[None],axis=2).min(1); i=int(d.argmax())
        if d[i]<tol: break
        j=np.searchsorted(I,i); lo,hi=I[max(0,j-1)],I[min(len(I)-1,j)]; m=i if i not in I else (lo+hi)//2
        near=min(abs(st[m]-st[x]) for x in I)
        if near<gap: m=(lo+hi)//2; near=min(abs(st[m]-st[x]) for x in I)
        if m in I or near<gap*.8: tol=d[i]*1.15; continue
        I=sorted(I+[m])
    return I
tot=0; far=0
for ch in chains:
    P=[];R=[];cutp=[0]
    for k,e in ch:
        v=V[k]; c=even(catmull(v['pts'],.05)[0],.1); pl=way(np.array(v['pts'],float)); r=bold(np.interp(np.linspace(0,1,len(c)),pl/pl[-1],v['r']))
        if e: c=c[::-1]; r=r[::-1]
        if P: c=c.copy(); mid=c[0]; P.append(c[1:]); R.append(r[1:])
        else: P.append(c); R.append(r)
        cutp.append(cutp[-1]+len(P[-1])-(1 if len(P)==1 else 0))
    c=np.concatenate(P); r=np.concatenate(R); pre=post=0
    for side,(k,e) in((0,ch[0]),(1,(ch[-1][0],1-ch[-1][1]))):      # a branch of a fork: the last 1.6 cm of the trunk stay as they are, the branch takes up the turn
        if (k,e) not in J or (k,e) in nxt: continue
        p,b=J[k,e]; q=even(catmull(V[p]['pts'],.05)[0],.1); q=q[::-1] if b else q; q=q[1:17]
        if side: c=np.r_[c,q]; r=np.r_[r,np.full(len(q),r[-1])]; post=len(q)
        else: c=np.r_[q[::-1],c]; r=np.r_[np.full(len(q),r[0]),r]; pre=len(q)
    r=np.convolve(np.pad(r,8,'edge'),np.ones(17)/17,'valid'); c0=c.copy(); h=.1; K=ratio(c,r,h); a=K[pre:len(K)-post].max()
    if a<=LIM+.08: continue
    n=len(c); idx=np.arange(n); fix=np.minimum(idx,n-1-idx)
    lim=.62 if ch[0][0]=='asc' else LIM
    for it in range(900):
        K=ratio(c,r,h); K[:pre]=0; K[len(K)-post:]=0; bad=np.nonzero(K>lim)[0]
        if not len(bad): break
        w=np.zeros(n)
        for b in bad[::max(1,len(bad)//40)]: w=np.maximum(w,np.exp(-((idx-b)*h/max(.25,1.3*r[b]))**2))
        w[:pre+1]=0; w[len(w)-post-1:]=0; q=c.copy(); m=max(1,int(np.median(r[bad])*.6/h)); a1=np.maximum(0,idx-m); b1=np.minimum(n-1,idx+m); s=np.minimum(idx-a1,b1-idx); q=(c[idx-s]+c[idx+s])/2; c=c+(q-c)*(w*.45)[:,None]
    c=c[pre:len(c)-post]; c0=c0[pre:len(c0)-post]; r=r[pre:len(r)-post]; mv=np.linalg.norm(c-c0,axis=1); tot+=1; far=max(far,mv.max()); print('+'.join(k for k,_ in ch),'%.2f -> %.2f'%(a,ratio(c,r,h).max()),'moved %.2f'%mv.max(),end=' | ')
    for q,(k,e) in enumerate(ch):
        i0,i1=cutp[q],cutp[q+1]; s=c[i0:i1+1]; rr=r[i0:i1+1]
        if mv[i0:i1+1].max()<.004: continue
        if e: s=s[::-1]
        v=V[k]; o=np.array(v['pts'],float); pl=way(o); I=pick(s); s1=way(s); u=s1[I]/s1[-1]; v['r']=[round(float(x),3) for x in np.interp(u,pl/pl[-1],v['r'])]; v['pts']=[[round(float(x),2) for x in s[i]] for i in I]
print('\n',tot,'chains smoothed, most',round(far,2)); json.dump(D,open(sys.argv[2],'w'),separators=(',',':'),ensure_ascii=False)
