# face.py: the facial nerve's fan over the cheek and the skin branches of the trigeminal nerve, laid between the jaw muscles or the skull and the skin (right side)
import sys,pickle; from fit import *
import subprocess
P=lambda t: [np.array([float(x) for x in q.split(',')]) for q in t.split()]
def face():
    N={d['k']:d for d in json.loads(subprocess.run(['git','-C',REPO,'show',OLD+':nervous-system/nerves.json'],capture_output=True).stdout)['nerves']}; n=lambda k: [np.array(q,float) for q in N[k+'_R']['pts']]
    S=Skin(); M=np.load('muscle.npz'); mn=[str(x) for x in M['names']]; B=np.load('bone.npz'); C=np.array([0,8.5])
    mean={i:B['c'][B['w']==i][:,1].mean() for i in range(len(B['names']))}; de=np.concatenate([M['c'][np.isin(M['w'],[i for i,q in enumerate(mn) if any(w in q.lower() for w in ('right masseter','right temporalis','right buccinator'))])],B['c'][np.isin(B['w'],[i for i,m in mean.items() if m>143.5])]]).astype(float)
    pol=lambda Q: (np.degrees(np.arctan2(-(Q[:,0]-C[0]),Q[:,2]-C[1])),np.linalg.norm(Q[:,[0,2]]-C,axis=1)); q=(S.c[:,1]>136)&(S.c[:,0]<1.5); sk,sn=S.c[q],S.n[q]; v=sk[:,[0,2]]-C; keep=(sn[:,[0,2]]*v).sum(1)>0; sk=sk[keep]; sa,sr=pol(sk); de=de[de[:,0]<1.5]; da,dr=pol(de)
    def at(y,a,f,under=None):      # height, angle from the front, 0 = on the deep layer .. 1 = under the skin; under = cm below the skin
        m=(abs(sk[:,1]-y)<.3)&(abs(sa-a)<2.5); rs=float(np.quantile(sr[m],.8)); k=(abs(de[:,1]-y)<.35)&(abs(da-a)<3); rd=float(np.quantile(dr[k],.97)) if k.sum()>3 else rs-1.5; rd=max(rd,rs-1.6); r=rs-under if under is not None else rd+.08+f*max(0,rs-rd-.3); r=min(r,rs-.16); return np.array([-r*np.sin(np.radians(a)),y,C[1]+r*np.cos(np.radians(a))])
    L=lambda *t: [at(*q) for q in t]; o={}; X={}; p=n('cn7')[-1]
    o['cn7_temporal']=[p]+L((150.4,73,.45),(152.2,62,.4),(154.2,52,.45),(156.4,42,.45),(157.9,34,.4)); X['cn7_temporal_2']=('cn7_temporal',[o['cn7_temporal'][2]]+L((153.5,51,.4),(154.6,40,.4),(155.0,31,.4))); X['cn7_temporal_3']=('cn7_temporal',[o['cn7_temporal'][2]]+L((153.8,65,.5),(155.6,65,.5),(157.4,61,.5)))
    o['cn7_zygomatic']=[p]+L((150.3,67,.35),(151.2,55,.3),(152.0,42,.3),(152.7,33,.35)); X['cn7_zygomatic_2']=('cn7_zygomatic',[o['cn7_zygomatic'][2]]+L((151.1,46,.3),(151.3,35,.3),(151.6,26,.35)))
    o['cn7_buccal']=[p]+L((149.4,67,.3),(149.7,56,.15),(149.8,44,.2),(149.9,33,.3),(149.8,23,.4),(149.3,15,.45)); X['cn7_buccal_2']=('cn7_buccal',[p*.5+o['cn7_buccal'][1]*.5]+L((148.3,60,.2),(148.0,49,.2),(147.8,38,.3),(147.7,28,.4),(147.8,19,.45))); X['cn7_buccal_3']=('cn7_buccal',[o['cn7_buccal'][4]]+L((150.4,25,.35),(150.9,18,.4),(151.2,13,.4)))
    o['cn7_marginal']=[p]+L((147.6,69,.4),(146.3,58,.45),(145.4,48,.35),(144.9,39,.3),(145.0,29,.3),(145.8,21,.35),(146.4,14,.4)); X['cn7_marginal_2']=('cn7_marginal',[o['cn7_marginal'][5]]+L((144.7,21,.35),(144.5,12,.4)))
    o['cn7_cervical']=[p]+L((147.3,73,.5),(145.6,67,0,.45),(143.6,58,0,.38),(141.4,50,0,.34),(138.8,44,0,.32))
    o['cn7_pa']=[n('cn7')[-2]]+P('-5.0,149.6,7.7')+L((150.8,100,.4),(152.0,106,.4))
    # trigeminal nerve: forehead, temple, cheek, chin
    N1=P('-2.4,153.4,13.4 -2.75,154.2,15.0 -2.65,154.6,16.6'); notch=L((155.2,15.5,.05)); o['cn5_so']=N1+notch+L((157.0,16,.25),(159.0,18,.35),(161.0,21,.45),(163.0,28,.5)); X['cn5_so_2']=('cn5_so',notch+L((156.6,24,.1),(158.6,33,.15),(160.6,43,.2),(162.8,56,.35)))
    o['cn5_st']=n('cn5_st')[:2]+L((155.0,9.5,.1),(156.6,8,.3),(158.6,7,.45))
    o['cn5_3a']=P('-3.4,149.6,11.7 -4.4,150.2,10.6 -5.3,150.8,9.7')+L((152.0,84,.45),(154.3,83,.5),(156.8,84,.55),(159.2,88,.6),(161.2,92,.6))
    io=np.array([-2.9,151.0,16.9]); o['cn5_io']=[n('cn5_io')[0],io]+L((150.3,19,.3),(149.4,13,.45),(148.9,9,.5)); X['cn5_io_2']=('cn5_io',[io]+L((151.0,16,.3),(150.9,11,.5))); X['cn5_io_3']=('cn5_io',[io]+L((151.8,20,.3),(152.2,23,.4)))
    mt=n('cn5_mn')[0]; o['cn5_mn']=[mt]+L((146.0,14,.15),(146.8,10,.4),(147.2,7,.5)); X['cn5_mn_2']=('cn5_mn',[o['cn5_mn'][1]]+L((145.0,12,.3),(144.4,7,.45)))
    # skin nerves of the neck and the scalp; they come out behind the middle of the sternocleidomastoid
    e=n('n_ga')[0]; nk=lambda *t: [at(y,a,0,d) for y,a,d in t]
    q=(S.c[:,1]>120)&(S.c[:,1]<150)&(S.c[:,0]<1)&(S.c[:,0]>-24); sc,sn=S.c[q],S.n[q]; TF,TT=[(cKDTree(sc[m][:,ix]),sc[m],sn[m]) for m,ix in (((sn[:,2]>.25),[0,1]),((sn[:,1]>.3),[0,2]))]
    def on(D,ax,u,v,d):          # d cm under the skin seen from the front (ax 2) or from above (ax 1)
        t,c,nn=D; i=np.array(t.query_ball_point([u,v],.45)); z=c[i,ax]; j=z>z.max()-.5; w=float(np.median(z[j]))-d/max(.5,float(nn[i[j],ax].mean())); return np.array([u,v,w]) if ax==2 else np.array([u,w,v])
    tz=M['c'][np.isin(M['w'],[i for i,q in enumerate(mn) if any(w in q.lower() for w in ('right trapezius','right deltoid','of right deltoid','part of right trapezius'))])].astype(float); TZ=cKDTree(tz[:,[0,2]])
    fr=lambda x,y,d: on(TF,2,x,y,d)
    def tp(x,z,d,f=1):
        p=on(TT,1,x,z,d); i=TZ.query_ball_point([x,z],.4); m=float(tz[i,1].max())+.12 if len(i)>3 else p[1]; return np.array([x,m+f*max(0,p[1]-m) if m<p[1] else p[1],z])
    o['n_scl0']=[e,np.array([-5.0,141.2,9.6])]+nk((139.6,62,.45))+[fr(-3.6,136.6,.45),fr(-3.0,134.0,.4),fr(-2.8,131.2,.4),fr(-2.6,128.4,.35)]
    o['n_scl1']=[e,np.array([-5.3,141.0,9.0]),fr(-6.4,138.4,.6),fr(-7.0,135.8,.5),fr(-7.3,133.0,.42),fr(-7.3,130.0,.4),fr(-7.1,127.4,.35)]
    o['n_scl2']=[e,np.array([-5.6,141.2,8.0]),tp(-8.0,7.2,.55,.3),tp(-11.0,7.0,.5,.15),tp(-14.0,7.0,.45,.2),tp(-16.6,7.2,.4,.4),tp(-18.4,7.6,.36,.7)]
    o['n_tc']=[e]+nk((142.5,84,.5),(142.4,66,.36),(142.3,48,.32),(142.0,33,.32)); X['n_tc_2']=('n_tc',[o['n_tc'][2]]+nk((141.2,52,.33),(139.9,41,.32),(138.6,33,.32)))
    o['n_ga']=[e]+nk((143.6,88,.5),(145.2,80,.36),(147.2,79,.33),(149.2,84,.32),(150.6,90,.3)); X['n_ga_2']=('n_ga',[o['n_ga'][3]]+nk((148.4,72,.34),(149.8,65,.33)))
    o['n_lo']=[e]+nk((144.2,100,.5),(146.4,110,.4),(149.2,113,.36),(152.4,112,.33),(155.4,109,.32),(157.6,106,.32))
    o['n_go']=P('-1.5,147.0,7.6 -2.3,146.5,6.2 -2.5,146.9,4.6 -2.4,148.2,3.4')+nk((150.4,160,1.1),(152.6,159,.5),(155.4,157,.36),(158.4,155,.33),(161.2,150,.33),(163.2,140,.33))
    return o,X
if __name__=='__main__':
    o,X=face(); pickle.dump(dict(right=(o,{},X)),open('face.pkl','wb')); f=lambda p: ' '.join('(%.1f %.1f %.1f)'%tuple(q) for q in p)
    for k in o: print(k,f(o[k]))
    for k in X: print(k,f(X[k][1]))
