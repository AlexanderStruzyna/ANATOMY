# cranial nerves: roots on the measured brainstem, courses kept clear of the brain. x counted outward. Prints the table for brain-sim/brainbase.js
import sys,json; sys.path.insert(0,'/tmp/q/br')
from vox import *; from under import crom,clear
Z=np.load('/tmp/q/br/f.npz'); al=Z['al']; ds=Z['ds']; gs=Z['gs']; X,Y,ZZ=[LO[i]+H*(np.arange(N[i])+.5) for i in range(3)]
def axis(y):                                  # middle of the brainstem at a height (pons and medulla only)
    j=int((y-LO[1])/H); m=gs[:,j]&(ZZ<1.2)[None,:]&(np.abs(X)<2.1)[:,None]; return np.array([0,y,ZZ[m.any(0)].min()/2+ZZ[m.any(0)].max()/2])
def root(s,y,a,sink=.03):                     # surface point at height y in direction a (degrees from straight ahead toward the side)
    c=axis(y); d=np.array([s*np.sin(np.radians(a)),0,np.cos(np.radians(a))]); t=np.arange(3.2,0,-.02); q=c+d*t[:,None]; i=np.argmax(at(ds,q)<0); return q[i]-d*sink
def line(s,P,r,gap=.6,keep=2,it=14,first=True):
    P=np.array([p if isinstance(p,np.ndarray) else np.array(p,float)*[s,1,1] for p in P]); Q=crom(P); g=np.full(len(Q),r*gap); g[:keep]=-9; Q=clear(Q,al,g,it=it,ends=(False,False)); return Q
def thin(Q,tol=.012):
    from emit import dp
    k=dp(Q,tol); return np.round(Q[k],3).tolist()
