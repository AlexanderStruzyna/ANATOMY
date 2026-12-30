# light in the grooves, how high each vessel stands over the fat, and everything back into heart.bin
from b1 import *
import time, sys
from scipy.ndimage import gaussian_filter1d
Z=np.load('wall.npz'); NP=Z['V']; add=Z['add']; fat=Z['fat']; F=Z['F']; chw=Z['ch']; te=Z['te']; ao0=Z['ao']
wm=trimesh.Trimesh(NP,F,process=False); WN=np.asarray(wm.vertex_normals); o=np.where(out)[0]
import pickle
GP={g:pickle.load(open(f'shell_{g}.pkl','rb')) for g in 'AVI'}; gv=np.vstack([GP[g][0][np.unique(GP[g][1][GP[g][2]==0])] for g in 'AVI']+[(lambda q:q[0][np.unique(q[1][q[2]==0])])(pickle.load(open(f'shell_{g}.pkl','rb'))) for g in('pa',)]+[parts['Pulmonary valve']['v']])
import scipy.sparse as sp
E_=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); mix_=out[E_[:,0]]!=out[E_[:,1]]; rim=np.unique(E_[mix_]); TV=cKDTree(gv); dr,ir=TV.query(NP[rim]); rim=rim[dr<0.6]; print('points of the rims',len(rim))
dn,iv=cKDTree(NP[rim]).query(NP); near=np.where(dn<0.6)[0]; dv,jv=TV.query(NP[near],k=6); w=np.exp(-(dv/0.12)**2)+1e-9; w/=w.sum(1,keepdims=True); tgt=(gv[jv]*w[...,None]).sum(1); step=(tgt-NP[near]); L_=np.linalg.norm(step,axis=1)+1e-9; mv=np.clip(L_-0.08,0,0.45)*np.exp(-(dn[near]/0.22)**2)*np.clip((0.95-L_)/0.2,0,1); NP=NP.copy(); NP[near]+=step/L_[:,None]*mv[:,None]; print('rims moved to the vessels: mean %.3f most %.3f'%(mv.mean(),mv.max())); wm=trimesh.Trimesh(NP,F,process=False); WN=np.asarray(wm.vertex_normals)
tj=json.load(open('tubes.json')); tb=open('tubes.bin','rb').read(); tubes={}
for t in tj:
    a=t['off']; v=t['v']; pos=np.frombuffer(tb,np.float32,v*3,a).reshape(-1,3); a+=v*12; nor=np.frombuffer(tb,np.float32,v*3,a).reshape(-1,3); a+=v*12; ctr=np.frombuffer(tb,np.float32,v*3,a).reshape(-1,3); a+=v*12; idx=np.frombuffer(tb,np.uint32,t['t']*3,a).reshape(-1,3).astype(np.int64); tubes[t['k']]=dict(v=pos.astype(float),n=nor.astype(float),c=ctr.astype(float),f=idx)
