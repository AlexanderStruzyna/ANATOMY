# the wall with fat in its grooves: how thick the fat is at every point of the outside, and the surface raised by it
from b1 import *
from noise import *
import scipy.sparse as sp, time
J=json.load(open('ves.json')); n=len(V); ch=W['a'][:,0]; te=W['a'][:,1]; ao=W['a'][:,3]
E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel()
avg=lambda x:(A@x)/(dg if x.ndim==1 else dg[:,None])
# dense points along every vessel: place, radius, how far along (0 root .. 1 tip)
Q=[];QR=[];QU=[];QG=[];BY={v['k']:v for v in J}
def dense(v):
    p=np.array(v['pts']); r=np.array(v['r']); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; s=np.arange(0,l[-1],0.05); return np.stack([np.interp(s,l,p[:,k]) for k in range(3)],1),np.interp(s,l,r),s,l[-1]
# fat along each: half width and thickness (cm) at the root and at the tip
def fatOf(v,s,L):
    k=v['k']; u=s/L; lin=lambda a,b:a+(b-a)*u
    if k=='rca0': return 0*s+0.78,np.where(s<14.5,0.15,0.09)
    if k in('lcx0','cs0','lm0'): return 0*s+0.70,0*s+0.14
    if k=='san0': return lin(0.26,0.12),lin(0.045,0.012)
    if k=='gcv0': return np.where(s<8,0.70,np.interp(s,[8,17],[0.72,0.34])),np.where(s<8,0.14,np.interp(s,[8,17],[0.135,0.05]))
    if k=='lad0': return lin(0.72,0.34),lin(0.135,0.05)
    if k in('pda0','mcv0'): return lin(0.66,0.34),lin(0.12,0.045)
    if k=='am0' or k=='acv0': return lin(0.62,0.30),lin(0.115,0.045)
    if k in('am10','am20','am30','acv1','acv3'): return lin(0.42,0.2),lin(0.07,0.025)
    if k in('D1','D2','om00','OM1','pl0','pvl0','pvl1','pvl10') or v['part'] in('OM1',) and L>4: return lin(0.40,0.18),lin(0.065,0.022)
    return lin(0.24,0.12),lin(0.034,0.012)
FW=[];FT=[]
for v in J:
    if v['part'] in('lsep','rsep'): continue
    p,r,s,L=dense(v); w,t=fatOf(v,s,L); Q.append(p);QR.append(r);FW.append(w);FT.append(t)
