# pack the computed flow for the browser: heart/flow/<side>.bin (cells) + <side>_<mode>.bin (K spatial patterns, int8) + flow.json
import numpy as np,json,os,sys
from vox import M
O='/home/user/anatomy/heart/flow/';os.makedirs(O,exist_ok=True)
K=8
wall=[m for m in M if m[1]=='wall'][0]
V=wall[3];A=wall[5]
from scipy.spatial import cKDTree
kt=cKDTree(V[A[:,1]>0]);te=A[A[:,1]>0,1]
J={'h':.2}
for s,ms in(('L',['normal','mr','ar','ms','as']),('R',['normal','tr'])):
    ref=None
    for m in ms:
        f=f'f_{s}_{m}.npz'
        if not os.path.exists(f):print('missing',f);continue
        z=np.load(f);ijk=z['ijk'];a=z['acc'].astype(np.float64);lab=z['lab'];l=lab[tuple(ijk.T)]
        if ref is None:
            ref=ijk;c=z['LO']+(ijk+.5)*.2;d,i=kt.query(c);t=np.where((s=='L')&(l==2),te[i],0)
            fl=l+4*t+16*z['inl'][tuple(ijk.T)]+32*z['outl'][tuple(ijk.T)]
            np.concatenate([ijk.astype(np.uint8).ravel(order='F'),fl.astype(np.uint8)]).tofile(O+s+'.bin')
            J[s]={'n':list(map(int,lab.shape)),'lo':[float(x) for x in z['LO']],'cells':len(ijk),'T':.857,'modes':{}}
        assert (ijk==ref).all()
        sp=np.sqrt((a**2).sum(-1,keepdims=True));a*=np.minimum(1,420/np.maximum(sp,1e-6))
        # soften single-cell spikes in thin tubes
        lim=np.where((l==1)[None,:,None],140,420);sp=np.sqrt((a**2).sum(-1,keepdims=True));a*=np.minimum(1,lim/np.maximum(sp,1e-6))
        X=a.reshape(24,-1);U,S,W=np.linalg.svd(X,full_matrices=False)
        q=[];co=[]
        for k in range(K):
            g=np.percentile(np.abs(W[k]),99.97);q.append(np.clip(np.round(W[k]/g*127),-127,127).astype(np.int8).reshape(-1,3).T.ravel());co.append([round(float(x),3) for x in U[:,k]*S[k]*g/127])
        np.concatenate(q).tofile(O+f'{s}_{m}.bin');J[s]['modes'][m]=co
        print(s,m,'energy',round(float((S[:K]**2).sum()/(S**2).sum()),4),'max',a.max())
json.dump(J,open(O+'flow.json','w'),separators=(',',':'))
os.system(f'ls -la {O}; gzip -k -c {O}L_normal.bin | wc -c')