# height over the raised surface: from the nearest triangles
T3=cKDTree(NP[o])
def height(P):
    d,i=T3.query(P,k=6); w=np.exp(-(d/0.07)**2)+1e-9; w/=w.sum(1,keepdims=True); s=(NP[o][i]*w[...,None]).sum(1); n=(WN[o][i]*w[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; return np.einsum('ij,ij->i',P-s,n),i[:,0]
# how much of the sky a point sees: density of the surrounding surface
rng=np.random.default_rng(1); cl=[]
def sample(v,f):
    a=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1)/2; k=max(400,int(a.sum()*60)); t=rng.choice(len(f),k,p=a/a.sum()); r=rng.random((k,2)); s=np.sqrt(r[:,:1]); return v[f[t,0]]*(1-s)+v[f[t,1]]*s*(1-r[:,1:])+v[f[t,2]]*s*r[:,1:]
for n_,p in parts.items():
    if p['p']['c'] in('valve','pap','aorta','cava','pa','pv'): cl.append(sample(p['v'],p['f']))
cl.append(sample(NP,F)); C_=np.vstack(cl); TC=cKDTree(C_); R=0.7
def occ(v,n):
    r=np.zeros(len(v))
    for i in range(0,len(v),8000):
        q=v[i:i+8000]; d,ix=TC.query(q+n[i:i+8000]*0.05,k=110,distance_upper_bound=R,workers=4); ok=np.isfinite(d); ix=np.where(ok,ix,0); u=C_[ix]-q[:,None]; l=np.linalg.norm(u,axis=2)+1e-6; c=np.einsum('ijk,ik->ij',u,n[i:i+8000])/l; r[i:i+8000]=(ok*(c>0.25)*(1-l/R)).sum(1)
    return r
# the inside: only what is close by takes light away (clefts between the muscle ridges); each point knows the chamber it faces
TR={}
for g_ in('lv','rv','ra'): TR.update(pickle.load(open(f'trab_{g_}.pkl','rb')))
import trab as TB
inn=np.where(~out)[0]; good=TB.lab[inn]>=0; chw=chw.copy(); chw[inn[good]]=TB.lab[inn][good]
oi_=np.where(out)[0]; d_,k_o=TB.T.query(NP[oi_]-WN[oi_]*0.2,workers=4); ok_=d_<2.6; chw[oi_[ok_]]=TB.cc[k_o[ok_]]        # outside: the chamber that lies nearest under it
G_=sp.coo_matrix((np.ones(len(E_)*2),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),shape=(len(NP),)*2).tocsr(); G_.data[:]=1
B_=np.eye(4)[chw]
for _ in range(14): B_=0.3*B_+0.7*(G_@B_)/np.maximum(np.asarray(G_.sum(1)),1)
print('chamber labels changed by smoothing',int((B_.argmax(1)!=chw).sum())); chw=np.where(out,B_.argmax(1),chw)
def sampleN(v,f,dens):
    a=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1)/2; k=int(a.sum()*dens); t=rng.choice(len(f),k,p=a/a.sum()); r=rng.random((k,2)); s=np.sqrt(r[:,:1]); return v[f[t,0]]*(1-s)+v[f[t,1]]*s*(1-r[:,1:])+v[f[t,2]]*s*r[:,1:]
fin=F[~out[F].any(1)]; Ci=np.vstack([sampleN(NP,fin,160)]+[sampleN(v,f,160) for v,f,_ in TR.values()]); Ti=cKDTree(Ci)
def occIn(v,n,R=0.42):
    r=np.zeros(len(v))
    for i in range(0,len(v),8000):
        q=v[i:i+8000]; d,ix=Ti.query(q+n[i:i+8000]*0.035,k=90,distance_upper_bound=R,workers=4); ok=np.isfinite(d); ix=np.where(ok,ix,0); u=Ci[ix]-q[:,None]; l=np.linalg.norm(u,axis=2)+1e-6; c=np.einsum('ijk,ik->ij',u,n[i:i+8000])/l; r[i:i+8000]=(ok*np.clip((c-0.15)/0.4,0,1)*(1-l/R)).sum(1)
    return np.clip(1-0.9*np.clip(r/16,0,1)**0.8,0.08,1)*255
t0=time.time(); ow=occ(NP[o],WN[o]); k=np.quantile(ow,0.97)+1e-6; aow=ao0.astype(float).copy(); new=255*(1-0.85*np.clip(ow/k,0,1)**0.8); print('light',round(time.time()-t0,1),'s; old and new on the outside',ao0[o].mean().round(),new.mean().round())
aow[o]=new; ain=occIn(NP[inn],WN[inn]); aow[inn]=ain; print('light inside',np.percentile(ain,[5,25,50,75,95]).round().tolist())
# a vessel shades the fat beside it
from scipy.spatial import cKDTree as KD
allv=np.vstack([t['v'] for kk,t in tubes.items() if kk not in('lsep','rsep')]); 
def oct(n):
    n=n/(np.abs(n).sum(1,keepdims=True)+1e-9); x,y,z=n.T; s=lambda a:np.where(a>=0,1.,-1.); ox=np.where(z>=0,x,(1-np.abs(y))*s(x)); oy=np.where(z>=0,y,(1-np.abs(x))*s(y)); return np.stack([np.round(ox*127)+128,np.round(oy*127)+128],1).clip(0,255).astype(np.uint8)
