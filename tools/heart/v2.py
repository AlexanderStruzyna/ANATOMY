# where the leaflets of the two inflow valves hang: the waist between atrium and ventricle, measured around an axis; tips of the papillary muscles; writes valve.json
from g6 import *
import json
from w1 import wallmesh
L=json.load(open(REPO+'/heart/lmk.json')); W=wallmesh(); wv,wf,_=W['Heart wall (myocardium)']; wm=trimesh.Trimesh(wv,wf,process=False); N=48; OUT={}
ao=np.array(L['root']['c']); 
for nm,a,n,c0,toward in(('mitral','aL','nL',[0.45,-0.75,-2.45],ao),('tricuspid','aR','nR',[-2.4,-0.85,0.85],np.array(L['cLV']))):
    n=np.array(dict(mitral=[0.51,-0.28,0.81],tricuspid=[0.74,-0.34,0.58])[nm],float); n/=np.linalg.norm(n); c=np.array(c0,float); 
    for it in range(4):
        x=(toward-c if nm=='mitral' else np.array(L['cLV'])-c); x-=n*(x@n); x/=np.linalg.norm(x); y=np.cross(n,x); th=np.arange(N)/N*2*np.pi; S=np.arange(-0.7,1.01,0.05); R=np.full((N,len(S)),9.)
        O=[];D=[]
        for i,t in enumerate(th):
            d=x*np.cos(t)+y*np.sin(t)
            for s in S: O.append(c+n*s); D.append(d)
        loc,ri,ti=wm.ray.intersects_location(np.array(O),np.array(D),multiple_hits=False); di=np.linalg.norm(loc-np.array(O)[ri],axis=1); R=np.full(N*len(S),9.); R[ri]=di; R=R.reshape(N,-1)
        # waist: the narrowest place, smooth around the ring
        j=np.zeros(N); cost=R.copy(); j=R.argmin(1).astype(float); from scipy.ndimage import median_filter,gaussian_filter1d
        j=median_filter(j,9,mode='wrap'); j=gaussian_filter1d(j,2.5,mode='wrap'); r=np.array([np.interp(j[i],np.arange(len(S)),R[i]) for i in range(N)]); h=S[0]+j*0.05
        P=np.array([c+n*h[i]+(x*np.cos(th[i])+y*np.sin(th[i]))*r[i] for i in range(N)]); cc=P.mean(0); q=P-cc; u,s_,vt=np.linalg.svd(q); n2=vt[2]*np.sign(vt[2]@n); print(nm,it,'center',cc.round(2).tolist(),'normal',n2.round(3).tolist(),'r',r.round(2)[::4].tolist(),'h',h.round(2)[::4].tolist()); c=c+(cc-c)-n*((cc-c)@n)*0.0
    OUT[nm]=dict(c=c.round(3).tolist(),n=n.round(4).tolist(),x=x.round(4).tolist(),y=y.round(4).tolist(),r=r.round(3).tolist(),h=h.round(3).tolist()); ar=0.5*np.sum(r*np.roll(r,-1))*np.sin(2*np.pi/N); print(nm,'area %.1f cm2'%ar,'across',(r[0]+r[N//2]).round(2),(r[N//4]+r[3*N//4]).round(2))
for k,(v,f,a) in W.items():
    if 'papillary' in k:
        c=np.array(OUT['tricuspid' if 'RV' in k else 'mitral']['c']); n=np.array(OUT['tricuspid' if 'RV' in k else 'mitral']['n']); d=np.linalg.norm(v-(c+n*0.8),axis=1); o=np.argsort(d); T=[]
        for i in o:
            if all(np.linalg.norm(v[i]-t)>0.55 for t in T):
                nb=np.linalg.norm(v-v[i],axis=1)<0.5
                if d[i]<=d[nb].min()+1e-6: T.append(v[i])
        X=np.array(OUT['tricuspid' if 'RV' in k else 'mitral']['x']);Y=np.array(OUT['tricuspid' if 'RV' in k else 'mitral']['y']); print('   as angle, way from the axis, depth',[(round(float(np.degrees(np.arctan2((t-c)@Y,(t-c)@X)))),round(float(np.hypot((t-c)@Y,(t-c)@X)),2),round(float((t-c)@n),2)) for t in T[:6]])
        print(k,'tips',[(t.round(2).tolist(),round(float(np.linalg.norm(t-c)),2)) for t in T[:6]],'middle',v.mean(0).round(1).tolist())
json.dump(OUT,open('valve.json','w'))
