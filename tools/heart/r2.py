# the root of the lung artery, measured around its axis (r3.py prints the numbers for ROOTS.pulmonary in heart/valves3d.js)
from w1 import *
import pickle
c=np.array([0.684,2.718,2.203]); n=np.array([0.32167546,0.94675485,0.01342234]); n/=np.linalg.norm(n); u=np.cross([1.,0,0],n); u/=np.linalg.norm(u); w=np.cross(n,u)
S=pickle.load(open('shell_pa.pkl','rb')); m2=trimesh.Trimesh(S[0],S[1],process=False); P=wallmesh(); v,f,a=P['Heart wall (myocardium)']; m=trimesh.Trimesh(v,f,process=False)
th=np.arange(24)/24*2*np.pi; H=np.arange(-1.6,1.8,0.2)
def prof(mm,c,n,u,w):
    O=np.array([c+n*h for h in H for t in th]); D=np.array([u*np.cos(t)+w*np.sin(t) for h in H for t in th]); loc,ri,_=mm.ray.intersects_location(O,D,multiple_hits=False); R=np.full(len(O),9.); R[ri]=np.linalg.norm(loc-O[ri],axis=1); return R.reshape(len(H),24)
for nm,mm in(('lining of the lung artery',m2),('wall',m)):
    R=prof(mm,c,n,u,w); print(nm)
    for h,r in zip(H,R): print('%5.1f'%h,' '.join('%4.2f'%x if x<4 else ' -- ' for x in r))
print('u',u,'w',w); q,_,_=P['Pulmonary valve']; h=(q-c)@n; r=np.linalg.norm(q-c-np.outer(h,n),axis=1); print('scan valve height',np.percentile(h,[0,5,50,95,100]).round(2),'radius',np.percentile(r,[0,5,50,95,100]).round(2))
