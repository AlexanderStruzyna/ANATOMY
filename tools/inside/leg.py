# leg.py: the same for leg and foot
from course import *
def foot(sd):
    P_=lambda w: bone_(w,sd); T=['big toe','second toe','third toe','fourth toe','little toe']; M=['first','second','third','fourth','fifth']
    Bs=[[P_(M[i]+' metatarsal'),P_('proximal phalanx&'+T[i])]+([P_('middle phalanx&'+T[i])] if i else [])+[P_('distal phalanx&'+T[i])] for i in range(5)]
    C=[b[0].mean(0) for b in Bs]; fwd=unit(sum(unit(Bs[i][1].mean(0)-Bs[i][0].mean(0)) for i in range(5))); n=unit(np.cross(C[4]-C[0],fwd)); sole=n*np.sign(-n[1]); sole=unit(sole*0.4+A_(0,-1,0)*0.6)
    H=Digits(Bs,sole,[C[0]-C[4]]*5); H.fwd=fwd; H.med=unit(A_(1 if sd=='right' else -1,0,0)); return H
def leg(sd):
    s='_R' if sd=='right' else '_L'; H=foot(sd); F=Cut(sd,'tibia','fibula',40.6,6.0); at=F.at; pl,do=H.pal,H.dor; b=lambda w: bone_(w,sd).mean(0); m=lambda w: mus(w,sd).mean(0); D=H.fwd; UPW=A_(0,1,0); M_=H.med
    n=lambda k: [np.array(q) for q in N[k+s]['pts']]; v=lambda k: [np.array(q) for q in V[k+s]['pts']]
    Ta,Ca,Na,Cu,C1,C2,C3=[b(w) for w in ('talus','calcaneus','navicular','cuboid','medial cuneiform','intermediate cuneiform','lateral cuneiform')]
    mm=bone_('tibia',sd); mm=mm[mm[:,1]<7.2]; mm=mm[np.argsort(mm[:,0]*M_[0])[-60:]].mean(0); lm=bone_('fibula',sd); lm=lm[lm[:,1]<5.2].mean(0)      # the ankle bones
    L_=-M_; o={}; r={}; X={}
    A_BH,FDBm,QPm,ADQ,FDMf,ADho,ADht,DIO,FHB,L1,EDB,EHB=[m(w) for w in ('abductor hallucis','flexor digitorum brevis','flexor accessorius','abductor digiti minimi&foot','flexor digiti minimi brevis&foot','oblique head&adductor hallucis','transverse head&adductor hallucis','dorsal interossei&foot','medial head&flexor hallucis brevis','first lumbrical&foot','extensor digitorum brevis','extensor hallucis brevis')]
    import prox; th,tr=prox.thigh(); m_=(lambda L: L) if sd=='right' else (lambda L: [q*A_(-1,1,1)+A_(-.1,0,0) for q in L]); th={k:m_(L) for k,L in th.items()}; bif=th['pop'][-1]
    skin=lambda p,d,dep: p+d*max(0.1,exit_(S,p,d,'skin',5)-dep)
    # ---- behind and below the inner ankle
    TT=[at(.8,dict(FDL=.4,FHL=.4,SOL=.2),f=-.25),at(.92,dict(FDL=.5,FHL=.5),f=-.3)]; heel=Ca+UPW*.9; tun=(mm+heel)/2+A_(0,-.35,0); tun=skin(tun,M_,.75)            # tarsal tunnel
    tn2=skin(Ca+A_(0,.35,1.7),M_,1.15); dv=tn2
    tib=[at(.3,dict(SOL=.45,TP=.55)),at(.5,dict(SOL=.4,TP=.35,FDL=.25)),at(.66,dict(SOL=.35,FHL=.35,FDL=.3))]
    back=lambda q,a: q+A_(0,0,-a)-M_*a*.6
    o['n_tib']=th['tib_']+[back(q,.28) for q in tib+TT]+[tun+A_(0,-.1,-.3),tn2+A_(0,0,-.12)]
    # sole: between the first and the middle layer of muscles
    in_=lambda z,x,h: A_(x,h,z)
    mpA=[tn2,skin(Na*.45+Ca*.55,-UPW,1.35)+M_*.5,skin(C1*.7+C2*.3,-UPW,1.0),H.base(.45,.25)+H.palm*1.15]; 
    o['n_mpl']=mpA+[pl(.55,.62,.8)]; o['mpl']=[q+M_*.28+A_(0,.05,0) for q in mpA]+[pl(.12,.55,.85),pl(.05,.85,.7)]; r['mpl']=[.085,.08,.075,.07,.06,.05]
    b5=H.base(4,.08); lpA=[tn2+A_(0,-.05,-.1),(QPm+FDBm)/2+A_(0,0,-1.6),(QPm+FDBm)/2*.5+(b5+M_*1.2)*.5,b5+M_*.95+A_(0,-.55,0)]; arc=[pl(3.2,.2,1.35),pl(2.2,.24,1.75),pl(1.2,.26,1.95),pl(.62,.22,1.9)]
    o['n_lpl']=lpA; o['lpl']=[q+L_*.26 for q in lpA]+arc; r['lpl']=[.1,.098,.095,.09,.085,.08,.075,.07]
    o['n_lpld']=[lpA[-1]]+[q+A_(0,-.05,-.28) for q in arc]; o['n_lpls']=[lpA[-1],pl(3.75,.35,.7),pl(3.6,.6,.62)]
    toe=(1.25,1.5,1.85,2.3,2.7,3.05); big=(1.25,1.55,1.9,2.2); 
    def dig(i,sg,ang=(38,.24),rr=.035): 
        x=H.side(i,sg,ang[0],ang[1],toe if i else big,rr); return x+[H.pulp(i,3.4 if i else 2.5,.28)]
    com=lambda u: [pl(u,.45,.85),pl(u,.8,.7),pl(u,1.02,.55)]
    mp=o['n_mpl'][-1]; mq=o['n_mpl'][-2]
    o['n_pldig_1']=[mq,H.fin(0,.45,1,60,.75),H.fin(0,.85,1,52,.45)]+dig(0,1); o['n_pldig_2']=[mp,pl(.55,.85,.68),pl(.5,1.03,.52)]+dig(1,1); o['n_pldig_3']=[mp*.55+pl(1.5,.6,.8)*.45,pl(1.5,.82,.7),pl(1.5,1.03,.52)]+dig(2,1)
    ls=o['n_lpls'][-1]; o['n_cpd3']=[mp*.5+mq*.5,pl(1.7,.55,.85),pl(2.5,.85,.7),pl(2.5,1.03,.52)]+dig(3,1)[:3]; o['n_lplc']=[ls,pl(3.0,.72,.68),pl(2.55,.86,.68)]; o['n_pldig_4']=[ls,pl(3.5,.85,.62),pl(3.5,1.03,.5)]+dig(4,1); o['n_pldig_5']=[lpA[-1]*.4+ls*.6,H.fin(4,.6,-1,55,.45),H.fin(4,.95,-1,48,.35)]+dig(4,-1)
    X['n_pldig_1b']=('n_pldig_2',[pl(.5,1.03,.52)]+dig(0,-1)); X['n_pldig_2b']=('n_pldig_3',[pl(1.5,1.03,.52)]+dig(1,-1)); X['n_pldig_3b']=('n_cpd3',[pl(2.5,1.03,.52)]+dig(2,-1)); X['n_pldig_4b']=('n_pldig_4',[pl(3.5,1.03,.5)]+dig(3,-1))
    o['n_ical']=[lpA[0]*.7+lpA[1]*.3,skin(Ca+A_(0,-.4,.9),-UPW,1.25)+M_*.6,skin(Ca+A_(0,0,1.2),-UPW,1.2)+L_*1.0,ADQ+A_(0,0,-1.5)]; o['mb_fa']=[lpA[1],QPm+A_(0,-.2,-.6),QPm]; o['mb_ah']=[mpA[1],(mpA[1]+A_BH)/2,A_BH]; o['mb_fdb']=[mpA[2],FDBm+A_(0,.1,-.5),FDBm]
    o['mb_adq']=[lpA[2]*.6+lpA[3]*.4,ADQ*.5+lpA[3]*.5,ADQ+A_(0,0,1.0)]; o['mb_fdmf']=[o['n_lpls'][1],(FDMf+o['n_lpls'][1])/2,FDMf]; nd=o['n_lpld']; o['mb_addho']=[nd[3],ADho*.6+nd[3]*.4,ADho]; o['mb_addht']=[nd[2],pl(2.2,.6,1.2),ADht]
    o['mb_dif']=[nd[3],H.base(1.5,.45)+H.palm*.25,H.base(1.5,.62)]; o['mb_pif']=[nd[2],H.base(2.5,.45)+H.palm*.4,H.base(2.5,.6)+H.palm*.2]; o['mb_lumf']=[nd[2],pl(2.3,.5,1.0),pl(2.2,.68,.9)]; o['mb_lumf1']=[mp,L1*.6+mp*.4,L1]; o['mb_fhb']=[mq*.4+mp*.6,(mp+FHB)/2,FHB]
    o['n_mcal']=[next(a+(b-a)*(a[1]-9.3)/(a[1]-b[1]) for a,b in zip(o['n_tib'],o['n_tib'][1:]) if a[1]>9.3>=b[1]),o['n_tib'][-3]*.5+o['n_tib'][-2]*.5+M_*.25,skin(Ca+A_(0,1.0,-.9),M_,.3),skin(Ca+A_(0,-.8,-.9),M_,.28),skin(Ca+A_(0,-1,-.6),-UPW,.35)+M_*.5]
    # ---- vessels behind the leg
    art=lambda q: q+M_*.18+A_(0,0,.18); PT=[art(q) for q in tib+TT]+[tun+A_(0,.12,.28)]; tp0=th['tpt'][-1]; o['pta']=[tp0]+PT[1:]+[tn2+M_*.1+A_(0,.1,.1)]; r['pta']=list(np.linspace(.16,.12,len(o['pta'])))
    o['ptv']=[q+A_(0,-.1,-.3)+M_*.12 for q in o['pta'][1:]][::-1]+[tp0+A_(0,0,-.3)+M_*.2,th['popv'][0]*.5+th['popv'][1]*.5]
    fi=lambda t,r_,f_: at(t,dict(B2=1),r=r_,f=f_); per=[tp0,at(.36,dict(TP=.4,FHL=.35,SOL=.25)),fi(.55,.55,-.45),fi(.75,.55,-.5),fi(.9,.45,-.75)]; o['pera']=per; r['pera']=[.14,.13,.12,.11,.09]; o['perv']=[q+A_(0,0,-.22)+M_*.08 for q in per[1:]][::-1]+[tp0+A_(0,0,-.32)-M_*.05,th['popv'][0]*.5+th['popv'][1]*.5]
    o['mcalc']=[o['pta'][-1]*.4+o['pta'][-2]*.6,skin(Ca+A_(0,.9,-.4),M_,.4),skin(Ca+A_(0,-.7,-.7),M_,.35)]; o['lcalc']=[per[-1],lm+A_(0,-.2,-1.35),skin(Ca+A_(0,.8,-.6),L_,.4),skin(Ca+A_(0,-.7,-.7),L_,.35)]
    # ---- in front
    mem=lambda t,f_,r_=0: at(t,dict(MID=1),r=r_,f=f_)
    AT=[mem(.27,.4),mem(.45,.42),at(.62,dict(TA=.45,EHL=.35,MID=.2)),at(.8,dict(TA=.5,EHL=.5),f=-.1),at(.93,dict(EHL=.6,TA=.2,EDL=.2),f=-.15)]
    AK=skin(Ta+A_(0,1.2,1.6)+L_*.1,unit(A_(0,.45,1)),.8); DP=[skin(Ta*.35+Na*.65+L_*.35,unit(A_(0,1,.35)),.62),skin(C2+A_(0,0,-.2),unit(A_(0,1,.2)),.55),do(.62,.06,.62),do(.52,.22,.75)]
    o['ata']=[bif,m_([A_(-9.5,33.3,5.9)])[0],m_([A_(-10.0,32.5,7.6)])[0]]+AT+[AK]; r['ata']=[.165,.16,.158,.155,.15,.145,.14,.135,.13]; o['atv']=[q+L_*.26+A_(0,0,-.05) for q in o['ata'][2:]][::-1]+[o['ata'][1]+A_(0,.2,-.1),th['popv'][0]*.8+th['popv'][1]*.2]
    o['dpa']=[AK]+DP[1:] if DP[0][1]>AK[1] else [AK]+DP; r['dpa']=list(np.linspace(.13,.09,len(o['dpa'])))
    o['n_dfn']=[th['n_cfn'][-1],at(.17,dict(FL=.4,EDL=.6)),at(.24,dict(EDL=.5,TA=.3,MID=.2))]+[q+L_*(.3 if i<3 else .22) for i,q in enumerate(AT)]+[AK+L_*.24]+[q+L_*.22 for q in DP[:2]]+[do(.62,.02,.6)+L_*.12]
    o['n_dfnw']=[o['n_dfn'][-1],do(.5,.35,.5),do(.5,.75,.38),do(.5,1.02,.26),H.fin(0,1.35,-1,-35,.16)]; o['fdma']=[DP[-1]*.5+DP[-2]*.5,do(.5,.45,.55),do(.5,.78,.42),do(.5,1.03,.3)]; r['fdma']=[.05,.045,.04,.035]
    o['arcua']=[DP[1]*.3+DP[2]*.7,do(1.5,.08,.45),do(2.5,.1,.42),do(3.5,.12,.38),do(3.9,.2,.32)]; r['arcua']=[.055,.05,.045,.04,.035]; o['ltars']=[DP[0],skin(Na*.6+Cu*.4,unit(A_(0,1,.2)+L_*.4),.55),skin(Cu,unit(A_(0,1,.1)+L_*.6),.5),skin(Cu+A_(0,-.2,1.3),unit(A_(0,.8,.1)+L_),.42)]
    o['mb_edb']=[o['n_dfn'][-3],EDB*.5+o['n_dfn'][-3]*.5,EDB+A_(0,0,-1)]; o['mb_ehb']=[o['n_dfn'][-2],EHB*.5+o['n_dfn'][-2]*.5,EHB]
    # superficial fibular nerve and the skin nerves of the back of the foot
    sf=[at(.32,dict(FL=.6,EDL=.4)),at(.5,dict(FL=.4,EDL=.3,FB=.3)),at(.66,dict(EDL=.5,FL=.25,FB=.25),f=.6),at(.82,dict(EDL=.7,FB=.3),f=.8),skin(at(.96,dict(EDL=1)),unit(A_(0,0,1)+L_*.55),.35)]
    fork=skin(Ta*.4+Na*.6+L_*1.0+A_(0,.5,0),unit(A_(0,1,.5)+L_*.4),.3); o['n_sfn']=th['n_cfn'][-1:]+sf+[fork]; mid=do(2.4,.15,.24); med=skin(C2*.6+C1*.4,unit(A_(0,1,.2)),.26)
    td=lambda i,sg,a0=1.2: [H.fin(i,a,sg,-42,.15,.03) for a in ((a0,1.6,2.1,2.6) if i else (a0,1.6,2.1))]
    o['n_mdcf']=[fork,med,do(.1,.3,.22)+M_*.1,do(-.0,.75,.22)+M_*.12]+td(0,1); o['n_idcf']=[fork,mid,do(2.9,.55,.2)]
    o['n_ddig_2']=[med*.6+fork*.4,do(1.0,.3,.22),do(1.35,.75,.2),do(1.48,1.02,.18)]+td(1,-1,1.3); o['n_ddig_3']=[fork*.3+mid*.7,do(2.3,.4,.22),do(2.45,.8,.2),do(2.5,1.02,.18)]+td(2,-1,1.3); o['n_ddig_4']=[mid*.4+o['n_idcf'][-1]*.6,do(3.2,.65,.2),do(3.45,.9,.18),do(3.5,1.05,.18)]+td(3,-1,1.3)
    # saphenous, sural, small and great saphenous vein
    gA=skin(mm+A_(0,.35,1.15)*1.0-M_*.6,unit(M_+A_(0,.15,.6)),.32); ti=lambda t,r_,f_: at(t,dict(B1=1),r=r_,f=f_)
    G=[gA,skin(ti(.84,0,.1),unit(M_+A_(0,0,.25)),.35),skin(ti(.6,0,-.2),M_,.4),skin(ti(.33,0,-.5),unit(M_+A_(0,0,-.1)),.42),skin(ti(.08,0,-1.0),unit(M_+A_(0,0,-.25)),.45)]; kn=skin(m_([A_(-7.4,44.2,2.9)])[0],unit(M_+A_(0,0,-.35)),.5)
    arD=[do(3.2,.72,.22),do(2.4,.78,.22),do(1.5,.8,.22),do(.7,.72,.22),do(.05,.5,.24)+M_*.12,do(-.0,.1,.26)+M_*.2,skin(Na+A_(0,.3,0),unit(M_+A_(0,.8,.2)),.3)]
    o['dvarch']=arD+[gA]; o['gsv']=G+[m_([A_(-3.75,38.6,4.4)])[0]]+th['gsv_']; r['gsv']=list(np.linspace(.16,.24,len(o['gsv'])))
    Pn=[q+A_(0,0,-.32) for q in G]; o['n_saph']=th['saph_']+Pn[::-1]+[skin(Na+A_(0,-.1,-.1),unit(M_+A_(0,.5,.2)),.28)]
    ach=lambda t,x,dep: skin(at(t,dict(SOL=1)) if t<.8 else A_(at(t,dict(FHL=1))[0],F.y(t),Ca[2]+.2),unit(A_(0,0,-1)+L_*x),dep)
    sA=skin(lm+A_(0,.9,-1.0),unit(L_+A_(0,0,-.75)),.32); SS=[skin(Cu+A_(0,.1,-.6),unit(L_+A_(0,.35,0)),.3),skin(lm+A_(0,-1.5,-.35),unit(L_+A_(0,0,-.2)),.3),sA,ach(.8,.55,.35),ach(.6,.3,.4),ach(.42,.08,.42),m_([A_(-8.3,33,-.1)])[0],m_([A_(-8.15,38,.35)])[0],m_([A_(-8.1,41,1.6)])[0]]
    o['latmv']=[do(3.2,.72,.22),do(3.85,.5,.24),do(4,.1,.28)+L_*.1,SS[0]]; o['ssv']=SS+v('ssv')[-1:]+[]; o['ssv']=SS+[th['popv'][3]*.7+th['popv'][4]*.3]; r['ssv']=list(np.linspace(.12,.17,len(o['ssv'])))
    q0=th['n_msc'][-1]; o['n_sur']=[q0]+[q+L_*.22+A_(0,.1,.05) for q in SS[1:-2][::-1]]+[SS[0]+A_(0,-.25,.1)]; o['n_ldc']=[o['n_sur'][-1],do(4,.12,.28)+L_*.22,H.fin(4,.6,-1,0,.24),H.fin(4,1.2,-1,-10,.18),H.fin(4,1.8,-1,-15,.16)]; o['n_lcal']=[o['n_sur'][-3]*.6+o['n_sur'][-2]*.4,skin(Ca+A_(0,.7,-1.2),unit(L_+A_(0,0,-.5)),.28),skin(Ca+A_(0,-.6,-1.1),unit(L_+A_(0,0,-.4)),.26)]
    o['n_mcrc']=[Pn[-1]*.6+Pn[-2]*.4,skin(ti(.3,0,.1),unit(M_+A_(0,0,.7)),.26),skin(ti(.5,0,.2),unit(M_+A_(0,0,.9)),.25)]
    o['perfv1']=[G[1]*.7+G[0]*.3,ti(.86,.9,-.7),o['ptv'][1]*.5+o['ptv'][2]*.5]; o['perfv2']=[G[2]*.8+G[3]*.2,ti(.55,.7,-.7),o['ptv'][4]]
    fm=th.pop('fem_'); [th.pop(k) for k in ('saph_','tib_','gsv_')]; o.update(th); r.update(tr); o['n_fem']=n('n_fem')[:2]+fm
    return o,r,X,H
if __name__=='__main__':
    import time,pickle; t=time.time(); G={}
    for sd in ('right',): G[sd]=leg(sd)[:3]
    pickle.dump(G,open('leg.pkl','wb')); print(len(G['right'][0]),'courses',round(time.time()-t,1),'s'); sys.exit()
    for k in a:
        p,q=np.array(a[k]),np.array(b[k]).copy(); q[:,0]=-0.1-q[:,0]; d=np.linalg.norm(p-q,axis=1).max()
        if d>0.3: print('  sides differ',k,round(d,2),np.linalg.norm(p-q,axis=1).round(1))