Q=np.vstack(Q);QR=np.concatenate(QR);FW=np.concatenate(FW);FT=np.concatenate(FT); TQ=cKDTree(Q); print('points along the vessels',len(Q))
o=np.where(out)[0]; Fo=np.zeros(len(o)); lift=np.zeros(len(o)); s_,nq=TO.query(Q,k=8); 
# height of each middle line over the wall as it is
w=np.exp(-(s_/0.12)**2)+1e-6; w/=w.sum(1,keepdims=True); sp0=(V[o][nq]*w[...,None]).sum(1); nn=(N[o][nq]*w[...,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); H=np.einsum('ij,ij->i',Q-sp0,nn); H=np.where(H<-0.4,-9,H)+0.62*QR
D,I=TQ.query(V[o],k=40,distance_upper_bound=2.2); ok=np.isfinite(D); I=np.where(ok,I,0); D=np.where(ok,D,9)
face=np.einsum('ijk,ik->ij',Q[I]-V[o][:,None],N[o])          # how high the vessel stands over this point: it must be on the same side of the wall
low=np.where((ch[o]==0)|(ch[o]==2),-0.10,-0.45)[:,None]      # an auricle lying over a groove is not covered with the fat below it
Fo=(FT[I]*np.exp(-(D/FW[I])**2.4)*(face<0.45)*(face>low)).max(1)
# wide bands are not reached by 40 nearest points of a dense net: again with a thin net
sub=np.arange(0,len(Q),6); T2=cKDTree(Q[sub]); D2,I2=T2.query(V[o],k=60,distance_upper_bound=2.2); k2=np.isfinite(D2); I2=sub[np.where(k2,I2,0)]; D2=np.where(k2,D2,9); f2=np.einsum('ijk,ik->ij',Q[I2]-V[o][:,None],N[o]); Fo=np.maximum(Fo,(FT[I2]*np.exp(-(D2/FW[I2])**2.4)*(f2<0.5)*(f2>low)).max(1))
lift=(np.maximum(H[I],0)*np.exp(-(D/(2.3*QR[I]+0.10))**2)*(np.abs(face)<0.35)).max(1)
# around the roots of the great vessels, between them and on the outflow of the right ventricle
G=np.vstack([parts['Pulmonary valve']['v'],np.array([S_ for S_ in parts['Ascending aorta']['v'] if S_[1]<3.6])]); dg_=cKDTree(G).query(V[o])[0]; Fo=np.maximum(Fo,0.075*np.exp(-(np.maximum(dg_-0.25,0)/0.75)**2)*(ch[o]!=0)*(ch[o]!=2))
P=V[o]; big=fbm(P*0.55+3.1,2); mid=fbm(P*1.5+7.7,2)
rv=(ch[o]==1); lv=(ch[o]==3)
film=np.where(rv,0.011,np.where(lv,0.004,0.003))*np.clip((big-0.40)*3.2,0,1.5)            # the right ventricle carries more fat between its vessels
# fat goes with the vessels: also along the finer ones of the net
import os,pickle
if os.path.exists('net.pkl'):
    NT=pickle.load(open('net.pkl','rb')); q=np.vstack([a for k,a,b in NT]); qr=np.concatenate([b for k,a,b in NT]); sel=qr>0.0125; d_,i_=cKDTree(q[sel]).query(P,k=6); rr=qr[sel][i_]
    Fo+=((0.004+1.05*(rr-0.0125))*np.exp(-(d_/(0.10+3.5*(rr-0.0125)))**2)).max(1)*np.where(rv|lv,1,0.5)*np.where(rv,0.95,0.75)
Fo=Fo*np.clip(0.62+0.76*mid,0.45,1.3)+film
atr=(ch[o]==0)|(ch[o]==2); Fo[atr]*=0.75
full=np.zeros(n); full[o]=Fo
for _ in range(2): full=np.where(out,0.5*full+0.5*avg(full),0)
L_=np.zeros(n); L_[o]=np.maximum(lift*np.where(atr,0.45,1),0)
for _ in range(2): L_=np.where(out,0.4*L_+0.6*avg(L_),0)
# grooves are filled up: a point that lies lower than its neighbors rises to them, where there is fat
P=V.copy(); fw=np.clip(full/0.09,0,1); 
for _ in range(40):
    d=np.einsum('ij,ij->i',avg(P)-P,N); P+=N*(np.clip(d,0,0.03)*fw*0.7*out)[:,None]
fill=np.einsum('ij,ij->i',P-V,N); print('filled up: mean %.3f, 95%% %.3f, most %.3f'%(fill[o].mean(),np.percentile(fill[o],95),fill.max()))
fill=np.minimum(fill,0.22); add=np.minimum(np.maximum(L_, fill+0.55*full),0.26); add=np.where(out,add,0)
cap=np.full(n,9.); lat=np.sqrt(np.maximum(D**2-face**2,0)); big_=np.minimum(QR[I]/0.07,1); cp=np.where((np.abs(face)<0.5)&(H[I]>-5),H[I]+np.maximum(lat-QR[I]*0.9,0)*0.42+0.05*(1-big_),9.); cap[o]=np.maximum(cp.min(1),0); add=np.minimum(add,cap)
# no point is pushed through the wall of a neighboring part (auricle over the groove): at most 0.45 of the free way
m=trimesh.Trimesh(V,F,process=False)
idx=np.where(add>0.02)[0]
try:
    R_=m.ray.intersects_location(V[idx]+N[idx]*0.01,N[idx],multiple_hits=False); lim=np.full(len(idx),9.); lim[R_[1]]=np.linalg.norm(R_[0]-V[idx[R_[1]]],axis=1); print('held back',(lim*0.45<add[idx]).sum()); add[idx]=np.minimum(add[idx],lim*0.45)
except Exception as e: print('no rays',e)
for _ in range(2): add=np.where(out,0.5*add+0.5*avg(add),0)
NP=V+N*add[:,None]
np.savez('wall.npz',V=NP,V0=V,F=F,out=out,ch=ch,te=te,ao=ao,fat=np.maximum(full,0.0),add=add)
print('fat thicker than 0.02:',(full[o]>0.02).mean().round(2),'0.05:',(full[o]>0.05).mean().round(2),'0.1:',(full[o]>0.1).mean().round(2),'raised by',np.percentile(add[o],[50,90,99]).round(3))
