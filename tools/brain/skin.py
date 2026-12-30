# the outline of each half and of the cerebellum (grooves closed over) as a coarse distance field: brain-sim/brainskin.bin
# uint8 grids, step S, value = (distance + 1.2 cm) / 0.0085; the simulator takes the direction of the wet film and the depth of a groove from it
import sys,gzip; sys.path.insert(0,'/tmp/q/br')
from vox import *
S=.35; Z=np.load('/tmp/q/br/f.npz'); X=LO[0]+H*(np.arange(N[0])+.5); out=[]; head=[]
for nm,m,r in (('L',Z['g']&(X>0)[:,None,None],.45),('R',Z['g']&(X<0)[:,None,None],.45),('C',Z['gb'],.3)):
    i=[np.where(m.any(tuple(k for k in range(3) if k!=a)))[0][[0,-1]] for a in range(3)]; lo=np.array([LO[a]+H*(i[a][0]+.5)-.5 for a in range(3)]); hi=np.array([LO[a]+H*(i[a][1]+.5)+.5 for a in range(3)]); n=np.ceil((hi-lo)/S).astype(int)+1
    p=[slice(max(0,i[a][0]-24),i[a][1]+25) for a in range(3)]; q=np.pad(m[tuple(p)],24); org=np.array([LO[a]+H*(p[a].start-24+.5) for a in range(3)])
    d=sd(q); h=sd(sd(d<r)<-r+H*.5); h=nd.gaussian_filter(h,.17/H); g=np.stack(np.meshgrid(*[lo[a]+S*np.arange(n[a]) for a in range(3)],indexing='ij'),-1); v=nd.map_coordinates(h,((g-org)/H).reshape(-1,3).T,order=1,mode='nearest').reshape(n)
    b=np.clip(np.round((v+1.2)/.0085),0,255).astype(np.uint8); out.append(b.transpose(2,1,0).tobytes()); head+=[float(x) for x in lo]+[int(x) for x in n]; print(nm,lo.round(2),n,'range',v.min().round(2),v.max().round(2))
hd=np.array(head,'<f4').tobytes(); b=hd+b''.join(out); open('/home/user/anatomy/brain-sim/brainskin.bin','wb').write(b); print('file',len(b),'packed',len(gzip.compress(b,9)))
