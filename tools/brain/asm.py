# all vessels of the page in one table: id -> points, radii, first point that lies on the surface
import sys,pickle,json; sys.path.insert(0,'/tmp/q/br')
from courses import *; from under import crom,clear
O=pickle.load(open('/tmp/q/br/hull.pkl','rb')); Z=np.load('/tmp/q/br/f.npz'); g,d=Z['g'],Z['d']; un=pickle.load(open('/tmp/q/br/un.pkl','rb')); cb=pickle.load(open('/tmp/q/br/cb.pkl','rb')); X=LO[0]+H*(np.arange(N[0])+.5)
def near(P,q): i=np.argmin(np.linalg.norm(P-q,axis=1)); return P[i]
def half(k):
    sg=-1 if k=='R' else 1; dh=sd(g&((X<0) if k=='R' else (X>0))[:,None,None]); S=Side(k,O[k],11 if k=='R' else 29); out={}; m=lambda p:np.array(p,float)*[sg,1,1]; U=lambda i:un[k+'_'+i]['p']; ss=un['_SSS']['p']
    for id,(r0,r1,o,W) in sorted(ART.items(),key=lambda x:x[0] not in('callo','peri'))+list(VEN.items()):
        art=id in ART; I=S.go(W,groove=.82 if art else .86,wild=.22,free=bool(o.get('free')),avoid=2.2 if not art else 1.2); P,_=lay(S,I,(r0,r1),dh,sink=.5 if art else .4,deep=.1 if art else .06,vary=.1 if art else .05,seed=len(id)*7+ord(id[-1])); S.mark(P,max(r0,r1)+.09); a=[]; b=[]
        if id in('mOrb','mPref','mPrec','mCent','mAPar'): n0=U('M2s')[-1]; q=P[0]-S.n[I[0]]*.55; a=[n0,n0*.5+q*.5,q]
        if id in('mPPar','mAng','mPTmp','mMTmp','mATmp'): n0=U('M2i')[-1]; q=P[0]-S.n[I[0]]*.55; a=[n0,n0*.5+q*.5,q]
        if id=='callo' or id=='peri': a=[U('A2')[-1]]
        if id[:4]=='acav': a=[near(out['callo']['p'],P[0])]
        if id=='aPrec': a=[near(out['peri']['p'],P[0])]
        if id=='aOrb': a=[m([.2,-4.44,3.86])]
        if id=='aFP': a=[near(U('A2'),P[0])]
        if id in('calc','pocc'): a=[U('P2')[-1],m([.85,-3.55,-3.0]),m([.3,-2.6,-3.5])]
        if id=='ptemp': a=[near(U('P2'),P[0])]
        if id=='locc': a=[U('P2')[-1]]
        if id=='SMCVa': b=[m([2.5,-5.0,4.2]),U('ICA')[-1]*0+m([1.62,-5.75,3.3])]
        if id=='LAB': b=[U('TSa')[-1]]
        if id[:2]=='bv' or id=='TRO': z=P[-1][2]+{'bv0':0,'bv1':.15,'bv2':.35,'bv3':.45,'bv4':.6,'bv5':.5,'TRO':.55}[id]; q=ss[np.argmin(np.abs(ss[:,2]-z)+np.where(ss[:,1]<0,9,0))]; b=[P[-1]*.45+q*.55+[sg*.05,.06,0],q+[sg*.06,0,0]]
        n0=0; Q=P
        if a: A=crom(np.vstack(a+[P[0],P[min(3,len(P)-1)]]))[:-1]; j=np.argmin(np.linalg.norm(A-P[0],axis=1)); A=A[:j]; n0=len(A); Q=np.vstack([A,Q])
        if b: B=crom(np.vstack([P[-4],P[-1]]+b)); j=np.argmin(np.linalg.norm(B-P[-1],axis=1)); Q=np.vstack([Q,B[j+1:]])
        out[id]=dict(p=Q,r=np.linspace(r0,r1,len(Q)),v=(n0,n0+len(P)),art=art)
    for id,(r0,r1,W) in MENS.items():
        I=S.go(W,groove=0,wild=.3,snap=0); P,_=lay(S,I,(r0,r1),dh,gap=.27,n=14,deep=.0,vary=0); out[id]=dict(p=P,r=np.linspace(r0,r1,len(P)),v=(0,len(P)),art=True)
    q=out['MMAa']['p'][0]; out['MMAp']['p'][0]=q; P=crom(np.vstack([m([3.05,-9.35,3.1]),m([3.0,-8.1,2.35]),m([2.95,-7.25,1.9]),m([3.3,-7.0,1.8]),q])); out['MMA']=dict(p=P,r=np.linspace(.06,.05,len(P)),art=True); return S,dh,out
if __name__=='__main__':
    k=sys.argv[1]; S,dh,out=half(k); pickle.dump(out,open(f'/tmp/q/br/as_{k}.pkl','wb'))
    for i,o in out.items(): p=o['p']; print(k,i,len(p),'len %.1f'%np.linalg.norm(np.diff(p,axis=0),axis=1).sum(),'step max %.2f'%np.linalg.norm(np.diff(p,axis=0),axis=1).max(),o.get('v'))
