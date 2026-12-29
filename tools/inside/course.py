# course.py: control points of the nerves and vessels of the arms and legs from landmarks (right and left)
from limb import *
S=Skin(); O=Field('/tmp/anatomy-inside/bone.npz')
V={d['k']:d for d in json.load(open(REPO+'vascular/vessels.json'))['v']}; N={d['k']:d for d in json.load(open(REPO+'nervous-system/nerves.json'))['nerves']}
A_=lambda *a: np.array(a,float)
class Digits:
    "the fingers or toes of one side; u = 0 (thumb, big toe) .. 4, f = 0 base .. 1 head of the metacarpal or metatarsal"
    def __init__(s,Bs,palm,rad): s.palm=palm; s.F=[Finger(B,palm,r) for B,r in zip(Bs,rad)]
    def base(s,u,f):
        i=min(int(np.floor(u)),3) if u>=0 else 0; w=u-i; return s.F[i].frame(f)[0]*(1-w)+s.F[i+1].frame(f)[0]*w
    def pal(s,u,f,dep,mn=0.42): p=s.base(u,f); ts=exit_(S,p,s.palm,'skin',5); return p+s.palm*max(mn,ts-dep)
    def dor(s,u,f,dep,mn=0.3): p=s.base(u,f); ts=exit_(S,p,-s.palm,'skin',5); return p-s.palm*max(mn,ts-dep)
    def fin(s,i,a,sg,deg,dep,r=0.04): return place(S,O,s.F[i],a,sg,deg,dep,r)[0]
    def side(s,i,sg,deg,dep,A,r=0.04): return [s.fin(i,a,sg,deg,dep,r) for a in A]
    def pulp(s,i,a,dep): p,rad,back=s.F[i].frame(a); ts=exit_(S,p,-back,'skin',3); return p-back*max(0.2,ts-dep)
def hand(sd):
    sg=0 if sd=='right' else 1; Bs=[[bone(k) for k in ids] for ids in HAND[sg]]; C=[b[0].mean(0) for b in Bs]; fwd=unit(sum(unit(Bs[i][1].mean(0)-Bs[i][0].mean(0)) for i in range(1,5))); n=unit(np.cross(C[4]-C[1],fwd))
    tip=np.mean([Bs[i][-1].mean(0) for i in range(1,5)],0); palm=n*np.sign(n@(tip-np.mean([Bs[i][0].mean(0)+(Bs[i][1].mean(0)-Bs[i][0].mean(0))*2.6 for i in range(1,5)],0)))
    H=Digits(Bs,palm,[C[1]-C[4] if i else -(C[1]-C[0]) for i in range(5)]); H.fwd=fwd; H.rad=unit((C[1]-C[4])-((C[1]-C[4])@fwd)*fwd); return H
