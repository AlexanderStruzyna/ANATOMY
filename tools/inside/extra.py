"""extra.py : run after join.py V write. 1) the internal thoracic artery ends at the sixth space; what follows is the superior epigastric artery, a vessel of its own.
2) the named vessels of vascular/more3d.js that floated beside their parent or outside the skin are laid again along their companions and written back"""
import sys; sys.argv=[sys.argv[0],'V']; import fit; from fit import *
fit.init(); F=REPO+'vascular/vessels.json'; J=json.load(open(F)); L=J['v']; K={d['k']:d for d in L}; N={d['k']:d for d in json.load(open(REPO+'nervous-system/nerves.json'))['nerves']}
A=lambda s: np.array([[float(c) for c in p.split(',')] for p in s.split()]); C=lambda k,D=K: catmull(D[k]['pts'],.1)[0]
R2=lambda x: [[round(float(c),2) for c in p] for p in x]
# ---- 1
for sd in 'RL':
    d=K['ita_'+sd]
    if 'sepig_'+sd in K: continue
    x=C('ita_'+sd); r=np.interp(np.linspace(0,1,len(x)),np.linspace(0,1,len(d['r'])),d['r']); j=int(np.argmin(abs(x[:,1]-111.4))); e=C('iepi_'+sd)[-1]; a,b=x[:j+1],x[j:]
    q=b[b[:,1]>e[1]+2.2]; q=np.concatenate([q,[e+np.array([0,.02,0])]]); q=smooth(even(q,.2),.6); q[0]=a[-1]
    for y,rr,o in ((a,r[:j+1],d),(q,np.linspace(r[j],.065,len(q)),None)):
        k_=knots(y); pts=R2(y[k_]); s=arc(y); rs=[round(float(np.interp(t,np.linspace(0,1,len(rr)),rr)),3) for t in s[k_]/s[-1]]
        if o: o['pts']=pts; o['r']=rs; o.pop('term',None); o['e']=(o.get('e',0)//3)*3
        else: n=dict(k='sepig_'+sd,n=('Right' if sd=='R' else 'Left')+' superior epigastric artery',kind='a',side=sd,parent='ita_'+sd,tp=1,pts=pts,r=rs,term=1); L.insert(L.index(d)+1,n)
for d in L: d['n']=d['n'].replace('digital arteries of the','digital artery of the') if re.match(r'dig\db',d['k']) else d['n']
json.dump(J,open(F,'w'),separators=(',',':'),ensure_ascii=False); K={d['k']:d for d in L}
# ---- 2
def side(x,o): t=np.gradient(x,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]; w=np.cross(t,[0,0,1]); w/=np.maximum(np.linalg.norm(w,axis=1),1e-6)[:,None]; return x+w*o
cut=lambda x,a,b: x[int(len(x)*a):max(int(len(x)*b),2)]
j=lambda *a: np.concatenate([np.atleast_2d(np.array(q,float)) for q in a])
ita=C('ita_R')[-1]; I={}   # name in more3d.js -> [(side, course, how deep, layer)]
I['{S} musculophrenic artery']=[('RL',j(ita,A('-6.6,109.6,18.6 -8.6,107.4,17.6 -10.6,105.4,16.2 -12.2,104.0,14.2 -13.3,103.0,11.6')),1.3,DEEP)]
for sd in 'RL':
    w='Right' if sd=='R' else 'Left'; p=C('n_phr_'+sd,N); p=p[p[:,1]<134.6]; it=C('ita_'+sd); s=it[np.argmin(abs(it[:,1]-134.4))]; I.setdefault('{S} pericardiacophrenic artery',[]).append((sd,j(s,side(p,.13)[6:]),.8,DEEP))
    ip=C('iphr_'+sd)[::-1]
    if sd=='R': q=ip[:np.argmin(np.linalg.norm(ip-np.array([-6,119.6,8.6]),axis=1))]; q=j(side(q,.15),A('-4.4,119.6,10.2 -2.9,119.3,11.3'))
    else: q=ip[:np.argmin(np.linalg.norm(ip-np.array([4.5,117.6,7.7]),axis=1))]; q=j(side(q,.15),[3.9,115.4,8.1],[4.1,112.8,8.4],C('adrv_L')[0])
    I.setdefault('{S} inferior phrenic vein',[]).append((sd,q,.8,DEEP))
x=C('iphr_R'); s=x[np.argmin(np.linalg.norm(x-np.array([-3.3,113.8,8.0]),axis=1))]; I['{S} superior suprarenal arteries']=[('RL',j(s,s*.4+np.array([-4.6,111.8,8.6])*.6+[0,.3,0],[-4.6,111.8,8.6]),.5,DEEP)]
p=C('n_ds_R',N); p=p[p[:,1]<138.6]; I['{S} dorsal scapular artery']=[('RL',j(C('sub_R')[-4],A('-7.4,136.2,8.6 -6.6,137.4,6.2 -6.0,137.6,4.4'),side(p,.16)[8:]),.6,DEEP)]
I['Thyroidea ima artery (variant)']=[('M',j(C('bct')[len(C('bct'))//2],A('-0.3,135.6,11.9 -0.1,137.4,12.6 -0.1,139.0,12.9')),.5,DEEP)]
g=C('gsv_R')[-1]; q=C('sepi_R'); I['{S} superficial epigastric vein']=[('RL',j(g,side(q,.17)[10:]),.35,SUB)]
q2=C('scia_R'); I['{S} superficial circumflex iliac vein']=[('RL',j(g+[-.05,-.1,0],side(q2,-.17)[10:]),.35,SUB)]
q3=C('epud_R'); I['{S} external pudendal vein']=[('RL',j(g+[.05,-.25,0],side(q3,-.17)[10:]),.33,SUB)]
I['{S} thoracoepigastric vein']=[('RL',j(side(q,.17)[-1],A('-6.8,95.5,18.6 -8.4,101.0,18.2 -10.2,107.5,16.9 -11.9,114.0,15.0 -13.2,120.0,12.6 -13.4,125.0,10.4 -12.7,129.6,9.2'),C('axv_R')[len(C('axv_R'))//2]),.4,SUB)]
o=C('obt_R'); I['{S} obturator vein']=[('RL',j(C('iiv_R')[len(C('iiv_R'))*2//3],side(o,-.16)[12:]),.6,DEEP)]
src=open(REPO+'vascular/more3d.js').read(); P=[]
for n,v in I.items():
    r=float(re.search(re.escape(json.dumps(n))+r', "kind": "\w+", "r": ([\d.]+)',src)[1])
    for sd,x,dm,ly in v: x=smooth(even(x,.1),.5); P.append(dict(n=n,sd=sd,P0=x,r=np.full(len(x),r),dmin=dm,layer=ly,D0=x[0],D1=x[-1] if n not in('{S} musculophrenic artery','Thyroidea ima artery (variant)') else None))
for p in P:
    p['D0']=np.zeros(3)
    if p['D1'] is not None: p['D1']=np.zeros(3)
X=solve(P); out={}
for p,x in zip(P,X):
    x=smooth(x,.35); d=fit.Fields().skin(x)[0]; b=near(fit.O,x)[0]; y=x[knots(x,.035)]; out.setdefault(p['n'],[]).append((p['sd'],y)); print('%-44s %-2s skin %.2f bone %.2f moved %.1f points %d'%(p['n'],p['sd'],(d-p['r']).min(),(b-p['r']).min(),np.linalg.norm(x-p['P0'],axis=1).max(),len(y)))
fmt=lambda y: json.dumps(R2(y)).replace('], [','], [')
i0=src.index('"id": "morevessels"'); head,g=src[:i0],src[i0:]
def item(n):              # the text of one entry {...}
    a=g.index('{"n": '+json.dumps(n)); d=0
    for i in range(a,len(g)):
        d+=g[i]=='{'; d-=g[i]=='}'
        if g[i]=='}' and d==0 or (d<=0 and i>a): return a,i+1
for n,v in out.items():
    a,b=item(n); t=g[a:b]; new=[]
    for sd,y in v:
        u=re.sub(r'"pts": \[\[.*?\]\]',lambda m:'"pts": '+fmt(y),t)
        if len(v)>1: u=u.replace(json.dumps(n),json.dumps(n.replace('{S}','Right' if sd=='R' else 'Left'))); u=re.sub(r'"sides": \[[^\]]*\], ','',u); u=re.sub(r'"mirrorX": true, ','',u)
        new.append(u)
    g=g[:a]+', '.join(new)+g[b:]
if '{S} superior epigastric artery' in g:
    a,b=item('{S} superior epigastric artery'); print('taken out:',g[a:b][:900]); g=g[:a]+g[b:].lstrip(', ')
open(REPO+'vascular/more3d.js','w').write(head+g)