NAME=dict(lm=('FMA4685','Left main coronary artery','cor'),lad=('FMA3862nsn','Left anterior descending artery (LAD)','cor'),lcx=('FMA3895','Circumflex artery (LCx)','cor'),lsep=('FMA71670','LAD septal branches','cor'),rca=('FMA3802','Right coronary artery (RCA)','cor'),
 am=('FMA3818','Acute marginal branches (RCA)','cor'),pda=('FMA3840nsn','Posterior descending artery (PDA)','cor'),pl=('FMA76994','Posterolateral branch (RCA)','cor'),rsep=('FMA71669','RCA septal branches','cor'),
 D1=('D1','First diagonal branch (D1) of the LAD','cor'),D2=('D2','Second diagonal branch (D2) of the LAD','cor'),OM1=('OM1','First obtuse marginal branch (OM1) of the circumflex','cor'),OM2=('OM2','Second obtuse marginal branch (OM2)','cor'),CON=('CONUS','Conus (infundibular) branch','cor'),SAN=('SANA','Sinoatrial (SA) nodal artery','cor'),
 cs=('FMA4706','Coronary sinus','vein'),gcv=('FMA4707','Great cardiac vein','vein'),mcv=('FMA4713','Middle cardiac vein','vein'),pvl=('FMA76751','Posterior veins of LV','vein'),acv=('FMA71567','Anterior cardiac veins','vein'))
meta2=[];bufs=[]
def pad(b): return b+b'\0'*((-len(b))%4)
def emit(id_,name,cat,v,f,at):
    lo,hi=v.min(0),v.max(0); s=(hi-lo)/65535; q=np.round((v-lo)/np.where(s>0,s,1)).astype(np.uint16); wide=len(v)>65535
    bufs.append(pad(q.tobytes())); bufs.append(pad(f.astype(np.uint32 if wide else np.uint16).tobytes())); bufs.append(pad(at.astype(np.uint8).tobytes()))
    meta2.append(dict(id=id_,n=name,c=cat,v=len(v),t=len(f),w=int(wide),lo=[round(float(x),4) for x in lo],hi=[round(float(x),4) for x in hi],a=int(at.shape[1])))
def tubePart(k):
    t=tubes[k]; id_,n_,c_=NAME[k]; h,i=height(t['v']); oc=occ(t['v'],t['n']) if len(t['v']) else 0; a=255*(1-0.85*np.clip(oc/k_,0,1)**0.8)
    u=(np.arange(len(t['v']))*0).astype(np.uint8); hh=np.clip((h+0.1)/0.4,0,1)*255                     # -0.1 .. 0.3 cm
    f3=np.clip(fat[o][i]/0.2,0,1)*255; f3=np.where(f3<3.5,0,f3)          # 1 to 3 would be read as the territory of an artery by the beating shader
    emit(id_,n_,c_,t['v'],t['f'],np.column_stack([u,f3,hh,a,oct(t['n'])]))
    return h
# ---- the great vessels (g3 to g5): one smooth wall each, fat at their roots, a visible wall at every cut end
from g4 import normals
import fast_simplification as fs
LAB=dict(asc='Ascending aorta',arch='Aortic arch',desc='Descending aorta',bca='Brachiocephalic artery',rcca='Right common carotid artery',rsca='Right subclavian artery',lcca='Left common carotid artery',lsca='Left subclavian artery',svc='Superior vena cava',ivc='Inferior vena cava',
 rbcv='Right brachiocephalic vein',lbcv='Left brachiocephalic vein',rscv='Right subclavian vein',lscv='Left subclavian vein',rijv='Right internal jugular vein',lijv='Left internal jugular vein'); GREAT={}
