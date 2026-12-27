import numpy as np,json
import vox
from vox import *
vox.LO=LO=np.array([-6.6,-9.0,-8.0]);vox.N=N=np.array([132,200,140]);h=.1
def solid(V,I):
    r=[np.cumsum(para(V,I,LO,h,N,ax),axis=ax)%2 for ax in range(3)]
    return sum(r)>=2
def idx(p): return tuple(np.round((np.array(p)-LO)/h-0.5).astype(int))
g={}
for id,c,n,V,I,A in M:
    if c in('wall','pap','aorta','cava','pa','pv'):
        s=solid(V,I);g.setdefault(c,np.zeros(tuple(N),bool));g[c]|=s
w=g['wall']
def lum(v,e): 
    d=nd.distance_transform_edt(v);return d>e
ves={k:g[k] for k in('aorta','cava','pa','pv')}
allv=ves['aorta']|ves['cava']|ves['pa']|ves['pv']
ball=nd.generate_binary_structure(3,1)
sol=w|allv
clo=nd.binary_closing(np.pad(sol,6),ball,iterations=4)[6:-6,6:-6,6:-6]|sol
lab,n=nd.label(~clo);out=lab==lab[0,0,0]
inside=~out&~w
# inner lumens; vessel wall of 0.15 cm (veins 0.1) stripped only where the vessel is outside the heart
L=lum(ves['aorta'],1.5)|lum(ves['cava'],1.0)|lum(ves['pa'],1.5)|lum(ves['pv'],0.5)
cav=inside&~nd.binary_dilation(out,ball,iterations=1)
fl=(cav&~allv)|(L&~w)
# joins between vessel lumen and cavity
for k,e in(('aorta',1.5),('cava',1.),('pa',1.5),('pv',.8)):
    near=nd.binary_dilation(cav&~allv,ball,iterations=3); fl|=ves[k]&near&~w&nd.binary_erosion(~out,ball,iterations=2)
fl&=~g['pap']
print('cav',cav.sum()*1e-3,'fl',fl.sum()*1e-3)
lab,n=nd.label(fl)
for k in['cRA','cRV','cLA','cLV','AV','PV']:print(k,lab[idx(lm[k])],(lab==lab[idx(lm[k])]).sum()*1e-3)
np.savez_compressed('dom.npz',fl=fl,w=w,**{k:v for k,v in g.items() if k!='wall'})
from PIL import Image
C=np.zeros(w.shape+(3,),np.uint8)+20;C[w]=(150,60,55);C[g['pap']]=(120,160,60)
rng=np.random.RandomState(1);cols=rng.randint(80,255,(n+1,3));cols[0]=0
sz=np.bincount(lab.ravel())
for i in range(1,n+1):
    if sz[i]>300:C[lab==i]=cols[i]
ims=[C[:,:,z].transpose(1,0,2)[::-1] for z in range(12,136,9)]
W=np.concatenate([np.concatenate(ims[i:i+7],1) for i in (0,7)],0);Image.fromarray(W).resize((W.shape[1]*2,W.shape[0]*2),0).save('/tmp/h/v.png')
