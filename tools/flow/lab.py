import numpy as np,json
from scipy import ndimage as nd
from dom import *
P=np.stack(np.meshgrid(*[LO[a]+(np.arange(N[a])+.5)*h for a in range(3)],indexing='ij'),-1)
f=lambda k:np.array(lm[k])
unit=lambda v:v/np.linalg.norm(v)
def disc(c,n,R,t=.12):
    r=P-c;hh=r@n;rr=np.sqrt(np.maximum((r**2).sum(-1)-hh**2,0));return (np.abs(hh)<t)&(rr<R),hh,rr
nR,nL=unit(f('nR')),unit(f('nL'))
pvN=unit(f('PV')-f('cRV'));avN=unit(f('AVn'))
core=fl&~allv        # chambers only
lab,n=nd.label(core);sz=np.bincount(lab.ravel());print('core comps',[(i,sz[i]*1e-3) for i in np.argsort(-sz)[:8]],{k:lab[idx(lm[k])] for k in['cRA','cRV','cLA','cLV']})
bT,hT,rT=disc(np.array([-2.846,-.814,.678]),unit(np.array([.788,-.279,.548])),2.6);bM,hM,rM=disc(np.array([.44,-.727,-2.511]),unit(np.array([.609,-.308,.731])),2.4)
free=core&~bT&~bM
mk=np.zeros(core.shape,np.int16)
seed={'cRA':1,'cRV':2,'cLA':4,'cLV':5}
def geo(free,seeds,lim=400):
    L=np.zeros(free.shape,np.int16);fr={}
    for v,m in seeds.items():L[m&free]=v
    st=nd.generate_binary_structure(3,1);cur=L.copy()
    for it in range(lim):
        d=nd.grey_dilation(L,footprint=st)
        new=(L==0)&free&(d>0)
        if not new.any():break
        L[new]=d[new]
    return L
S={}
for k,v in seed.items():
    m=np.zeros(core.shape,bool);i=idx(lm[k]);m[i[0]-2:i[0]+3,i[1]-2:i[1]+3,i[2]-2:i[2]+3]=1;S[v]=m
er=free&(nd.distance_transform_edt(core)>2.6)
C0=geo(er,S);print({l:int((C0==l).sum()) for l in(1,2,4,5)})
C=geo(free,{l:C0==l for l in(1,2,4,5)},5)
# the thin discs: by side of plane
r=core&(C==0)&bT;C[r]=np.where(hT[r]>0,2,1);r=core&(C==0)&bM;C[r]=np.where(hM[r]>0,5,4)
v=fl&allv
for k,l in(('cava',1),('pv',4),('pa',3),('aorta',6)):C[v&ves[k]&(C==0)]=l
C[~fl]=0
# fill the leftover joins under the great vessels from the chamber that opens into them
def rad(c,n):
    r=P-np.array(c);n=unit(np.array(n));hh=r@n;return np.sqrt(np.maximum((r**2).sum(-1)-hh**2,0)),hh
ra,ha=rad((-1.258,1.826,.247),(-.087,.988,.125));rp,hp=rad((.86,3.1,2.31),(.239,.969,-.065))
C[fl&(C!=6)&(ra<1.25)&(ha<=0.05)&(ha>-1.0)]=5; C[fl&(ra<1.25)&(ha>0.05)&(ha<.5)]=6
C[fl&(C!=3)&(rp<1.5)&(hp<=0.05)&(hp>-.8)&(C!=5)&(C!=6)]=2; C[fl&(rp<1.5)&(hp>0.05)&(hp<.6)&(C!=6)]=3
print({l:round((C==l).sum()*1e-3,1) for l in range(7)},'unassigned',(fl&(C==0)).sum())
np.savez_compressed('lab.npz',C=C.astype(np.uint8),w=w,pap=g['pap'],LO=LO,N=N)
from PIL import Image
col=np.array([(20,20,20),(90,120,240),(60,200,220),(150,90,240),(240,170,60),(240,80,60),(250,240,90)],np.uint8)
I=col[C];I[w]=(110,60,55);I[g['pap']]=(120,160,60)
ims=[I[:,:,z].transpose(1,0,2)[::-1] for z in range(16,132,8)][:14]
W=np.concatenate([np.concatenate(ims[i:i+7],1) for i in (0,7)],0);Image.fromarray(W).resize((W.shape[1]*2,W.shape[0]*2),0).save('/tmp/h/v.png')
