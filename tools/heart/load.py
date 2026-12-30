import numpy as np, trimesh, json
import os
REPO=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))      # the repository; everything else is read from and written to the folder the script is started in
D=os.environ['BODYPARTS3D'].rstrip('/')+'/'
C=np.array([20.,-122.,1237.])
def tr(v): v=np.asarray(v)-C; return np.stack([v[:,0],v[:,2],-v[:,1]],1)*0.1
def mesh(i):
    m=trimesh.load(D+i+'.stl',process=True); m.vertices=tr(m.vertices); return m
COR=dict(lm='FMA4685',lad='FMA3862nsn',lcx='FMA3895',lsep='FMA71670',rca='FMA3802',am='FMA3818',pda='FMA3840nsn',pl='FMA76994',rsep='FMA71669')
VEIN=dict(cs='FMA4706',gcv='FMA4707',mcv='FMA4713',pvl='FMA76751',acv='FMA71567')
