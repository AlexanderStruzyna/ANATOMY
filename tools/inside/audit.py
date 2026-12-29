# audit.py V|N : every path of the written file against skin, bones and its parent
import sys; import fit; from fit import *
sim=sys.argv[1]; fit.init(); S,O=fit.S,fit.O; J=json.load(open(REPO+('vascular/vessels.json' if sim=='V' else 'nervous-system/nerves.json'))); L=J['v' if sim=='V' else 'nerves']; K={d['k']:d for d in L}
C={k:catmull(d['pts'],.12)[0] for k,d in K.items() if 'mesh' not in d}; ks=list(C); a=np.concatenate([C[k] for k in ks]); q=np.r_[0,np.cumsum([len(C[k]) for k in ks])]; dep=fit.Fields().skin(a)[0]; bd=near(O,a)[0]; out=[]; bo=[]; sh=[]; gp=[]
for i,k in enumerate(ks):
    d=K[k]; x=C[k]; r=np.atleast_1d(np.array(d['r'],float)); rr=np.interp(np.linspace(0,1,len(x)),np.linspace(0,1,len(r)),r) if len(r)>1 else np.full(len(x),r[0]); rr=bold(rr) if sim=='V' else rr; z=slice(q[i],q[i+1])
    out.append((round(float((dep[z]-rr).min()),2),k)); m=bd[z]-rr; bo.append((round(float((m<-.12).mean()),2),round(float(m.min()),2),k)); y=even(x,.25); t=np.diff(y,axis=0); t/=np.maximum(np.linalg.norm(t,axis=1),1e-9)[:,None]; ang=np.degrees(np.arccos(np.clip((t[1:]*t[:-1]).sum(1),-1,1))) if len(t)>1 else np.zeros(1); sh.append((round(float(ang.max())),k,[round(float(c),1) for c in y[int(ang.argmax())+1]] if len(t)>1 else 0))
    p=d.get('parent' if sim=='V' else 'par'); p=next((t for t in (p,(p or '')+k[-2:]) if t in C),None)
    if p: g=min(np.linalg.norm(C[p]-x[0],axis=1).min(),np.linalg.norm(C[p]-x[-1],axis=1).min()); gp.append((round(float(g),2),k,p))
out.sort(); print(len(ks),'paths; outside the skin:',sum(o[0]<0 for o in out),out[:26]); bo.sort(reverse=True); print('through bone (share, deepest):',[b for b in bo[:26]]); sh.sort(key=lambda a:-a[0]); print('sharpest bend in 0.5 cm:',sh[:34]); gp.sort(reverse=True); print('not touching the parent:',[g for g in gp if g[0]>.25][:30])
