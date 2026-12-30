# First step only: the parts straight from the scan. Since 2026-12-30 the heart itself, its vessels and its inside are rebuilt afterwards by tools/heart/run.sh.
import trimesh, numpy as np, json, sys, fast_simplification as fs
D='bp3d/assets/BodyParts3D_data/stl/'
# id, name, category, target tris
P=[
('FMA7274','Heart wall (myocardium)','wall',140000),
('FMA7234','Tricuspid valve','valve',14000),('FMA7235','Mitral valve','valve',9000),('FMA7246','Pulmonary valve','valve',7000),
('FMA7260','Anterior papillary muscle (RV)','pap',2000),('FMA7261','Posterior papillary muscle (RV)','pap',1600),('FMA7262','Septal papillary muscle (RV)','pap',1200),
('FMA7266','Posterior papillary muscle (LV)','pap',2000),('FMA9352nsn','Anterior papillary muscle (LV)','pap',2000),
('FMA4685','Left main coronary artery','cor',252),('FMA3862nsn','Left anterior descending artery (LAD)','cor',6000),('FMA3895','Circumflex artery (LCx)','cor',3000),
('FMA71670','LAD septal branches','cor',1214),('FMA3802','Right coronary artery (RCA)','cor',4000),('FMA3818','Acute marginal branches (RCA)','cor',4000),
('FMA3840nsn','Posterior descending artery (PDA)','cor',3000),('FMA76994','Posterolateral branch (RCA)','cor',2246),('FMA71669','RCA septal branches','cor',754),
('FMA4706','Coronary sinus','vein',1922),('FMA4707','Great cardiac vein','vein',5000),('FMA4713','Middle cardiac vein','vein',3000),('FMA4714x','','',0),
('FMA76751','Posterior veins of LV','vein',3000),('FMA71567','Anterior cardiac veins','vein',4000),
('FMA3736','Ascending aorta','aorta',2156),('FMA3768','Aortic arch','aorta',3282),('FMA3784','Descending aorta','aorta',9000),
('FMA3932nsn','Brachiocephalic artery','aorta',1210),('FMA3941','Right common carotid artery','aorta',2500),('FMA3953','Right subclavian artery','aorta',2260),
('FMA4058','Left common carotid artery','aorta',698),('FMA4694','Left subclavian artery','aorta',2500),
('FMA4720','Superior vena cava','cava',1532),('FMA10951','Inferior vena cava','cava',5000),('FMA4751','Right brachiocephalic vein','cava',1400),('FMA4761','Left brachiocephalic vein','cava',1918),
('FMA4755','Right subclavian vein','cava',946),('FMA4763','Left subclavian vein','cava',1112),
('FMA66326','Pulmonary trunk and arteries','pa',40000),('FMA66643','Pulmonary veins','pv',30000),
('FMA7333','Right upper lobe','lung',9000),('FMA7383','Right middle lobe','lung',7000),('FMA7337','Right lower lobe','lung',12000),('FMA7370','Left upper lobe','lung',11000),('FMA7371','Left lower lobe','lung',12000),
('FMA7394','Trachea','air',5000),('FMA7409','Bronchi','air',25000),('FMA7131','Esophagus','eso',2642),
('FMA71194','Thymus (right lobe)','thymus',6000),('FMA71195','Thymus (left lobe)','thymus',7000),
('FMA7487','Sternum','bone',8000),('FMA13295','Diaphragm','diaph',20000),
]
C=np.array([20.,-122.,1237.])
from scipy.spatial import cKDTree
meta=[];bufs=[]
def tr(v): v=np.asarray(v)-C; return np.stack([v[:,0],v[:,2],-v[:,1]],1)*0.1
def LV(i): return tr(trimesh.load(D+i+'.stl').vertices)
def plane(pts):
    c=pts.mean(0); u,s,vt=np.linalg.svd(pts-c); return c,vt[2]