def nerves(s):
    o={}
    def add(k,P,r0,r1,**w): Q=line(s,P,max(r0,r1),**w); o.setdefault(k,[]).append([round(r0,3),round(r1,3),thin(Q)]); return Q
    # III between posterior cerebral and superior cerebellar artery
    J=[.6,-5.07,1.32]
    add('III',[root(s,-5.02,20),J,[1.0,-5.13,2.0],[1.4,-5.26,2.75],[1.72,-5.42,3.4],[1.84,-5.4,4.1],[1.75,-5.22,4.9]],.095,.09)
    for y,a in ((-4.9,16),(-5.1,14),(-5.14,24),(-4.95,27)): add('III',[root(s,y,a),np.array([.48*s,(y-5.07)/2,1.16]),np.array(J)*[s,1,1]+[0,.02*(y+5),0]],.035,.05)
    add('IV',[[.22,-4.62,-1.62],[.8,-4.72,-1.75],[1.4,-4.9,-1.4],[1.85,-5.02,-.8],[2.02,-5.1,.0],[1.98,-5.18,1.0],[1.88,-5.28,2.0],[1.84,-5.36,2.9],[1.88,-5.3,3.6],[1.78,-5.08,4.9]],.042,.04)
    # V: a thick sensory root of many fibers and a thin motor root, to the ganglion in Meckel's cave
    G=np.array([2.42*s,-6.28,2.02]); rng=np.random.default_rng(5+(s>0))
    for i in range(13):
        a=i*2.4; d=.15*np.sqrt((i+.5)/13); u,v=d*np.cos(a),d*np.sin(a); a0=root(s,-6.0+v*1.1,62-u*38); m=np.array([s*(2.02+u*.55),-6.1+v,.72+u*.9]); add('V',[a0,m,np.array([s*(2.24+u*.8),-6.18+v*.8,1.35+u*.4]),G+[u*1.5*s,v*.5,-.12]],.055,.05,keep=3,gap=.2)
    add('V',[root(s,-5.72,56),[1.95,-5.86,.75],[2.12,-6.0,1.35],[2.24,-6.36,1.95]],.04,.035)
    for i,P in enumerate(([[2.36,-6.24,2.05],[2.15,-5.98,2.6],[1.98,-5.7,3.2],[1.95,-5.55,3.7]],[[2.46,-6.3,2.1],[2.45,-6.22,2.7],[2.4,-6.12,3.3],[2.4,-6.05,3.8]],[[2.56,-6.34,2.0],[2.72,-6.6,2.15],[2.8,-6.95,2.25],[2.84,-7.3,2.32]])): add('V',[np.array(p,float)*[s,1,1] for p in P],(.075,.1,.115)[i],(.07,.09,.1)[i])
    add('VI',[root(s,-7.08,16),[.42,-6.85,1.02],[.55,-6.5,1.42],[.85,-6.15,2.0],[1.2,-5.98,2.65],[1.55,-5.84,3.3],[1.66,-5.62,4.0],[1.72,-5.28,4.9]],.05,.05); add('VI',[root(s,-7.12,23),[.45,-6.95,.88],[.47,-6.7,1.2]],.028,.03)
    # VII and VIII to the inner ear canal
    add('VII',[root(s,-6.92,74),[1.95,-6.88,.05],[2.6,-6.86,.24],[3.35,-6.86,.36]],.062,.06); add('VII',[root(s,-6.95,79),[1.98,-6.92,-.06],[2.6,-6.92,.12],[3.35,-6.92,.26]],.022,.022)
    for y,a,dy,dz in ((-7.02,82,-.04,0),(-7.1,86,-.13,.02),(-7.0,90,-.03,-.11)): add('VIII',[root(s,y,a),[1.98,-6.97+dy*.7,-.17+dz],[2.6,-6.96+dy*.8,.02+dz],[3.35,-6.96+dy*.8,.16+dz]],.055,.052)
    # IX, X, XI: rootlets behind the olive to the jugular foramen
    J9,J10,J11=[2.0,-7.62,-.86],[2.15,-7.98,-1.12],[2.6,-8.42,-1.62]
    add('IX',[root(s,-7.5,84),J9,[2.9,-7.98,-1.22],[3.75,-8.3,-1.7]],.03,.055)
    for y in (-7.4,-7.6): add('IX',[root(s,y,86),[1.62,(y-7.6)/2,-.86],J9],.022,.03)
    add('X',[root(s,-7.95,88),J10,[3.0,-8.18,-1.45],[3.8,-8.42,-1.82]],.03,.08)
    for y in (-7.7,-7.78,-7.87,-8.03,-8.12,-8.2): add('X',[root(s,y,88+(-7.7-y)*8),[1.65,(y-7.95)/2,-1.12],J10],.02,.028)
    add('XI',[[.42,-11.5,-3.62],[.72,-10.6,-3.2],[1.0,-9.7,-2.72],[1.45,-8.95,-2.25],[1.95,-8.6,-1.9],J11,[3.2,-8.48,-1.82],[3.8,-8.55,-1.95]],.03,.06)
    for y,p in ((-11.1,[.6,-10.9,-3.35]),(-10.5,[.78,-10.35,-3.08]),(-9.95,[.93,-9.85,-2.8]),(-9.4,[1.15,-9.4,-2.52]),(-8.95,[1.45,-8.95,-2.25])): add('XI',[root(s,y,100),p],.018,.02)
    for y in (-8.32,-8.45,-8.58): add('XI',[root(s,y,96),[1.7,(y-8.45)/2,-1.6],J11],.02,.025)
    # XII: a row of rootlets in the groove before the olive, two bundles to its canal
    for i,y in enumerate((-7.62,-7.76,-7.9,-8.04,-8.18,-8.34,-8.5,-8.66,-8.82)):
        J=[1.42,-8.35,-.5] if i<5 else [1.45,-8.62,-.72]; add('XII',[root(s,y,34),[1.0,(y+J[1])/2-.02,(root(s,y,34)[2]+J[2])/2+.12],J],.02,.026)
    add('XII',[[1.42,-8.35,-.5],[1.75,-8.62,-.3],[2.1,-8.9,-.12]],.045,.05); add('XII',[[1.45,-8.62,-.72],[1.78,-8.78,-.42],[2.1,-8.96,-.16]],.045,.05)
    return o
if __name__=='__main__':
    T={k:nerves(s) for k,s in (('L',1),('R',-1))}; j=json.dumps(T,separators=(',',':')); j=j.replace('0.','.').replace('-.','-.') if 0 else j; open('/tmp/q/br/nerves.json','w').write(j); print(len(j),{k:(len(v),sum(len(x[2]) for x in v)) for k,v in T['L'].items()}); print(json.dumps(T['L']['III'][0])); print(json.dumps(T['L']['VI'][0]))
