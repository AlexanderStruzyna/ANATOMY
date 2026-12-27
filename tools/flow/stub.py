# Blood cubes whose nearest vessel wall belongs to a part that cutaways do not draw (branches, the ends of the lung vessels; CUTHIDE in
# core.js) or that sit in a vein stub outside the heart wall get flag 64, and flow.js hides them in cutaways. Run after pack.py.
import numpy as np,json,re
from vox import M,lm
from scipy.spatial import cKDTree
from scipy import ndimage as nd
def body(ijk,shape,l,at):   # one chamber without its vein stubs: shrink by 9 mm, keep the piece in the middle, grow back
    g=np.zeros(shape,bool);g[tuple(ijk[l==1].T)]=1;e=nd.distance_transform_edt(g)*.2>.9;L,k=nd.label(e);q=np.argwhere(L);w=L[tuple(q[np.argmin(((q-at)**2).sum(1))])]
    return nd.distance_transform_edt(L!=w)*.2<1.05
H=re.compile(r'^(Descending aorta|Brachiocephalic|Right common carotid|Left common carotid|Right subclavian|Left subclavian|Right brachiocephalic|Left brachiocephalic|Pulmonary trunk and arteries \(|Pulmonary veins \(in)')
O='/home/user/anatomy/heart/flow/';G=('wall','aorta','cava','pa','pv')
hid=cKDTree(np.concatenate([m[3] for m in M if m[1] in G and H.match(m[2])]));wal=cKDTree(np.concatenate([m[3] for m in M if m[1]=='wall']));pvt=cKDTree(np.concatenate([m[3] for m in M if m[1]=='pv']));dao=cKDTree(np.concatenate([m[3] for m in M if m[2].startswith('Descending aorta')]));asc=cKDTree(np.concatenate([m[3] for m in M if m[2].startswith(('Ascending aorta','Aortic arch'))]));vis=cKDTree(np.concatenate([m[3] for m in M if m[1] in G and not H.match(m[2])]))
J=json.load(open(O+'flow.json'))
for s in 'LR':
    d=J[s];n=d['cells'];a=np.fromfile(O+s+'.bin',np.uint8);ijk=a[:3*n].reshape(3,n).T;fl=a[3*n:]&63
    c=np.array(d['lo'])+(ijk+.5)*J['h'];st=hid.query(c)[0]+.12<vis.query(c)[0];l=fl&3
    if s=='L':st|=(l==1)&~body(ijk,d['n'],l,(np.array(lm['cLA'])-d['lo'])/J['h'])[tuple(ijk.T)]|((l==1)&(pvt.query(c)[0]<wal.query(c)[0]))|((l==3)&(dao.query(c)[0]<asc.query(c)[0]))
    print(s,[(int(k),int((l==k).sum()),int((st&(l==k)).sum())) for k in (1,2,3)])
    a[3*n:]=fl|(st*64).astype(np.uint8);a.tofile(O+s+'.bin')
