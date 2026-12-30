# the wall as a filled body in fine cells: writes wallfill.npz
from w1 import *
t0=time.time(); P=wallmesh(); v,f,a=P['Heart wall (myocardium)']; m=trimesh.Trimesh(v,f,process=True); cc=trimesh.graph.connected_components(m.face_adjacency,nodes=np.arange(len(m.faces))); cc=sorted(cc,key=len)[::-1]; print('pieces',[len(c) for c in cc][:14])
for c in cc[:8]: s=m.submesh([c],append=True,repair=False); print(len(c),'vol %.2f'%s.volume,'closed',s.is_watertight,s.bounds.round(1).tolist())
lo=v.min(0)-0.4; n=np.ceil((v.max(0)+0.4-lo)/0.05).astype(int); g3.H=0.05
C=sum(coverage([m],lo,n,ax) for ax in range(3))/3; print(n,round(time.time()-t0,1),'s','volume of muscle',C.sum()*0.05**3)
np.savez('wallfill.npz',C=(C*255).astype(np.uint8),lo=lo)
