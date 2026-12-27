# The inside of the aortic root, measured on the model: radius at 24 angles and 19 heights. core.js hangs the three cusps on it.
import numpy as np,json
from scipy.ndimage import median_filter,gaussian_filter
from vox import M,lm
W=[m for m in M if m[1] in('wall','aorta')]
n=np.array(lm['AVn']);n/=np.linalg.norm(n);u=np.cross([1,0,0],n);u/=np.linalg.norm(u);w=np.cross(n,u)
c=np.array(lm['AV'])-.28*u+.48*w
T=np.concatenate([m[3][m[4]] for m in W]);T=T[np.linalg.norm(T.mean(1)-c,axis=1)<4];e1=T[:,1]-T[:,0];e2=T[:,2]-T[:,0]
def ray(o,d):
    p=np.cross(d,e2);det=(e1*p).sum(1);det[abs(det)<1e-12]=1e-12;s=o-T[:,0];a=(s*p).sum(1)/det;q=np.cross(s,e1);b=(q@d)/det;t=(e2*q).sum(1)/det
    ok=(a>=0)&(b>=0)&(a+b<=1)&(t>1e-3);return t[ok].min() if ok.any() else 1.7
H=np.arange(.45,2.41,.15);A=np.arange(24)*np.pi/12
R=np.array([[ray(c+n*h,np.cos(a)*u+np.sin(a)*w) for a in A] for h in H])
R=np.pad(np.clip(R,.9,1.7),((0,0),(6,6)),mode='wrap');R=gaussian_filter(median_filter(R,(3,3)),(.6,.8),mode='nearest')[:,6:-6]
p='/home/user/anatomy/heart/lmk.json';L=json.load(open(p));L['root']={'c':c.round(3).tolist(),'h0':.45,'dh':.15,'r':R.round(2).tolist()};json.dump(L,open(p,'w'))
print(R[::3,::3].round(2))