def arm(sd):
    s='_R' if sd=='right' else '_L'; H=hand(sd); F=Cut(sd,'radius','ulna',104.5,81.6); at=F.at; pal,dor=H.pal,H.dor; b=lambda w: bone_(w,sd).mean(0); m=lambda w: mus(w,sd).mean(0)
    P,D,R=H.palm,H.fwd,H.rad; Pi,Sc,Tz,Cp,Hm,Lu,Tq,Td=[b(w) for w in ('pisiform','scaphoid','trapezium','capitate','hamate','lunate','triquetral','trapezoid')]
    n=lambda k: [np.array(q) for q in N[k+s]['pts']]; v=lambda k: [np.array(q) for q in V[k+s]['pts']]
    deep=lambda u,f,h=0.62: H.base(u,f)+P*h                                      # on the bones of the palm, under the tendons
    o={}; r={}
    import prox; up,ur,Umed,Uuln,Urad,Ubas,Uceph=prox.upper(); m_=(lambda L: L) if sd=='right' else (lambda L: [q*A_(-1,1,1)+A_(-.1,0,0) for q in L]); up={k:m_(L) for k,L in up.items()}; Umed,Uuln,Urad,Ubas,Uceph=[m_(L) for L in (Umed,Uuln,Urad,Ubas,Uceph)]
    # ---- nerves
    div=Urad[-1]; T1=(Pi+Sc)/2+P*0.35+R*0.25; T2=(Hm+Tz)/2+P*0.95+R*0.1; ME=pal(1.75,0.10,1.05); E1=pal(0.92,0.34,0.85)
    med=[at(.08,dict(PT=1)),at(.22,dict(FDS=.55,FDP=.45)),at(.42,dict(FDS=.55,FDP=.45)),at(.62,dict(FDS=.6,FDP=.4)),at(.8,dict(FDS=.55,FCR=.45)),at(.93,dict(FCR=.45,PL=.3,FDS=.25))]
    o['n_med']=Umed+med[1:]+[T1,T2,ME]; o['n_med1']=[T1*.5+T2*.5+R*.08,T2+R*.1,ME+R*.12+D*.1,E1]
    APB,OPP,FPBs,FPBd,ADM,FDMB,ODM,ADo,ADt=[m(w) for w in ('abductor pollicis brevis','opponens pollicis','superficial head&flexor pollicis brevis','deep head&flexor pollicis brevis','abductor digiti minimi&hand','flexor digiti minimi brevis&hand','opponens digiti minimi&hand','oblique head&adductor pollicis','transverse head&adductor pollicis')]
    rm=[ME+R*.1,ME*.55+(FPBs+D*.6)*.45+P*.15,FPBs-D*.1+P*.05,APB*.6+OPP*.4]; o['n_rmb']=rm; o['mb_op']=[rm[2],rm[2]*.4+OPP*.6,OPP+D*.2]; o['mb_fpbs']=[rm[1]*.4+rm[2]*.6,FPBs+D*.15,FPBs+R*.3]
    fing=(1.4,1.62,1.85,2.1,2.4,2.7,3.05,3.35); th=(1.15,1.45,1.8,2.15,2.45); NV=(36,0.27); 
    def dig(i,sg,A=None,ang=NV,rr=0.04): x=H.side(i,sg,ang[0],ang[1],A or (fing if i else th),rr); return x+[H.pulp(i,3.62 if i else 2.62,0.3)+H.F[i].frame(3.6 if i else 2.6)[1]*sg*0.16]
    com=lambda u,dep=0.62: [pal(u,.42,dep+.08),pal(u,.74,dep),pal(u,1.0,dep-.06)]
    o['n_pdig_m_1']=[E1,H.fin(0,.72,1,82,.55),H.fin(0,.95,1,62,.36)]+dig(0,1); o['n_pdig2_1']=[E1,H.fin(0,.8,-1,48,.5)]+dig(0,-1)
    o['n_pdig_m_2']=[E1,pal(.98,.62,.6),pal(.86,.92,.5)]+dig(1,1); o['n_pdig2_2']=[ME]+com(1.5)+dig(1,-1); o['n_pdig_m_3']=[ME]+com(1.5)+dig(2,1)
    o['n_pdig2_3']=[ME]+com(2.5)+dig(2,-1); o['n_pdig_m_4']=[ME]+com(2.5)+dig(3,1)
    o['mb_lum12']=[pal(.98,.62,.6),pal(1.0,.7,.95),pal(1.05,.8,1.05)]
    UE=Pi+R*.62+D*.95+P*.12; US=pal(3.45,.2,.72)
    o['n_uln']=Uuln+[at(.12,dict(FCU=1)),at(.3,dict(FCU=.5,FDP=.5)),at(.52,dict(FCU=.5,FDP=.5)),at(.75,dict(FCU=.7,FDS=.3)),at(.92,dict(FCU=1),r=.42,f=-.05),Pi+R*.62+P*.1,UE]
    o['n_usb']=[UE,(UE+US)/2+P*.05,US]; o['n_pdig_u_5']=[US]+com(3.5)+dig(3,-1); o['n_pdig2_6']=[US]+com(3.5)+dig(4,1); o['n_pdig_u_6']=[US*.6+UE*.4,pal(4,.35,.75)-R*.05,pal(4,.7,.55)-R*.2,pal(4,.95,.45)-R*.3]+dig(4,-1)
    da=[deep(3.35,.12,.7),deep(2.5,.17),deep(1.5,.2),deep(.8,.22,.35)]; o['n_udb']=[UE,Hm+D*.75+P*.75]+da; o['mb_adm']=[UE,(UE+ADM)/2,ADM]; o['mb_fdmh']=[Hm+D*.75+P*.75,FDMB]; o['mb_odmh']=[Hm+D*.75+P*.75,ODM]
    o['mb_lum34']=[da[1]*.7+da[0]*.3,pal(2.8,.42,1.1),pal(2.8,.6,1.05)]; o['mb_dio']=[da[2],deep(1.5,.42,.05),deep(1.5,.55,-.1)]; o['mb_pio']=[da[1],deep(2.5,.42,.32),deep(2.5,.55,.25)]; o['mb_addp']=[da[2]*.4+da[3]*.6,ADo*.8+da[3]*.2,ADo+D*.3]; o['mb_addpt']=[da[2]*.8+da[3]*.2,(da[2]+ADt)/2,ADt]; o['mb_fpbd']=[da[3],(da[3]+FPBd)/2,FPBd]
    o['n_upcb']=[at(.72,dict(FCU=.7,FDS=.3)),at(.88,dict(FCU=.7,FDS=.3),f=.35),pal(3.55,.02,.3),pal(3.4,.3,.25),pal(3.3,.52,.25)]; o['n_mpcb']=[at(.74,dict(FDS=.55,FCR=.45)),at(.9,dict(FCR=.55,PL=.45),f=.25),pal(1.55,.0,.3),pal(1.8,.25,.25),pal(2.0,.48,.25)]
    ul=lambda t,r_,f_: at(t,dict(B2=1),r=r_,f=f_)
    o['n_udcb']=[at(.7,dict(FCU=.7,FDS=.3)),at(.8,dict(FCU=1),r=-.1,f=-.4),ul(.93,-.75,-.45),dor(3.95,.03,.3),dor(3.65,.45,.25),dor(3.6,.85,.25),H.fin(4,1.5,1,-62,.2),H.fin(4,1.95,1,-60,.2)]
    ES=dor(.78,.02,.28); o['n_rad']=Urad
    o['n_srad']=[div,at(.1,dict(BR=.6,SUP=.4)),at(.25,dict(BR=.6,PT=.4)),at(.42,dict(BR=.7,ECRL=.15,FCR=.15)),at(.58,dict(BR=.7,ECRL=.3)),at(.74,dict(BR=.45,APL=.55)),at(.9,dict(B1=1),r=.85,f=-.35),Tz-P*.55+R*.55,ES]
    o['n_srdd_1']=[Tz-P*.55+R*.55,H.fin(0,.35,1,-50,.25),H.fin(0,.8,1,-58,.22),H.fin(0,1.3,1,-60,.2),H.fin(0,1.85,1,-60,.18)]; o['n_srdd_2']=[ES,dor(1.0,.4,.24),dor(1.0,.8,.22),H.fin(1,1.35,1,-66,.18),H.fin(1,1.95,1,-62,.17)]
    o['n_lcfa']=up['n_musc'][-1:]+[at(.1,dict(BR=1),f=.9),at(.35,dict(BR=1),f=.7),at(.62,dict(BR=1),f=.4),at(.88,dict(BR=1),f=.25),pal(.45,.02,.3)]
    o['n_ain']=[med[1]*.8+med[2]*.2,at(.38,dict(FPL=.5,FDP=.5)),at(.55,dict(FPL=.5,FDP=.5),f=-.25),at(.75,dict(MID=1),f=.35),at(.87,dict(PQ=.7,MID=.3))]
    sup=lambda t,r_,f_: at(t,dict(B1=1),r=r_,f=f_); o['n_pin']=[div,sup(.02,.95,.35),sup(.1,.85,-.45),sup(.2,.25,-.85),at(.32,dict(ED=.5,APL=.5)),at(.5,dict(ED=.45,EPL=.55)),at(.7,dict(ED=.4,EPL=.3,EI=.3)),at(.9,dict(B1=1),r=-.45,f=-.72),Lu*.5+Sc*.5-P*.75]
    o['mb_ecrb']=[div*.35+sup(.02,.95,.35)*.65,m_([A_(-24.6,101.0,8.2)])[0],m_([A_(-24.9,97.3,7.9)])[0]]
    AA=lambda t: m_([np.array([float(x) for x in q.split(',')]) for q in t.split()])
    o['mb_anc']=AA('-20.9,117.3,5.5 -20.9,115.2,4.8 -21.2,112.0,4.3 -21.9,108.4,4.4 -22.5,105.6,4.9 -22.4,103.7,5.6'); o['mb_ecrl']=AA('-23.1,107.6,7.9 -23.7,105.0,8.1 -24.4,102.2,7.9 -24.9,99.8,7.7'); o['mb_br']=AA('-23.1,108.8,7.6 -23.6,106.9,7.9 -24.1,104.6,8.1 -24.6,102.4,8.2')
    o['mb_ei']=[at(.72,dict(ED=.4,EPL=.3,EI=.3)),at(.82,dict(EI=.7,ED=.3)),at(.87,dict(EI=1))]; o['mb_pq']=[at(.8,dict(MID=.6,PQ=.4),f=.15),at(.86,dict(PQ=1))]
    # ---- vessels
    RE=at(.985,dict(B1=1),r=.35,f=.85); snuf=[Sc*.5+Tz*.5+R*.75-P*.1,Tz*.6+Td*.4-P*.75+R*.25,H.base(.55,.1)-P*.45]; dp=[deep(.78,.17,.28),deep(1.5,.15,.6),deep(2.5,.12,.6),deep(3.3,.08,.7)]
    o['rad']=v('rad')[:1]+[at(.1,dict(BR=.45,PT=.55)),at(.28,dict(BR=.5,FCR=.5)),at(.48,dict(BR=.5,FCR=.5)),at(.7,dict(BR=.5,FCR=.5)),at(.88,dict(BR=.45,FCR=.55),f=-.05),RE]; r['rad']=[.15,.145,.14,.135,.13,.125,.12]
    o['radsn']=[RE]+snuf+[dp[0]]; r['radsn']=[.115,.105,.1,.095,.09]; o['dpa_arch']=dp; r['dpa_arch']=[.09,.08,.07,.06]
    UA=Pi+R*.98+P*.22; UB=Pi+R*.95+D*.95+P*.3; o['uln']=v('uln')[:1]+[at(.08,dict(PT=.6,FDP=.4)),at(.22,dict(FDS=.5,FDP=.5),r=-.2),at(.38,dict(FCU=.35,FDS=.3,FDP=.35)),at(.55,dict(FCU=.45,FDS=.3,FDP=.25),r=.15),at(.75,dict(FCU=.6,FDS=.4),r=.12),at(.92,dict(FCU=1),r=.75,f=0),UA,UB]; r['uln']=[.16,.155,.15,.145,.14,.135,.13,.12,.12]
    arch=[UB,pal(3.35,.2,.72),pal(3.0,.4,.66),pal(2.3,.5,.64),pal(1.6,.44,.66),pal(1.1,.26,.75)]; o['spa_arch']=arch; r['spa_arch']=[.115,.11,.105,.1,.09,.075]
    o['spbr']=[at(.93,dict(BR=.45,FCR=.55)),Sc+P*.95+R*.35,pal(.8,.02,.75),arch[-1]]; r['spbr']=[.05]*4
    AV=(16,0.3); da_=lambda u: com(u,.66)[1:]
    o['dig2']=[pal(1.62,.45,.66)]+da_(1.5)+dig(1,-1,ang=AV,rr=.06); o['dig3']=[pal(2.5,.49,.64)]+da_(2.5)+dig(2,-1,ang=AV,rr=.06); o['dig4']=[pal(2.5,.49,.64)]+da_(2.5)+dig(3,1,ang=AV,rr=.06); o['dig5']=[pal(3.2,.3,.68)]+da_(3.5)+dig(4,1,ang=AV,rr=.06)
    pp=[dp[0],H.fin(0,.5,-1,60,.9,.06),H.fin(0,.85,-1,52,.55,.06)]; o['dig1']=pp+dig(0,-1,ang=AV,rr=.06); X={}
    X['dig1b']=('dig1',pp[2:]+[H.fin(0,1.0,1,78,.4,.06)]+dig(0,1,ang=AV,rr=.06)); X['dig2b']=('dpa_arch',[dp[0]*.7+dp[1]*.3,deep(.85,.5,.5),deep(.75,.85,.45)]+dig(1,1,ang=AV,rr=.06)); X['dig3b']=('dig2',da_(1.5)[-1:]+dig(2,1,ang=AV,rr=.06)); X['dig4b']=('dig5',da_(3.5)[-1:]+dig(3,-1,ang=AV,rr=.06)); X['dig5b']=('spa_arch',[arch[0]*.5+arch[1]*.5,pal(4,.4,.75)-R*.1,pal(4,.75,.55)-R*.25,pal(4,.96,.42)-R*.32]+dig(4,-1,ang=AV,rr=.06))
    o['pcarp']=[at(.9,dict(BR=.45,FCR=.55),f=-.05),at(.945,dict(B1=1),r=.1,f=.72),at(.95,dict(MID=1),f=.55),at(.945,dict(B2=1),r=.1,f=.62),at(.9,dict(FCU=1),r=.75)]; o['dcarp']=[snuf[1],Td-P*.72,Cp-P*.78,Hm-P*.8,Tq-P*.65-R*.25]
    o['aint']=v('aint')[:1]+[at(.22,dict(MID=1),f=.3),at(.45,dict(MID=1),f=.3),at(.68,dict(MID=1),f=.3),at(.86,dict(MID=1),f=.32)]; o['pint']=v('pint')[:1]+[at(.17,dict(MID=1),f=-.35),at(.32,dict(ED=.45,APL=.55)),at(.52,dict(ED=.45,EPL=.55)),at(.72,dict(ED=.4,EPL=.3,EI=.3)),at(.93,dict(B1=1),r=-.5,f=-.75)]
    sh=lambda L,a,f_: [q+R*a+A_(0,0,f_) for q in L][::-1]
    o['radv']=sh(o['rad'][1:],.24,-.06)+v('radv')[-1:]; o['ulnv']=sh(o['uln'][1:-1],.25,-.1)+v('ulnv')[-1:]
    c0=dor(.85,.1,.3); b0=dor(3.85,.05,.3); ve=lambda k: v(k)
    o['ceph']=[c0,at(.93,dict(B1=1),r=.9,f=-.25),at(.72,dict(BR=.6,APL=.4),r=.35),at(.45,dict(BR=1),r=.5,f=.55),at(.18,dict(BR=1),r=.3,f=1.1)]+Uceph
    o['bas']=[b0,ul(.93,-.6,-.6),at(.72,dict(FCU=.6,ECU=.4),r=-.7),at(.45,dict(FCU=1),r=-.5,f=.5),at(.18,dict(FCU=.5,FCR=.5),r=-.5,f=.8)]+Ubas
    o['dvnh']=[dor(3.0,.62,.24),dor(2.5,.66,.24),dor(2.0,.6,.24),dor(1.5,.5,.24),dor(1.1,.3,.26),c0]; o['dvnh2']=[dor(3.0,.62,.24),dor(3.4,.5,.24),dor(3.75,.28,.26),b0]
    o['mav']=[pal(1.9,-.0,.3),at(.88,dict(PL=.6,FDS=.4),f=.5),at(.65,dict(FCR=.5,PL=.5),f=.5),at(.4,dict(FCR=.5,PL=.5),f=.6),at(.15,dict(FCR=.6,PT=.4),f=.9)]+ve('mav')[-1:]
    mc=up.pop('n_mcf'); o.update(up); r.update(ur); o['n_mcf']=mc+[at(.25,dict(FCU=.4,FCR=.6),f=1.1),at(.5,dict(FCU=.6,FCR=.4),f=.8),at(.75,dict(FCU=.7,FDS=.3),f=.7),at(.92,dict(FCU=1),f=.35)]
    o['mcv']=[o['ceph'][4],m_([A_(-22.6,103.2,10.2)])[0],m_([A_(-20.4,104.4,9.9)])[0],o['bas'][5]*.8+o['bas'][6]*.2]; o['mav'][-1]=o['mcv'][1]
    return o,r,X,H
if __name__=='__main__':
    import time,pickle; t=time.time(); G={}
    for sd in ('right',): G[sd]=arm(sd)[:3]
    pickle.dump(G,open('arm.pkl','wb')); print(len(G['right'][0]),'courses',round(time.time()-t,1),'s')
    sys.exit()
    for k in a:
        p,q=np.array(a[k]),np.array(b[k]).copy(); q[:,0]=-0.1-q[:,0]; d=np.linalg.norm(p-q,axis=1).max(); 
        if d>0.25: print('  sides differ',k,round(d,2),np.linalg.norm(p-q,axis=1).round(1))
