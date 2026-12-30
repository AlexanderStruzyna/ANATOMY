# trunk.py: rib nerves in the belly wall, groin nerves, their skin branches, the back branches of the spinal nerves (right side; the left one is the mirror image)
import sys,pickle; from fit import *
import subprocess
g_=lambda f: json.loads(subprocess.run(['git','-C',REPO,'show',OLD+':'+f],capture_output=True).stdout)
P=lambda t: [np.array([float(x) for x in q.split(',')]) for q in t.split()]
def trunk():
    N={d['k']:d for d in g_('nervous-system/nerves.json')['nerves']}; n=lambda k: [np.array(q,float) for q in N[k+'_R']['pts']]
    M=np.load('muscle.npz'); mn=[str(x) for x in M['names']]; S=Skin()
    def pick(*w): 
        ii=[i for i,q in enumerate(mn) if any(all(t in q.lower() for t in a.split('&')) for a in w) and 'right' in q.lower()]; return M['c'][np.isin(M['w'],ii)].astype(float)
    TA,IO,EO,RA=pick('transversus abd'),pick('internal oblique'),pick('external oblique'),pick('rectus abd'); PM=pick('pectoralis major'); ES=pick('iliocostalis','longissimus','spinalis'); LD=pick('latissimus','trapezius')
    C=np.array([0,8.5]); ang=lambda q: np.degrees(np.arctan2(-(q[0]-C[0]),q[2]-C[1])); xz=lambda r,a: np.array([-r*np.sin(np.radians(a)),C[1]+r*np.cos(np.radians(a))])
    def rad(Q,y,a,k,h=.7,da=4):
        d=Q[np.abs(Q[:,1]-y)<h]; v=d[:,[0,2]]-C; t=np.degrees(np.arctan2(-v[:,0],v[:,1])); r=np.linalg.norm(v,axis=1); m=np.abs((t-a+180)%360-180)<da; return float(np.quantile(r[m],k)) if m.sum()>4 else None
    def layer(y,a,out='IO'):          # a place on the trunk wall at height y and angle a: between TA and IO, or between IO and EO
        t=rad(TA if out=='IO' else IO,y,a,.97); o=rad(IO if out=='IO' else EO,y,a,.03); r=t if o is None else o if t is None else (t*.75+o*.25); 
        if r is None: r=rad(EO,y,a,.1)
        x,z=xz(r,a); return np.array([x,y,z])
    q=(np.abs(S.c[:,0])<17)&(S.c[:,1]>74)&(S.c[:,1]<140); sc,sn=S.c[q],S.n[q]; tf=(sn[:,2]>.25)&(sc[:,2]>5); tb=(sn[:,2]<-.25)&(sc[:,2]<9); F2,B2=[(cKDTree(sc[m][:,:2]),sc[m],sn[m]) for m in (tf,tb)]
    def flat(D,x,y,d,sg):            # d cm under the skin of the front (sg 1) or back (sg -1)
        t,c,nn=D; i=t.query_ball_point([x,y],.45); z=c[i,2]*sg; j=z>z.max()-.5; return np.array([x,y,float(np.median(z[j]))*sg-sg*d/max(.5,float(np.abs(nn[np.array(i)[j],2]).mean()))])
    FM,BM=np.concatenate([RA,EO,PM]),np.concatenate([LD,ES,pick('gluteus max','gluteus med')]); FT,BT=cKDTree(FM[:,:2]),cKDTree(BM[:,:2])
    def low(q,f,T,Q,sg):
        if f is None: return q
        i=T.query_ball_point(q[:2],.4)
        if len(i)>3: m=float((Q[i,2]*sg).max())+.1; z=q[2]*sg; q=np.array([q[0],q[1],sg*(z if z<m else m+f*(z-m))])
        return q
    front=lambda x,y,d,f=None: low(flat(F2,x,y,d,1),f,FT,FM,1); back=lambda x,y,d,f=None: low(flat(B2,x,y,d,-1),f,BT,BM,-1)
    B_=np.load('bone.npz'); bn=[str(x) for x in B_['names']]; RB=B_['c'][np.isin(B_['w'],[i for i,q in enumerate(bn) if 'rib' in q.lower() or 'costal' in q.lower()])].astype(float)
    WM=pick('serratus ant','external oblique','latissimus','gluteus med','gluteus max','tensor fasc'); v_=sc[:,[0,2]]-C; sr=np.linalg.norm(v_,axis=1); sa=np.degrees(np.arctan2(-v_[:,0],v_[:,1])); out=(sn[:,[0,2]]*v_).sum(1)/sr>.3
    def side(y,a,d,f=None):                 # d cm under the skin at angle a; in the armpit, where the skin runs on to the arm, on the muscles of the chest wall
        m=out&(np.abs(sc[:,1]-y)<.5)&(np.abs(sa-a)<3.5); w=rad(WM[np.abs(WM[:,0])<14.6],y,a,.97,.6,4) or rad(RB,y,a,.97,1.2,6)+.6; r=sr[m]; r=r[(r>6)&(r<(w or 13)+3)]; rs=float(np.median(r[r<r.min()+.6]))-d if len(r)>3 else w+.3; rs=rs if w is None else max(rs,min(w+.12,rs+d-.2)); rs=rs if f is None or rs<w+.12 else w+.12+f*(rs-w-.12); x,z=xz(rs,a); return np.array([x,y,z])
    def rec(x,y,s):                  # behind (s=0) or in front (s=1) of the rectus
        c=RA[(np.abs(RA[:,1]-y)<.6)&(np.abs(RA[:,0]-x)<.6)][:,2]; return np.array([x,y,(c.min()-.1) if s==0 else c.max()+.08])
    o={}; X={}
    o['n_aobt']=P('-5.2,98.9,8.2 -6.1,95.5,9.9 -6.4,92.0,11.3 -6.4,89.1,12.1 -6.3,86.7,12.2 -6.0,83.9,11.7 -5.9,82.6,10.9')      # over the pubic bone, beside the psoas
    good=dict(T7=22-1,T8=21,T9=21,T10=21,T11=20,T12=9); lvl=dict(T7=112.6,T8=107.6,T9=102.6,T10=97.6,T11=93.0,T12=88.7)
    for L,h in good.items():
        p=n('ic_'+L); q=[p[0]]
        if L!='T12':
            for a in p[1:-3]:           # the part along the rib ends where the line jumps
                if len(q)>4 and np.linalg.norm(a-q[-1])>3.2: break
                q.append(a)
        else: q=p[:9]
        y0=q[-1][1]; a0=ang(q[-1]); y1=lvl[L]; ye=y1+.3
        aw=33; aa=np.linspace(a0,aw+3,max(4,int((a0-aw)/11)+1))[1:] if L!='T12' else np.linspace(100,aw+3,8)
        w=[]
        for i,a in enumerate(aa): u=(i+1)/(len(aa)+1); y=y0+(ye-y0)*(u if L!='T12' else u**.8); 
        w=[layer(y0+(ye-y0)*((i+1)/(len(aa)+1.)),a) for i,a in enumerate(aa)]
        if L=='T12': w=[layer(yy,a) for yy,a in zip((98.4,96.6,95.6,94.2,92.6,90.9),(97,84,72,60,49,38))]; q=q[:-1]
        o['ic_'+L]=q+w+[rec(-5.4,ye+.05,0),rec(-3.8,ye,0)]
        # skin branch of the front: through the rectus, then toward the midline; a second one to the side
        a=rec(-3.8,ye,0); b=rec(-3.5,y1,1); o['ic_ac_'+L]=[a,(a+b)/2,b+np.array([0,0,.1]),front(-2.5,y1-.35,.4,.35),front(-1.0,y1-.55,.35,.7)]; X['ic_acl_'+L]=('ic_ac_'+L,[b+np.array([0,0,.1]),front(-4.7,y1-.3,.42,.3),front(-6.3,y1-.8,.36,.5),front(-7.8,y1-1.2,.33,.75)])
    X['ic_ac_T12']=('ic_ac_T11',o.pop('ic_ac_T12')); X['ic_acl_T12']=('ic_ac_T11',X['ic_acl_T12'][1])
    for i in range(1,7):
        L='T%d'%i; p=n('ic_'+L)
        if i==1: continue
        e=[a for a in p if a[0]<-2.2][-1]; q=[a for a in p if a[0]<-2.2]; y=e[1]; z=[c for c in PM if abs(c[1]-y)<.6 and abs(c[0]+2.4)<.6]; f=max([c[2] for c in z]) if len(z)>3 else front(-2.4,y,.8)[2]
        a=q[-1]*.35+p[-1]*.65; o['ic_'+L]=q+[a]; b=np.array([-2.3,y-.1,f+.1]); 
        X['ic_ac_'+L]=('ic_ac_T7',[a,(a+b)/2,b,front(-1.4,y-.3,.35),front(-.5,y-.5,.3)]); X['ic_acl_'+L]=('ic_ac_T7',[b,front(-3.4,y-.3,.4),front(-4.9,y-.7,.4),front(-6.4,y-1.1,.45)])
    # skin branches of the side: out between the ribs in the line of the armpit, then one to the front and one to the back
    for i in range(2,12):
        k='ic_lc_%d'%i; p=n(k); par=o.get('ic_T%d'%i) or n('ic_T%d'%i); a0=88 if i>3 else 80; y=p[0][1]; c=even(catmull(par,.1)[0]); s=np.array([ang(q) for q in c]); ok=c[:,2]>5; j=int(np.where(ok,np.abs(s-(ang(p[0]))),999).argmin()); st=c[j]; a=ang(st); drop=1.2+.12*i
        th=side(st[1]-.7,a-1,.75,0)
        if i<4:             # these two lie in the armpit on the serratus
            r_=lambda y,a_: (lambda w,q: np.array([q[0],y,q[1]]))(None,xz((rad(pick('serratus ant'),y,a_,.95,.8,6) or rad(RB,y,a_,.95,1,6))+.25,a_)); th=r_(st[1]-.6,a); o[k]=[st,(st+th)/2,th,r_(st[1]-1.5,a-9),r_(st[1]-2.4,a-17)]; X['ic_lcp_%d'%i]=(k,[th,r_(st[1]-1.4,a+9),r_(st[1]-2.4,a+17)]); continue
        o[k]=[st,(st+th)/2+np.array([0,-.1,0]),th,side(st[1]-drop,a-9,.42,.12),side(st[1]-drop-.5,a-20,.38,.35),side(st[1]-drop-1.1,a-30,.36,.65)]
        X['ic_lcp_%d'%i]=(k,[th,side(st[1]-drop+.1,a+9,.42,.12),side(st[1]-drop-.2,a+20,.38,.35),side(st[1]-drop-.7,a+31,.36,.65)])
    # lateral branch of the subcostal nerve: over the iliac crest to the skin of the hip
    c=o['ic_T12']; st=c[10]; X['ic_lc_12']=('ic_lc_11',[st,side(94.8,80,.8,0),side(92.5,82,.42,.15),side(89.5,85,.38,.35),side(86.0,88,.36,.65)])
    # the two groin nerves (L1): out behind the psoas, over the quadratus lumborum, through the transversus above the hip bone
    o['n_ihy']=P('-2.5,105.0,8.2 -4.2,104.2,7.0 -6.0,102.8,6.6 -8.1,100.9,6.2')+[layer(98.9,97),layer(97.6,86),layer(96.6,75),layer(95.2,64),layer(93.6,56),layer(91.6,46,'EO'),layer(89.6,34,'EO')]; e=o['n_ihy'][-1]; o['n_ihy']+=[front(-4.2,87.6,.7),front(-3.0,86.6,.4),front(-1.4,85.6,.35)]
    o['n_iin']=P('-2.5,105.0,8.2 -4.4,102.9,7.5 -6.2,101.2,7.2 -8.2,99.2,6.9')+[layer(97.4,94),layer(96.0,83),layer(95.0,73),layer(93.4,64),layer(91.6,57),layer(89.4,48,'EO')]+P('-7.0,87.4,15.1 -4.3,84.4,15.6 -2.7,82.0,15.7 -2.6,79.6,14.7')
    a=o['n_ihy'][5]; o['n_ihy_lc']=[a,side(96.6,84,.8,0),side(94.0,82,.42,.15),side(90.5,80,.38,.35),side(87.5,78,.36,.65)]
    # back branches
    for k,d in N.items():
        if k.startswith('dr_') and k.endswith('_R') and len(d['pts'])==3:
            a,b,c=[np.array(q,float) for q in d['pts']]; u,v=unit(b-a),unit(c-b)
            if (u*v).sum()<-.3: o[k[:-2]]=[a,(a+b)/2+np.array([0,-.05,0]),b]
    es=lambda x,y: ES[(np.abs(ES[:,1]-y)<.6)&(np.abs(ES[:,0]-x)<.6)][:,2]
    for i in list(range(1,13)):
        L='T%d'%i; b=np.array(N['dr_%s_R'%L]['pts'][1],float); y=b[1]; up=i<=6; zc=es(-1.5,y-1.6); zc=float(np.median(zc)) if len(zc)>3 else b[2]-1.2; zs=back(-1.2,y-2.2,.5)[2]
        m=[b,np.array([-1.7,y-.8,min(b[2]-.6,(b[2]+zc)/2)]),np.array([-1.35,y-1.5,zc])]
        if up: m+=[back(-1.1,y-2.1,.55,.1),back(-2.2,y-2.6,.38,.35),back(-4.2,y-3.0,.36,.7)]
        X['mbr_'+L]=('mbr_L1',m)
        zl=es(-4.6,y-2.2); zl=float(np.median(zl)) if len(zl)>3 else b[2]-1.4; l=[b,np.array([-3.4,y-.8,b[2]-.35]),np.array([-4.6,y-1.8,min(zl,b[2]-.6)])]
        if not up: l+=[back(-5.3,y-3.2,.6,.1),back(-6.0,y-4.4,.38,.35),back(-6.6,y-6.0,.36,.7)]
        X['lbr_'+L]=('lbr_L1',l)
    lb=lambda k: n('lbr_'+k)[-1]
    for k,L,q,ys in (('n_clu_s1','L1',(-6.3,-7.2,-7.7,-8.2,-8.8),(101.0,97.6,95.0,91.0,86.5)),('n_clu_s2','L2',(-6.2,-7.0,-7.0,-7.0,-7.2),(98.6,96.8,94.6,90.5,86.0)),('n_clu_s3','L3',(-6.0,-6.2,-5.9,-5.6,-5.5),(96.6,95.4,93.8,89.5,85.0))):
        o[k]=[lb(L),np.array([q[0],ys[0],back(q[0],ys[0],1.5)[2]]),np.array([q[1],ys[1],back(q[1],ys[1],.75)[2]])]+[back(a,b,d,f) for a,b,d,f in zip(q[2:],ys[2:],(.5,.42,.38),(.15,.35,.7))]
    for k,L,ys in (('n_clu_m1','S1',(89.0,88.2,86.6)),('n_clu_m2','S2',(86.6,85.6,83.6)),('n_clu_m3','S3',(84.2,83.2,81.0))):
        d=n('dr_'+L); o[k]=[d[-1],np.array([-3.7,ys[0],back(-3.7,ys[0],.8)[2]]),back(-4.6,ys[1],.48,.2),back(-6.8,ys[2],.4,.6)]
    o['n_clu_i']=[np.array([-7.6,79.6,3.4]),np.array([-8.4,77.9,1.4]),back(-9.2,78.4,.6),back(-9.8,80.6,.45),back(-10.2,83.4,.42)]
    for k in 'lp_fem_L2 lp_fem_L3 lp_fem_L4 lp_obt_L2 lp_obt_L3 lp_obt_L4 n_obt n_aobt mb_psoas n_fem_hip n_obt_hip mb_iliac mb_oe mb_ab n_phab'.split(): o[k]=n(k)      # the left ones ran through the midline
    return o,X
if __name__=='__main__':
    o,X=trunk(); pickle.dump(dict(right=(o,{},X)),open('trunk.pkl','wb')); f=lambda p: ' '.join('(%.1f %.1f %.1f)'%tuple(q) for q in p)
    for k in ('ic_T7','ic_T10','ic_T12','ic_ac_T10','ic_lc_6','n_ihy','n_iin','n_clu_s1','ic_T4','n_clu_i'): print(k,f(o[k]))
    for k in ('ic_ac_T4','ic_acl_T4','ic_lcp_2','ic_lcp_4','ic_lcp_6','ic_lcp_9','ic_lc_12','mbr_T4','lbr_T10'): print(k,X[k][0],f(X[k][1]))
    print(len(o),len(X))
    T=[(turn(catmull(p,.15)[0]),k) for k,p in list(o.items())+[(k,v[1]) for k,v in X.items()]]; T.sort(reverse=True); print([(k,round(a)) for a,k in T[:16]])
