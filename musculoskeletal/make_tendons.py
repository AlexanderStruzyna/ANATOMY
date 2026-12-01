import re, json, numpy as np, sys
from scipy.spatial import cKDTree
import os; D=os.path.dirname(os.path.abspath(__file__))+'/'
meta=json.load(open(D+'meta.json')); buf=open(D+'body.bin','rb').read()
off=0; out={}; stats=[]
TH0,TH1=float(sys.argv[1]) if len(sys.argv)>1 else 0.32, float(sys.argv[2]) if len(sys.argv)>2 else 0.55
for p in meta:
    v,t=p['v'],p['t']
    q=np.frombuffer(buf,np.uint16,v*3,off).reshape(-1,3).astype(np.float64); off+=v*6
    idx=np.frombuffer(buf,np.uint16,t*3,off).reshape(-1,3).astype(np.int64); off+=t*6
    if p['c']!='muscle': continue
    lo=np.array(p['lo']); hi=np.array(p['hi']); s=(hi-lo)/65535
    xyz=lo+q*s; pos=np.stack([xyz[:,0],xyz[:,2],-xyz[:,1]],1)*0.1
    a,b,c=pos[idx[:,0]],pos[idx[:,1]],pos[idx[:,2]]; fn=np.cross(b-a,c-a)
    n=np.zeros_like(pos)
    for k in range(3): np.add.at(n,idx[:,k],fn)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    # orient normals outward (meshes may be inconsistent): flip if pointing to centroid on average
    cen=pos.mean(0)
    if ((pos-cen)*n).sum(1).mean()<0: n=-n
    tree=cKDTree(pos); R=1.0
    nb=tree.query_ball_point(pos,R)
    th=np.full(v,R*1.3)
    for i,lst in enumerate(nb):
        if len(lst)<2: continue
        j=np.array(lst); d=pos[j]-pos[i]
        ok=((n[j]@n[i])< -0.2)&((d@n[i])< -0.02)
        if ok.any(): th[i]=np.linalg.norm(d[ok],axis=1).min()
    # smooth thickness
    nb2=tree.query_ball_point(pos,0.5)
    th2=np.array([np.median(th[l]) for l in nb2])
    # axial position
    X=pos-cen; w_,V=np.linalg.eigh(X.T@X); ax=V[:,-1]; sp=X@ax; sN=(sp-sp.min())/(np.ptp(sp)+1e-9); L=np.ptp(sp)
    end=np.clip((0.45-np.minimum(sN,1-sN))/0.12,0,1)
    belly=np.percentile(th2,85); rel=th2/max(belly,1e-6)
    w=np.clip((TH1-th2)/(TH1-TH0),0,1)*np.clip((0.55-rel)/0.2,0,1)*end
    if L<8: w*=0
    w=np.array([w[l].mean() for l in nb2])
    out[p['id']]=w; stats.append((p['n'],round(L,1),round(float((w>0.5).mean()),3)))
allw=np.concatenate([out[p['id']] for p in meta if p['c']=='muscle']); import gzip,base64
q8=np.clip(np.round(allw*255),0,255).astype(np.uint8); z=gzip.compress(q8.tobytes(),9)
open(D+'tendon.js','w').write('// tendon weight (0-255) per muscle vertex, in meta.json order; computed from local thickness near the muscle ends\nexport default "'+base64.b64encode(z).decode()+'";\n'); print('tendon.js bytes',len(z))
np.save('w.npy',np.concatenate([out[p['id']] for p in meta if p['c']=='muscle']))
json.dump({k:None for k in out},open('ids.json','w'))
stats.sort(key=lambda x:-x[2])
for s_ in stats[:25]: print(s_)
KEY=re.compile(r'(biceps brachii|flexor digitorum (profundus|superficialis)|tibialis anterior|extensor digitorum longus|fibularis longus|semitendinosus|palmaris longus|flexor pollicis longus|extensor digitorum$|flexor carpi radialis|extensor hallucis longus|plantaris|supraspinatus|gastrocnemius|rectus femoris|sartorius|gracilis|triceps|deltoid|pectoralis major|latissimus|rectus abdominis|external oblique)')
for s_ in stats:
    if s_[0].startswith('Right') and KEY.search(s_[0].lower()): print('KEY',s_)
print('frac total',np.mean(np.concatenate(list(out.values()))>0.5))
