# courses of the bypass grafts on the finished heart (heart0.bin, meta0.json), printed as points for heart/devices2.js
import numpy as np, json, trimesh, sys
pad=lambda n:(n+3)&~3
m=json.load(open('meta0.json')); b=open('heart0.bin','rb').read(); o=0; P={}
for p in m:
    q=np.frombuffer(b,np.uint16,p['v']*3,o).reshape(-1,3); o+=pad(p['v']*6); lo=np.array(p['lo']); hi=np.array(p['hi']); v=lo+q*(hi-lo)/65535
    f=np.frombuffer(b,np.uint32 if p['w'] else np.uint16,p['t']*3,o).reshape(-1,3).astype(np.int64); o+=pad(p['t']*3*(4 if p['w'] else 2)); o+=pad(p['v']*p['a'])
    P.setdefault(p['id'],trimesh.Trimesh(v,f,process=False))
S=trimesh.util.concatenate([P[k] for k in ('FMA7274','FMA3736','FMA66326','FMA4720')])
R=trimesh.ray.ray_pyembree.RayMeshIntersector(S)
def first(o,d):
    loc,ir,tr=R.intersects_location([o],[d],multiple_hits=False); return (loc[0],S.face_normals[tr[0]]) if len(loc) else (None,None)
def center(id,p,r=0.3):
    v=P[id].vertices; d=np.linalg.norm(v-p,axis=1); q=v[np.argmin(d)]; k=np.linalg.norm(v-q,axis=1)<r; c=v[k].mean(0); u=np.linalg.svd(v[k]-c)[2][0]; return c,u
def lay(guide,off,mid,n=26,free=(0,1),smooth=6):
    g=np.array(guide,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(g,axis=0),axis=1))]; s/=s[-1]; t=np.linspace(0,1,n); from scipy.interpolate import PchipInterpolator as PI; c=np.stack([PI(s,g[:,k])(t) for k in range(3)],1)
    rad=[];dirs=[]
    for i,p in enumerate(c):
        m0=np.array(mid(p)) if callable(mid) else np.array(mid); d=p-m0; l=np.linalg.norm(d); d/=l; h,_=first(m0+d*16,-d); rh=np.linalg.norm(h-m0)+off if h is not None else l; rad.append(rh if free[0]<=t[i]<=free[1] else l); dirs.append((m0,d))
    rad=np.array(rad); r=rad.copy()
    for _ in range(smooth): 
        a=np.pad(r,1,mode='edge'); r=np.maximum(rad,(a[:-2]+2*r+a[2:])/4); r[0]=rad[0]; r[-1]=rad[-1]
    return np.array([m0+d*x for (m0,d),x in zip(dirs,r)])
def show(n,p): print(n,'=',json.dumps([[round(float(x),2) for x in q] for q in p]).replace(' ',''))
ao=P['FMA3736'].vertices
def aofront(y,x): 
    h,nn=first(np.array([x,y,9.]),np.array([0,0,-1.])); return h
if __name__=='__main__':
    for id,p in (('OM1',(5.6,-1.2,0.6)),('FMA3802',(-4.0,-1.6,2.6)),('FMA3862nsn',(3.4,-0.9,4.6))):
        c,u=center(id,np.array(p)); print(id,c.round(2),u.round(2))
    for y in (4.2,4.8,5.4,6.0): print(y,[ (x,None if (h:=aofront(y,x)) is None else round(h[2],2)) for x in (-2.4,-2,-1.6,-1.2,-0.8,-0.4,0,0.4)])
    sub=P['FMA4694'].vertices
    for x in (1.5,2,2.5,3,3.5,4): k=abs(sub[:,0]-x)<0.12; print('sub',x,sub[k].mean(0).round(2),sub[k].min(0).round(2),sub[k].max(0).round(2))

    mid=lambda p:(0.2,float(np.clip(p[1]-0.6,-1.4,5.2)),-0.9)
    def end(c,u,fr,off): u=u*np.sign(np.dot(u,c-fr)); return u
    from scipy.interpolate import CubicSpline
    def finish(q,cut=1.0):
        return q
    rc,ru=center('FMA3802',np.array([-4.0,-1.6,2.6])); oc,ou=center('OM1',np.array([5.6,-1.2,0.6])); lc,lu=center('FMA3862nsn',np.array([3.4,-0.9,4.6]))
    A=lay([(-1.9,4.75,1.69),(-2.5,4.5,2.6),(-3.4,2.9,3.4),(-4.3,0.9,3.2),(-4.35,-0.8,3.0),rc],0.21,mid,n=15,free=(0.06,0.95)); show('RCA',A)
    B=lay([(-1.15,5.3,1.68),(0.1,5.7,2.7),(1.9,5.2,3.3),(3.6,3.8,3.0),(5.1,1.6,2.2),(5.9,-0.2,1.0),oc],0.21,mid,n=18,free=(0.05,0.95)); show('OM',B)
    D=lay([(2.6,12.2,-1.95),(3.2,11.5,-0.5),(3.5,10.2,1.9),(3.45,8.3,4.2),(3.2,6.0,5.2),(3.0,3.6,5.2),(2.95,1.4,5.2),(3.0,-0.2,4.9),lc],0.15,mid,n=18,free=(0.62,0.95)); show('LIMA',D)
    print('RCA dir',ru.round(2),'OM dir',ou.round(2),'LAD dir',lu.round(2))
    for nm,q in (('RCA',A),('OM',B),('LIMA',D)):
        d=np.array([ (lambda h: 9 if h is None else 0)(None) for _ in q]); pr=trimesh.proximity.ProximityQuery(S); print(nm,'depth inside (+)',pr.signed_distance(q).round(2) if S.is_watertight else (pr.on_surface(q)[1]).round(2))
