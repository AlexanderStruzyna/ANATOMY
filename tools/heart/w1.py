# the four cavities of the heart, from the wall: fills it into cells, closes its openings with the great vessels; writes cavity.npz
from load import *
from g3 import coverage
import g3, time
from scipy.ndimage import binary_dilation, binary_erosion, label, gaussian_filter
from skimage.measure import marching_cubes
import json
t0=time.time()
def wallmesh():
    m=json.load(open('meta0.json')); b=open('heart0.bin','rb').read(); o=0; P={}
    pad=lambda x:(x+3)//4*4
    for p in m:
        q=np.frombuffer(b,np.uint16,p['v']*3,o).reshape(-1,3); o+=pad(p['v']*6); lo=np.array(p['lo']); hi=np.array(p['hi']); v=lo+q*(hi-lo)/65535
        f=np.frombuffer(b,np.uint32 if p['w'] else np.uint16,p['t']*3,o).reshape(-1,3).astype(np.int64); o+=pad(p['t']*3*(4 if p['w'] else 2)); a=np.frombuffer(b,np.uint8,p['v']*p['a'],o).reshape(-1,p['a']); o+=pad(p['v']*p['a']); P[p['n']]=(v,f,a)
    return P
if __name__=='__main__':
    P=wallmesh(); print({k:len(v[1]) for k,v in P.items() if len(v[1])>3000})
    v,f,a=P['Heart wall (myocardium)']; m=trimesh.Trimesh(v,f,process=True); print('wall closed',m.is_watertight,'pieces',len(m.split(only_watertight=False)),'euler',m.euler_number,'open edges',len(m.edges_unique)-0, (np.unique(m.edges_sorted,axis=0,return_counts=True)[1]==1).sum())
    print(round(time.time()-t0,1))
