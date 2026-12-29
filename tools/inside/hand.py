# the true course of the arteries and nerves of the fingers: along both sides of each finger, on the palm side of the bone, just under the skin
import sys; from lib import *
unit=lambda v: v/np.linalg.norm(v)
HAND=[[(24464,24450,24459),(24466,24451,24455,24460),(24468,24452,24456,24461),(24470,24453,24457,24462),(24472,24454,24458,24463)],
      [(24465,65470,23951),(24467,71915,23938,23953),(24469,71908,23940,23955),(24471,71916,23942,23957),(24473,66791,23944,23959)]]
bone=lambda k: samples(stl('FMA%d'%k),80,2)[0]
def digit(B):
    c=[b.mean(0) for b in B]; d=B[-1]; w=np.linalg.svd(d-d.mean(0),full_matrices=False)[2]; ax=unit(w[0]*np.sign(w[0]@(c[-1]-c[-2]))+unit(c[-1]-c[-2]))
    up=np.mean(c[1:-1],0)-(c[0]+c[-1])/2; up=unit(up-(up@ax)*ax); thin=w[2]*np.sign(w[2]@up); thin=unit(thin-(thin@ax)*ax); back=unit(up*0.4+thin*0.6); return ax,unit(back-(back@ax)*ax)
class Finger:
    def __init__(s,B,palm,radial):
        s.B=B; s.own=np.concatenate(B); c=[b.mean(0) for b in B]; ax,back=digit(B); side=np.cross(ax,back); s.pts=[]; s.t=[]; s.back=[]; s.at=[]; c=[b.mean(0) for b in B]
        for j,b in enumerate(B):
            w=np.linalg.svd(b-b.mean(0),full_matrices=False)[2][0]; to=(c[j]-c[j-1]) if j else (c[1]-c[0]); w=w*np.sign(w@to); q=b@w; lo,hi=np.percentile(q,[1,99])
            for f in (0.08,0.25,0.42,0.58,0.75,0.92):
                m=abs(q-(lo+(hi-lo)*f))<(hi-lo)*0.06; p=b[m]; s.pts.append((p.max(0)+p.min(0))/2); s.at.append(j+f)
        s.pts=np.array(s.pts); s.at=np.array(s.at); T=np.gradient(s.pts,s.at,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; s.t=T
        if side@radial<0: side=-side
        S=side-(T@side)[:,None]*T; S/=np.linalg.norm(S,axis=1)[:,None]; s.rad=S; Bk=np.cross(S,T); Bk*=np.sign((Bk[-3:]@back).sum()); m=np.clip((1.2-s.at)/0.6,0,1)[:,None]; Bk=Bk*(1-m)-palm*m; Bk-=(Bk*T).sum(1)[:,None]*T; s.back=Bk/np.linalg.norm(Bk,axis=1)[:,None]
    def frame(s,a):
        g=lambda X: np.array([np.interp(a,s.at,X[:,k]) for k in range(3)]); return g(s.pts),unit(g(s.rad)),unit(g(s.back))
def exit_(field,p,d,kind,far=3.0):
    t=np.arange(0,far,0.02); x=p+d*t[:,None]
    if kind=='skin': v=field.depth(x)[0]; k=np.flatnonzero(v<0); return t[k[0]] if len(k) else far
    v=field.dist(x)[0]; k=np.flatnonzero(v<0); return t[k[-1]] if len(k) else 0.0
def place(S,O,F,a,sg,deg,dep,r):
    p,rad,back=F.frame(a); d=unit(np.cos(np.radians(deg))*sg*rad-np.sin(np.radians(deg))*back); ts=exit_(S,p,d,'skin'); q=F.own-p; al=q@d; off=np.linalg.norm(q-al[:,None]*d,axis=1); al=al[off<.16]; tb=float(np.clip(al.max(),0,ts-.05)) if len(al) else 0.2; lo=tb+r+0.04; hi=ts-r-0.06; t=ts-dep; t=(lo+hi)/2 if hi<lo else np.clip(t,lo,hi)
    if a>1.1: t=min(t,max(lo,tb+0.42))        # not into the finger or toe beside it
    return p+d*t,ts,tb,t
def palm_at(S,O,A,B,f,palm,dep):    # in the space between two metacarpals (f along them), dep under the skin of the palm
    p=(A.frame(f)[0]+B.frame(f)[0])/2; ts=exit_(S,p,palm,'skin',5); return p+palm*max(0.35,ts-dep)
