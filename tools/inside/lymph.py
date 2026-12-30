"""lymph.py : the superficial lymph vessels run in the fat beside the great saphenous, basilic and cephalic veins; the inguinal and supraclavicular nodes under the skin. Writes vascular/more3d.js"""
import sys; sys.argv=[sys.argv[0],'V']; import fit; from fit import *
fit.init(); L=json.load(open(REPO+'vascular/vessels.json'))['v']; K={d['k']:d for d in L}; sk=fit.Fields().skin; C=lambda k: catmull(K[k]['pts'],.1)[0]
def inward(x,want,r,n=60):                      # push the points of a line along the gradient of the depth until they lie at least want+r under the skin
    x=x.copy()
    for _ in range(n):
        d=sk(x)[0]; m=want+r-d; m=np.clip(m,0,.12); e=.05; g=np.stack([(sk(x+np.eye(3)[i]*e)[0]-sk(x-np.eye(3)[i]*e)[0])/(2*e) for i in range(3)],1); g/=np.maximum(np.linalg.norm(g,axis=1),1e-6)[:,None]; x+=g*m[:,None]; x=smooth(x,.25) if _%6==5 else x
    return x
def beside(x,o,w=0.0,ph=0.0):                   # a companion o cm to the side (in the plane of the skin), winding a little
    d=sk(x)[0]; e=.05; g=np.stack([(sk(x+np.eye(3)[i]*e)[0]-sk(x-np.eye(3)[i]*e)[0])/(2*e) for i in range(3)],1); g=smooth(g,.8); g/=np.maximum(np.linalg.norm(g,axis=1),1e-6)[:,None]
    t=np.gradient(x,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]; s=np.cross(t,g); s/=np.maximum(np.linalg.norm(s,axis=1),1e-6)[:,None]; a=arc(x); return x+s*(o+w*np.sin(a*.55+ph)+.6*w*np.sin(a*.23+2*ph))[:,None]
out={}
def line(v,o,w,ph,a=0,b=1,end=None):
    x=even(C(v),.12); x=x[int(len(x)*a):max(int(len(x)*b),4)]; y=smooth(beside(x,o,w,ph),.5)
    if end is not None: y=np.concatenate([y,even(np.array([y[-1],end]),.12)[1:]]); y=smooth(y,.8)
    return smooth(inward(y,.16,.06),.3)
leg=[line('gsv_R',.55,.18,0),line('gsv_R',-.60,.20,1.7),line('gsv_R',1.25,.25,3.1,.0,.62)]
arm=[line('bas_R',.50,.14,.4),line('ceph_R',-.45,.14,2.0)]
for n,Ls in (('leg',leg),('arm',arm)):
    for x in Ls: d=sk(x)[0]; print(n,len(x),'depth',round(float(d.min()),2),round(float(np.median(d)),2))
fmt=lambda y:'['+', '.join('[%g, %g, %g]'%tuple(round(float(c),2) for c in p) for p in y)+']'
s=open(REPO+'vascular/more3d.js').read()
for key,Ls in (("{n: '{S} superficial lymph vessels of the leg (medial bundle)'",leg),("{n: '{S} superficial lymph vessels of the arm'",arm)):
    i=s.index(key); a=s.index('paths: [',i); d=0; j=a+7
    while True:
        d+=s[j]=='['; d-=s[j]==']'
        if d==0: break
        j+=1
    head=s[i:a]; head=head if 'mirrorX' in head else head.replace("sides: ['R', 'L'],","sides: ['R', 'L'], mirrorX: true,"); s=s[:i]+head+'paths: ['+', '.join(fmt(x[knots(x,.035)]) for x in Ls)+']'+s[j+1:]
# nodes: into the fat, clear of the big vessels
big=np.concatenate([C(k) for k in ('cfa_R','cfv_R','gsv_R','scv_R','sub_R','ij_R','ej_R') if k in K]); br=np.concatenate([np.interp(np.linspace(0,1,len(C(k))),np.linspace(0,1,len(K[k]['r'])),K[k]['r']) for k in ('cfa_R','cfv_R','gsv_R','scv_R','sub_R','ij_R','ej_R') if k in K])
for key in ("{n: '{S} supraclavicular nodes'","{n: '{S} inguinal nodes'"):
    i=s.index(key); a=s.index('at: [',i); m=re.compile(r'\[\[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\], ([\d.]+)\]'); b=s.index(']], ',a) if False else None
    d=0; j=a+4
    while True:
        d+=s[j]=='['; d-=s[j]==']'
        if d==0: break
        j+=1
    N=[[float(c) for c in g.groups()] for g in m.finditer(s[a:j+1])]; P=np.array([n[:3] for n in N]); R=np.array([n[3] for n in N]); P0=P.copy()
    for _ in range(80):
        q=sk(P)[0]; e=.05; g=np.stack([(sk(P+np.eye(3)[k]*e)[0]-sk(P-np.eye(3)[k]*e)[0])/(2*e) for k in range(3)],1); g/=np.maximum(np.linalg.norm(g,axis=1),1e-6)[:,None]; P+=g*np.clip(R*1.05+.14-q,0,.08)[:,None]
        for k in range(len(P)):
            v=P[k]-big; dd=np.linalg.norm(v,axis=1)-br-R[k]*.9; w=int(np.argmin(dd))
            if dd[w]<0: P[k]+=v[w]/max(np.linalg.norm(v[w]),1e-6)*min(.06,-dd[w])
            for h in range(len(P)):
                if h!=k: v2=P[k]-P[h]; l=np.linalg.norm(v2); P[k]+=v2/max(l,1e-6)*max(0,(R[k]+R[h])*.95-l)*.3
    q=sk(P)[0]; print(key, 'depth of the outer edge', np.round(q-R,2), 'moved', np.round(np.linalg.norm(P-P0,axis=1),2))
    s=s[:a]+'at: ['+', '.join('[[%g, %g, %g], %g]'%(*[round(float(c),2) for c in p],r) for p,r in zip(P,R))+']'+s[j+1:]
open(REPO+'vascular/more3d.js','w').write(s)