avc,avn=plane(np.vstack([LV('FMA3802'),LV('FMA3895'),LV('FMA4706')]))
if avn[1]<0: avn=-avn   # normal toward base (up)
lad=np.vstack([LV('FMA3862nsn'),LV('FMA71670'),LV('FMA4685')]); lcx=LV('FMA3895'); rca=np.vstack([LV(i) for i in ('FMA3802','FMA3818','FMA3840nsn','FMA76994','FMA71669')])
sc,sn=plane(np.vstack([LV('FMA3862nsn'),LV('FMA3840nsn'),LV('FMA4713')]))
if sn[0]<0: sn=-sn      # normal toward LV (patient left)
RAset=np.vstack([LV('FMA7234'),LV('FMA4720'),LV('FMA10951')[LV('FMA10951')[:,1]>-6]]); LAset=np.vstack([LV('FMA7235'),LV('FMA66643')[np.linalg.norm(LV('FMA66643')-np.array([0,0,-3]),axis=1)<5]])
ta,tb=cKDTree(RAset),cKDTree(LAset)
corall=np.vstack([lad,lcx,rca,LV('FMA4707'),LV('FMA4713'),LV('FMA4706'),LV('FMA76751'),LV('FMA71567')])
corall=corall[np.isin(np.arange(len(corall)),np.arange(len(corall)))]
tcor=cKDTree(np.vstack([LV(i) for i in ('FMA3802','FMA3818','FMA3840nsn','FMA76994','FMA3862nsn','FMA4685','FMA3895','FMA4707','FMA4713','FMA4706','FMA76751','FMA71567')]))
terr=[cKDTree(lad),cKDTree(lcx),cKDTree(rca)]
LMK={}
def ctr(i): return LV(i).mean(0)
asc=LV('FMA3736'); avroot=asc[asc[:,1]<asc[:,1].min()+0.6].mean(0)
ar=asc[asc[:,1]<asc[:,1].min()+0.6]; LMK['AVr']=[float(np.linalg.norm(ar-ar.mean(0),axis=1).mean())]*3; up=asc[asc[:,1]>asc[:,1].min()+2.5]; ax=up.mean(0)-avroot; LMK['AVn']=ax/np.linalg.norm(ax)
LMK.update(TV=ctr('FMA7234'),MV=ctr('FMA7235'),PV=ctr('FMA7246'),AV=avroot,SVC=ctr('FMA4720'),avc=avc,avn=avn,sc=sc,sn=sn)

items=[]
def emit(pid,name,cat,v,f,attr): items.append([pid,name,cat,v,np.asarray(f),attr])
def write_part(pid,name,cat,v,f,attr):
    lo=v.min(0);hi=v.max(0);s=(hi-lo)/65535
    q=np.round((v-lo)/np.where(s>0,s,1)).astype(np.uint16)
    wide=len(v)>65535
    idx=np.asarray(f).astype(np.uint32 if wide else np.uint16)
    b=q.tobytes(); 
    if len(b)%4: b+=b'\0\0'
    bufs.append(b); bufs.append(idx.tobytes()+(b'\0\0' if (not wide and idx.size%2) else b''))
    meta.append(dict(id=pid,n=name,c=cat,v=len(v),t=len(f),w=int(wide),lo=[round(float(x),4) for x in lo],hi=[round(float(x),4) for x in hi]))
    if attr is not None:
        a=attr.tobytes(); a+=b'\0'*((-len(a))%4); bufs.append(a)
    meta[-1]['a']=int(attr.shape[1]) if attr is not None else 0
    print(pid,name,cat,len(f))

