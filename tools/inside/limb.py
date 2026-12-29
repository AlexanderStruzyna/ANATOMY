# limb.py: the true courses of the nerves and vessels of forearm, hand, leg and foot, laid along the bones and tendons of the body itself
import sys; from hand import *; from solid import Field
Bz=np.load('/tmp/anatomy-inside/bone.npz'); Mz=np.load('/tmp/anatomy-inside/muscle.npz'); BN=[str(x).lower() for x in Bz['names']]; MN=[str(x).lower() for x in Mz['names']]
_c={}
def part(z,names,words,sd):
    k=(id(z),words,sd)
    if k not in _c:
        w=words.split('+'); ii=[i for i,n in enumerate(names) if sd in n and any(all(t in n for t in q.split('&')) for q in w)]
        assert ii,(words,sd); _c[k]=z['c'][np.isin(z['w'],ii)].astype(float)
    return _c[k]
bone_=lambda w,sd: part(Bz,BN,w,sd)
mus=lambda w,sd: part(Mz,MN,w,sd)
MUS=dict(FDS='flexor digitorum superficialis',FDP='flexor digitorum profundus',FPL='flexor pollicis longus',FCR='flexor carpi radialis',FCU='flexor carpi ulnaris',PL='palmaris longus',BR='brachioradialis',PT='pronator teres',PQ='pronator quadratus',SUP='supinator',
  ED='extensor digitorum&hand+extensor digitorum',EPL='extensor pollicis longus',APL='abductor pollicis longus',EI='extensor indicis',ECRL='extensor carpi radialis longus',ECU='extensor carpi ulnaris',
  TA='tibialis anterior',EHL='extensor hallucis longus',EDL='extensor digitorum longus',FL='fibularis longus',FB='fibularis brevis',SOL='soleus',GM='medial head&gastrocnemius',GL='lateral head&gastrocnemius',TP='tibialis posterior',FDL='flexor digitorum longus',FHL='flexor hallucis longus',PO='popliteus',
  ABH='abductor hallucis',FDB='flexor digitorum brevis',QP='flexor accessorius',SM='semimembranosus',ST='semitendinosus',BF='biceps femoris',GR='gracilis',SA='sartorius')
class Cut:
    "cross-sections of an arm or a leg at height y"
    def __init__(s,sd,b1,b2,y0,y1): s.sd=sd; s.b1,s.b2,s.y0,s.y1=b1,b2,y0,y1
    def y(s,t): return s.y0+(s.y1-s.y0)*t
    def of(s,P,y,hw=0.6):
        for h in (hw,1.2,2.5,5):
            m=abs(P[:,1]-y)<h
            if m.sum()>6: c=P[m].mean(0); c[1]=y; return c
        c=P[abs(P[:,1]-y).argmin()].copy(); return c
    def ax(s,t):   # center, toward bone 1, forward
        y=s.y(t); a=s.of(bone_(s.b1,s.sd),y); b=s.of(bone_(s.b2,s.sd),y); r=a-b; r[1]=0; r=unit(r); f=np.cross(r,[0,1,0]); f*=np.sign(f[2]); return (a+b)/2,r,f,a,b
    def at(s,t,mix,r=0,f=0):
        y=s.y(t); c,ra,fo,a,b=s.ax(t); p=np.zeros(3); W=0
        for k,w in mix.items(): q={'B1':a,'B2':b,'MID':c}.get(k); q=s.of(mus(MUS[k],s.sd),y) if q is None else q; p+=w*q; W+=w
        return p/W+ra*r+fo*f
