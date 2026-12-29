# writes the great vessels as lines into vascular/vessels.json, and hangs everything that branches off them on the new lines
import sys, json, pickle, re, glob, numpy as np
from lib import *
import subprocess
D=json.load(open('/tmp/anatomy-inside/v_before_scan.json')); L=D['v']; V={v['k']:v for v in L}; line,rad,_=pickle.load(open('/tmp/anatomy-inside/scan2.pkl','rb'))
def way(c): return np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
old={k:catmull(V[k]['pts'],.05)[0] for k in V}
def pick(c):   # as few points as keep the curve within 0.012 cm
    n=len(c); I=sorted(set(np.linspace(0,n-1,max(3,int(np.ceil(way(c)[-1]/2.2))+1)).round().astype(int)))
    for _ in range(60):
        q=catmull(c[I],.05)[0]; d=np.linalg.norm(c[:,None]-q[None],axis=2).min(1); i=int(d.argmax())
        if d[i]<.022: break
        j=np.searchsorted(I,i); lo,hi=I[max(0,j-1)],I[min(len(I)-1,j)]; m=i if i not in I else (lo+hi)//2
        if m in I: m=(lo+hi)//2
        if m in I: break
        I=sorted(I+[m])
    return I
new={}
for k,c in line.items():
    s=way(c); I=pick(c); v=V[k]; v['pts']=[[round(float(x),2) for x in c[i]] for i in I]; v['r']=[round(float(rad[k][i]),3) for i in I]; v.pop('mesh',None); new[k]=catmull(v['pts'],.02)[0]
print('points',sum(len(V[k]['pts']) for k in line))
# the new place on the parent of everything that hangs on a changed vessel
chg=[]; allnew={k:(new[k] if k in new else old[k]) for k in V}
for v in L:
    p=v.get('parent')
    if p not in new: continue
    out=v['kind']=='a' or v['k'] in('rpv','lpv'); q=np.array(v['pts'][0 if out else -1]); c=new[p]; d=np.linalg.norm(c-q,axis=1); i=int(d.argmin()); s=way(c); tp=s[i]/s[-1]; r=rad[p][min(len(rad[p])-1,int(round(tp*(len(rad[p])-1))))]
    chg.append((v['k'],p,v['tp'],round(float(tp),3),round(float(d[i]),2),round(float(r),2))); v['tp']=round(float(tp),3)
# what began below the new end of a trunk: the last lumbar arteries and the median sacral artery leave just above the fork, the vertebral and internal thoracic veins end a little below the meeting of jugular and subclavian vein
def pt(k,u): c=new[k]; s=way(c); return np.array([np.interp(u*s[-1],s,c[:,i]) for i in range(3)])
def tan(k,u): a,b=pt(k,max(0,u-.02)),pt(k,min(1,u+.02)); return (b-a)/np.linalg.norm(b-a)
for k,u in(('luma4_R',.95),('luma4_L',.95),('msa',.965)):
    v=V[k]; o=pt('desc',u); q=[np.array(x) for x in v['pts']]; keep=[x for x in q if np.linalg.norm(x-old['desc'][-1])>1.2] ; r=v['r'][-len(keep):]; v['pts']=[[round(float(y),2) for y in x] for x in [o]+keep]; v['r']=[v['r'][0]]+r; v['tp']=u; print(k,q[0].round(1),'->',o.round(1),'next',keep[0].round(1),'of',len(q),'kept',len(keep))
for k,p,u in(('vertv_R','bcv_R',.3),('itv_R','bcv_R',.42),('vertv_L','bcv_L',.3),('itv_L','bcv_L',.4)):
    v=V[k]; o=pt(p,u); q=[np.array(x) for x in v['pts']]; n=len(q)
    if k[:3]=='itv': q=[x for x in q if x[1]<133.4]
    while len(q)>2 and np.linalg.norm(q[-1]-o)<.7: q.pop()
    v['r']=v['r'][:len(q)]+[v['r'][-1]]; v['pts']=[[round(float(y),2) for y in x] for x in q+[o]]; v['tp']=u; print(k,'last',q[-1].round(1),'->',o.round(1),n,len(q)+1)
# the common interosseous artery ran up and outward and its two branches came back: now it runs down to the upper edge of the membrane, where they part
for S,m in(('R',-1),('L',1)):
    A_,B_,C_=V['cint_'+S],V['aint_'+S],V['pint_'+S]; u=old['uln_'+S]; o=u[int(round(.128*(len(u)-1)))]; f=np.array([m*22.42,100.25,7.72]); P3=lambda q: [[round(float(y),2) for y in x] for x in q]; r=lambda v,n: [v['r'][0]]+[round(float(x),3) for x in np.linspace(v['r'][0],v['r'][-1],n-1)]
    A_['pts']=P3([o,o*.5+f*.5+np.array([0,.12,.05]),f]); A_['r']=[.085,.08,.075]; A_['tp']=.128
    q=[f,np.array([m*22.66,99.25,7.5])]+[np.array(x) for x in B_['pts'] if x[1]<98.6]; B_['r']=r(B_,len(q)); B_['pts']=P3(q); B_['tp']=1.0; B_['e']=2
    q=[f,np.array([m*22.52,99.95,7.05])]+[np.array(x) for x in C_['pts'] if x[1]<99.5]; C_['r']=r(C_,len(q)); C_['pts']=P3(q); C_['tp']=1.0; C_['e']=2
bad=[c for c in chg if c[4]>c[5]]; print(len(chg),'children; start outside the parent:',bad)
print([c for c in chg if abs(c[2]-c[3])>.06])
json.dump(D,open('/tmp/anatomy-inside/v_after_scan.json','w'),separators=(',',':'),ensure_ascii=False)
# places named by fraction on vessels that changed their length: old fraction -> new fraction
def conv(k,u): c=old[k]; s=way(c); p=np.array([np.interp(u*s[-1],s,c[:,i]) for i in range(3)]); n=new[k]; t=way(n); return round(float(t[np.linalg.norm(n-p,axis=1).argmin()]/t[-1]),3)
pickle.dump({k:[conv(k,u/200) for u in range(201)] for k in new},open('/tmp/anatomy-inside/conv.pkl','wb'))
print({k:(conv(k,.1),conv(k,.5),conv(k,.88)) for k in('desc','ivc','bct','svc','celiac','cia_R','cia_L','bcv_R','civ_L','asc','arch')})