for pid,name,cat,tgt in P:
    if not name: continue
    m=trimesh.load(D+pid+'.stl',process=True)
    if pid=='FMA7274':
        cc=m.split(only_watertight=False); cc=[c for c in cc if len(c.faces)>=200]
        print('wall comps kept',len(cc),[len(c.faces) for c in sorted(cc,key=lambda c:-len(c.faces))[:6]])
        m=trimesh.util.concatenate(cc)
    v=np.asarray(m.vertices,dtype=np.float32); f=np.asarray(m.faces,dtype=np.int32)
    if len(f)>tgt*1.05:
        v,f=fs.simplify(v,f,target_reduction=1-tgt/len(f))
    v=tr(np.asarray(v)+0)
    attr=None
    if pid=='FMA7274':
        def ann(valve,paps):
            vv=LV(valve); pc=np.vstack([LV(p) for p in paps]).mean(0); n=pc-vv.mean(0); n/=np.linalg.norm(n)
            d=(vv-vv.mean(0))@n; top=vv[d<np.quantile(d,0.15)].mean(0); return top,n
        aR,nR=ann('FMA7234',['FMA7260','FMA7261','FMA7262']); aL,nL=ann('FMA7235',['FMA7266','FMA9352nsn'])
        LMK.update(aR=aR,nR=nR,aL=aL,nL=nL); LMK['cRA']=None
        import scipy.sparse as sp
        from scipy.sparse.csgraph import dijkstra
        F=np.asarray(f); E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); wgt=np.linalg.norm(v[E[:,0]]-v[E[:,1]],axis=1)
        # crossing an annulus plane near its valve costs extra, so regions stop at the valve rings
        for (aa,nn) in ((aR,nR),(aL,nL)):
            s0=(v[E[:,0]]-aa)@nn; s1=(v[E[:,1]]-aa)@nn; near=np.linalg.norm((v[E[:,0]]-aa),axis=1)<4.6
            wgt[(np.sign(s0)!=np.sign(s1))&near]*=60
        grv=np.vstack([LV(i) for i in ('FMA3802','FMA3895','FMA4706','FMA4707','FMA4713','FMA3862nsn','FMA3840nsn')])
        dm,_=cKDTree(grv).query((v[E[:,0]]+v[E[:,1]])/2); wgt[dm<0.5]*=40
        G=sp.coo_matrix((wgt,(E[:,0],E[:,1])),shape=(len(v),len(v))).tocsr(); G=G.maximum(G.T)
        tv=cKDTree(v)
        def near(pts,r): 
            idx=set();[idx.update(l) for l in tv.query_ball_point(pts,r)]; return list(idx)
        papR=np.vstack([LV(p) for p in ['FMA7260','FMA7261','FMA7262']]); papL=np.vstack([LV(p) for p in ['FMA7266','FMA9352nsn']])
        svc=LV('FMA4720'); ivc=LV('FMA10951'); pvn=LV('FMA66643'); pvv=LV('FMA7246')
        seeds={0:near(np.vstack([svc[svc[:,1]<svc[:,1].min()+0.5],ivc[ivc[:,1]>ivc[:,1].max()-0.5],[v[v[:,0].argmin()]]]),0.6),
               1:near(np.vstack([papR,pvv,[v[(v@np.array([0,-.3,1.])).argmax()]]]),0.5),
               2:near(np.vstack([pvn[np.linalg.norm(pvn-np.array([0.5,0.5,-3.5]),axis=1)<4.0],[v[(v@np.array([0,.3,-1.])).argmax()]]]),0.5),
               3:near(np.vstack([papL,[LMK['AV']]]+[[v[(v@np.array(d)).argmax()]] for d in ([1,-.4,0],[1,-.5,-.7],[.3,-1,-.5],[.6,-1,.2],[.8,-.6,-.4])]),0.5)}
        seeds[1]=seeds[1]+near(np.array([v[((v@np.array(d))+((v-sc)@sn<-0.3)*100).argmax()] for d in ([-.3,-1,.6],[0,-1,.2],[-.6,-.6,.6])]),0.5)
        src=[];lab=[]
        for k,ix in seeds.items(): src+=ix; lab+=[k]*len(ix)
        print('seeds',{k:len(x) for k,x in seeds.items()})
        dist,pred,srcs=dijkstra(G,indices=np.array(src),min_only=True,return_predecessors=True)
        lab=np.array(lab); m2={s:i for i,s in enumerate(src)}
        ch=np.array([lab[m2[x]] if x>=0 else 0 for x in srcs])
        vent=(ch==1)|(ch==3)
        dt=np.stack([t.query(v)[0] for t in terr],1); te=np.where(vent,dt.argmin(1)+1,0)
        dc,_=tcor.query(v); fat=np.clip(1-(dc-0.05)/0.35,0,1)
        # more fat in the AV groove and less towards the apex
        fat=np.maximum(fat, np.clip(1-np.abs((v-avc)@avn+0.1)/0.45,0,1)*0.6*(np.linalg.norm(v-avc,axis=1)>3.2))
        attr=np.stack([ch,te,np.round(fat*255)],1).astype(np.uint8)
        LMK['apex']=v[(v@np.array([0.5,-0.7,0.5])).argmax()]
        for k,nm in enumerate(['cRA','cRV','cLA','cLV']): LMK[nm]=v[ch==k].mean(0)
        print('chambers',np.bincount(ch),'terr',np.bincount(te))
    if cat in('pa','pv'):
        f=np.asarray(f); far=(np.abs(v[:,0])>(4.6 if cat=='pa' else 5.0))|(v[:,1]<-4.5)
        fd=far[f].any(1)
        sub=[(f[~fd],cat),(f[fd],cat+'tree')]
    else: sub=[(np.asarray(f),cat)]
    for f,cat in sub:
      used=np.unique(f); remap=np.full(len(v),-1); remap[used]=np.arange(len(used)); vv=v[used]; f=remap[f]
      at=attr[used] if attr is not None else None
      emit(pid,name+(' (in the lungs)' if cat.endswith('tree') else ''),cat,vv,f,at)