def great(v,f,fl,pl,names,thick,collar):
    V_,g,n,u=normals(v,f,fl); wall_=u==0; d,i=T3.query(V_)
    if 'Descending aorta' in names:      # only the root lies under the skin of the heart, the aorta behind it does not
        far=np.zeros(len(V_),bool); far[np.unique(g[np.isin(pl,[names.index(x) for x in names if x!='Ascending aorta'])])]=True; d=np.where(far,9.,d)
    from noise import fbm
    h=np.maximum(d-0.05,0); t=thick*np.clip(np.exp(-(h/0.8)**2)+1.5*(fbm(V_*0.9+5,3)-0.5)*np.exp(-(h/1.6)**2),0,1.2)*wall_; hh_,_=height(V_); under=np.clip((0.03-hh_)/0.06,0,1)*(d<0.9)          # what lies under the heart's skin draws back, what stands out of it gets a collar of fat that closes the gap
    up=(collar*np.exp(-(h/0.5)**2)*(1-under)-0.035*under)*wall_; V2=V_+n*up[:,None]
    oc_=occ(V2,n); a=255*(1-0.85*np.clip(oc_/k_,0,1)**0.8)
    z_=np.zeros(len(V_))
    if (u>0).any():
        e=V_[u==1]; dd=cKDTree(e).query(V_[u>1])[0]; a[u==1]=np.maximum(a[u==1],215); z_[u>1]=a[u>1]; a[u>1]=255*np.exp(-np.maximum(dd-0.02,0)/0.75)       # how far light falls into an open end; z: the same place once the heart is cut open
    f3=np.clip(t/0.2,0,1)*255; f3=np.where(f3<3.5,0,f3); at=np.column_stack([np.array([0,128,255,255])[u],f3,z_,a,oct(n)]).astype(np.uint8)
    for j,nm in enumerate(names):
        w=np.unique(g[pl==j]); m=np.full(len(V2),-1); m[w]=np.arange(len(w)); GREAT[nm]=(V2[w],m[g[pl==j]],at[w])
k_=k
for g_ in 'AVI': v,f,fl,pl,ks=GP[g_]; great(v,f,fl,pl,[LAB[x] for x in ks],0.13 if g_=='A' else 0.012,0.13 if g_=='A' else 0.05)
for g_,nm,tk,cl,tg in(('pa','Pulmonary trunk and arteries',0.13,0.13,26000),('pv','Pulmonary veins',0.02,0.05,20000)):
    v,f,fl,v2,f2=pickle.load(open(f'shell_{g_}.pkl','rb')); great(v,f,fl,np.zeros(len(f),int),[nm],tk,cl); v2,f2=fs.simplify(v2.astype(np.float32),f2.astype(np.int32),target_reduction=1-tg/len(f2)); GREAT[nm+' (in the lungs)']=(v2.astype(float),f2.astype(np.int64),np.full((len(v2),1),255,np.uint8))
print('great vessels',{k:len(v[1]) for k,v in GREAT.items()})
order=[p['n'] for p in meta]; done=set(); hs={}
fatb=np.round(np.clip(fat/0.2,0,1)*255); 
def emitTR(id_,nm):
    v,f,w=TR[nm]; m_=trimesh.Trimesh(v,f,process=False); emit(id_,nm,'pap',v,f,np.column_stack([np.clip(w,0,1)*255,0*w,0*w+(255 if id_=='PECT' else 0),occIn(v,np.asarray(m_.vertex_normals))]))
for p in meta:
    q=parts[p['n']] if p['n'] in parts else None
    if p['n'] in('Mitral valve','Tricuspid valve','Pulmonary valve'): continue        # grown in the page (valves3d.js)
    if p['n']=='Heart wall (myocardium)': emit(p['id'],p['n'],p['c'],NP,F,np.column_stack([chw,te,fatb,aow])); continue
    kk=[a for a,b in NAME.items() if b[1]==p['n']]
    if kk:
        hs[kk[0]]=tubePart(kk[0])
        if kk[0]=='lad': [tubePart(x) for x in('D1','D2')]
        if kk[0]=='lcx': [tubePart(x) for x in('OM1','OM2')]
        if kk[0]=='rca': [tubePart(x) for x in('CON','SAN') if x in tubes]
        continue
    if p['n'] in TR:
        emitTR(p['id'],p['n'])
        if p['id']=='FMA9352nsn': [emitTR(a_,b_) for a_,b_ in(('TRABLV','Trabeculae carneae (left ventricle)'),('TRABRV','Trabeculae carneae (right ventricle)'),('PECT','Pectinate muscles (right atrium)'))]
        continue
    if p['n'] in GREAT: emit(p['id'],p['n'],p['c'],*GREAT[p['n']])
    else: emit(p['id'],p['n'],p['c'],q['v'],q['f'],q['a'])
    if p['n']=='Left subclavian vein':
        for i_,n_ in(('FMA4754','Right internal jugular vein'),('FMA4762','Left internal jugular vein')): emit(i_,n_,'cava',*GREAT[n_])
print({k:np.round(np.percentile(v,[5,50,95]),3).tolist() for k,v in hs.items()})
b=b''.join(bufs); open('heart0.bin','wb').write(b); json.dump(meta2,open('meta0.json','w')); print(len(meta2),'parts',len(b),'bytes')
