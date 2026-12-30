# trab2.py lv|rv|ra : builds one group of skins, writes trab_<g>.pkl
from trab import *
from scipy.interpolate import splprep, splev
g=sys.argv[1]; OUT={}
def curve(P,step=0.1):
    P=np.array(P,float); 
    if len(P)<3: P=np.vstack([P[0],P.mean(0),P[-1]])
    tck,u=splprep(P.T,s=0,k=min(3,len(P)-1)); q=np.stack(splev(np.linspace(0,1,max(6,int(np.linalg.norm(np.diff(P,axis=0),axis=1).sum()/step))),tck),1); return q
def pap(room,mid,tips,rb,rt,nroots,seed,body=None):
    """a muscle that rises from the wall on several roots, divides toward its tips, each tip with small heads"""
    rng=np.random.default_rng(seed); mid=np.array(mid,float); W,n,_=room.on(mid); tips=np.array(tips,float); tm=tips.mean(0); far=W-n*0.1; S=[]; axis=tm-far; Lb=np.linalg.norm(axis); fork=far+axis*0.52+n*0.10; tipd=[]
    b=curve([far,far+axis*0.25+n*0.12,fork]); S.append((b,np.interp(np.linspace(0,1,len(b)),[0,0.35,1],[rb*1.15,rb,rb*0.86])))
    for t in tips:
        d=un(t-fork); s=curve([b[len(b)//2],fork+(t-fork)*0.3,t-d*0.32]); S.append((s,np.interp(np.linspace(0,1,len(s)),[0,0.4,1],[rb*0.7,rb*0.62,rt])))
        e=un(np.cross(d,[0.3,0.5,0.8])); f=np.cross(d,e); m=3; o=rng.random()*6
        for k in range(m):
            a=o+k*2*np.pi/m; h=t+(e*np.cos(a)+f*np.sin(a))*rt*0.62-d*(0.02+0.12*rng.random()); S.append((curve([t-d*0.55,t-d*0.28+(h-t)*0.5,h]),np.linspace(rt*0.8,rt*0.42,8)[:8] if False else None)); q=S[-1][0]; S[-1]=(q,np.linspace(rt*0.8,rt*0.40,len(q)))
        tipd.append(t)
    # furrows: slender ridges along the body
    e=un(np.cross(axis,[0.2,0.9,0.4])); f=np.cross(un(axis),e)
    for k in range(7):
        a=k/7*2*np.pi+rng.random()*0.5; t=tips[rng.integers(len(tips))]; q=curve([far+(e*np.cos(a)+f*np.sin(a))*rb*0.95,far+axis*0.3+n*0.12+(e*np.cos(a)+f*np.sin(a))*rb*0.84,fork+(t-fork)*0.35+(e*np.cos(a)+f*np.sin(a))*rb*0.42,t-un(t-fork)*0.35+(e*np.cos(a)+f*np.sin(a))*rt*0.6]); S.append((q,np.linspace(0.13,0.055,len(q))*(rb/0.42)))
    # roots
    for k in range(nroots):
        a=k/nroots*2*np.pi+rng.random()*0.7; s0=far+axis*(0.10+0.25*rng.random())+n*0.1+(e*np.cos(a)+f*np.sin(a))*rb*0.6; p=W+(e*np.cos(a)+f*np.sin(a))*(rb+0.45+0.7*rng.random()); w,nw,_=room.on(p); m_=(s0+w)/2+n*0.16; q=curve([s0,m_,w-nw*0.05]); r=0.09+0.08*rng.random(); S.append((q,r*np.interp(np.linspace(0,1,len(q)),[0,0.5,1],[1.3,0.9,1.5])))
    return S,np.array(tipd)
def white(v,tips,r=0.75): d=cKDTree(tips).query(v)[0]; return np.clip(1-d/r,0,1)
ap=A('apex'); base=A('avc'); ax=un(base-ap)
if g=='lv':
    r=R[3]; H=np.linalg.norm(base-ap); h=lambda p:((p-ap)@ax)/H; av=A('AV')
    s1,t1=pap(r,[4.2,-2.4,0.1],[[2.65,-1.22,-1.5],[2.91,-2.16,-0.76]],0.46,0.20,7,2); s2,t2=pap(r,[2.6,-1.9,2.6],[[1.35,-1.79,0.26],[1.76,-0.65,0.84]],0.46,0.20,7,3)
    for nm,s,t in(('Posterior papillary muscle (LV)',s1,t1),('Anterior papillary muscle (LV)',s2,t2)): v,f=skin(s,r,0.032,5200,name=nm); OUT[nm]=(v,f,white(v,t))
    pp=np.vstack([q for q,_ in s1+s2]); Tp=cKDTree(pp)
    ok=lambda p,n:np.clip((0.86-h(p))/0.16,0,1)*np.clip((np.linalg.norm(p-av,axis=1)-3.2)/0.8,0,1)*(Tp.query(p)[0]>0.35)
    di=lambda q,n:ax*0.93+np.cross(ax,n)*0.36
    S=net(r,ok,di,0.235,2.9,(0.045,0.105),(0.20,1.0),1.3,11,join=0.26); v,f=skin(S,r,0.030,42000,k=30.,name='LV ridges'); OUT['Trabeculae carneae (left ventricle)']=(v,f,np.zeros(len(v)))
if g=='rv':
    r=R[1]; pv=A('PV'); tv=np.array(json.load(open('valve.json'))['tricuspid']['c']); sc=A('sc'); 
    D=[('Anterior papillary muscle (RV)',[1.2,-3.3,4.3],[[-0.73,-2.57,3.16],[-0.26,-2.14,3.1]],0.36,0.16,6),('Posterior papillary muscle (RV)',[0.2,-4.3,2.4],[[-1.2,-3.51,2.07],[-0.54,-3.42,1.34]],0.28,0.14,5),('Septal papillary muscle (RV)',[0.2,-0.2,1.3],[[-0.71,-0.79,0.93]],0.19,0.11,4)]; al=[]
    for nm,m,t,rb,rt,k in D: s,tt=pap(r,m,t,rb,rt,k,len(nm)); al+=[q for q,_ in s]; v,f=skin(s,r,0.032,3600,name=nm); OUT[nm]=(v,f,white(v,tt,0.6))
    Tp=cKDTree(np.vstack(al)); sn_=un(A('sn'))
    ok=lambda p,n:np.clip((np.linalg.norm(p-pv,axis=1)-2.6)/1.0,0,1)*np.clip((np.linalg.norm(p-tv,axis=1)-1.7)/0.5,0,1)*np.where(n@un(A('cLV')-A('cRV'))<-0.6,0.35,1.0)*(Tp.query(p)[0]>0.28)       # fewer on the septum
    ta=un(np.array([4.0,-4.3,3.6])-tv); di=lambda q,n:ta*0.85+np.cross(ta,n)*0.45
    S=net(r,ok,di,0.31,3.2,(0.05,0.15),(0.27,1.1),1.6,23,join=0.30); v,f=skin(S,r,0.033,42000,k=28.,name='RV ridges'); OUT['Trabeculae carneae (right ventricle)']=(v,f,np.zeros(len(v)))
if g=='ra':
    r=R[0]; tv=np.array(json.load(open('valve.json'))['tricuspid']['c']); c=A('cRA')
    # the comb: in front and to the side, running from the crest behind toward the valve ring and into the auricle
    ok=lambda p,n:np.clip((p[:,2]+0.4)/0.8,0,1)*np.clip((np.linalg.norm(p-tv,axis=1)-1.9)/0.4,0,1)*(n[:,0]>-0.75)*np.clip((3.9-p[:,1])/0.5,0,1)
    di=lambda q,n:np.array([0.25,-0.55,0.8]) if q[1]>-1 else np.array([0.3,0.45,0.84])
    S=net(r,ok,di,0.27,3.0,(0.05,0.10),(0.05,0.5),0.8,31,join=0.26); v,f=skin(S,r,0.032,20000,k=30.,name='RA comb'); OUT['Pectinate muscles (right atrium)']=(v,f,np.zeros(len(v)))
pickle.dump(OUT,open(f'trab_{g}.pkl','wb')); print({k:len(v[1]) for k,v in OUT.items()},round(time.time()-t0,1),'s')