# ---- pericardium (fitted sac around the heart, used for effusion / tamponade)
wall=[it for it in items if it[2]=='wall'][0]
basev=np.vstack([it[3][it[3][:,1]<3.2] for it in items if it[2] in('wall','aorta','pa','cava','pv')])
hull=trimesh.convex.convex_hull(basev[::3])
hv,hf=trimesh.remesh.subdivide_to_size(hull.vertices,hull.faces,max_edge=0.6)
tw=cKDTree(wall[3]); hv=np.asarray(hv)
for it in range(3):
    d,ix=tw.query(hv); nb=wall[3][ix]; dirn=(hv-nb); dirn/=np.linalg.norm(dirn,axis=1)[:,None]+1e-9
    hv=nb+dirn*0.22
    pm=trimesh.Trimesh(hv,hf,process=False); trimesh.smoothing.filter_taubin(pm,iterations=12); hv=np.asarray(pm.vertices)
hv,hf=fs.simplify(hv.astype(np.float32),np.asarray(hf,dtype=np.int32),target_reduction=1-9000/len(hf))
pm=trimesh.Trimesh(hv,hf); trimesh.smoothing.filter_taubin(pm,iterations=6)
emit('PERI','Pericardium (fitted)','peri',np.asarray(pm.vertices),np.asarray(pm.faces),None)
# ---- baked ambient occlusion (hemisphere density from a surface sample cloud)
near_cats=('wall','valve','pap','cor','vein','aorta','cava','pa','pv','peri_x')
cloud=[]
for it in items:
    if it[2] in near_cats:
        m=trimesh.Trimesh(it[3],it[4],process=False); n=max(2000,int(m.area*60)); cloud.append(trimesh.sample.sample_surface(m,n)[0])
cloud=np.vstack(cloud); tc=cKDTree(cloud); print('cloud',len(cloud))
R=0.7
for it in items:
    if it[2] not in near_cats: ao=np.full(len(it[3]),255,np.uint8)
    else:
        m=trimesh.Trimesh(it[3],it[4],process=False); vn=m.vertex_normals; v=it[3]
        occ=np.zeros(len(v))
        for i0 in range(0,len(v),20000):
            vs=v[i0:i0+20000]; ns=vn[i0:i0+20000]
            for j,lst in enumerate(tc.query_ball_point(vs+ns*0.05,R)):
                if not lst: continue
                q=cloud[lst]-vs[j]; d=np.linalg.norm(q,axis=1)+1e-6; c=(q@ns[j])/d
                occ[i0+j]=np.sum((c>0.25)*(1-d/R))
        k=np.quantile(occ,0.97)+1e-6; ao=np.round(255*(1-0.85*np.clip(occ/k,0,1)**0.8)).astype(np.uint8)
    if it[5] is None: it[5]=ao[:,None]
    else: it[5]=np.concatenate([it[5],ao[:,None]],1)
    write_part(*it)
open('app/heart.bin','wb').write(b''.join(bufs))
json.dump(meta,open('app/meta.json','w'))
json.dump({k:[round(float(x),3) for x in v] for k,v in LMK.items()},open('app/lmk.json','w'))
print(sum(len(b) for b in bufs))
