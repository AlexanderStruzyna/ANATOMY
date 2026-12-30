# the medulla goes over into a round spinal cord with a clean cut end instead of running out into a pointed cone
import sys; sys.path.insert(0,'/tmp/q/br')
from load import *
from scipy.ndimage import gaussian_filter1d as gf
import scipy.sparse as sp
R=load('/tmp/q/br/brain0.bin'); p,F=R[2]; A=np.array([0,-8.35,-1.98]); T0=np.array([0,-10.69,-3.46])-A; L0=np.linalg.norm(T0); d=T0/L0; e=np.cross(np.array([1.,0,0]),d); e=-e if e[2]<0 else e           # e: toward the front
q=p-A; s=q@d; x=q[:,0]; n=q@e; print('axis',d.round(3),'front',e.round(3),'length',L0.round(2))
g=np.arange(-.8,L0-.12,.06); W=[]
for a in g: m=np.abs(s-a)<.08; W.append([(np.percentile(x[m],98)-np.percentile(x[m],2))/2,(np.percentile(n[m],98)-np.percentile(n[m],2))/2,(np.percentile(n[m],98)+np.percentile(n[m],2))/2])
W=gf(np.array(W),2,axis=0); I=lambda a,k:np.interp(a,g,W[:,k])
for a in (0,.5,1,1.5,2,2.5): print(a,[round(float(I(a,k)),2) for k in range(3)])
# new axis: starts as the old one and turns down
S1=L0-.16; LEN=3.6; t=np.linspace(0,1,200); b0,b1=np.arctan2(-d[2],-d[1]),.14; ang=b0+(b1-b0)*(t*t*(3-2*t)); D=np.stack([0*t,-np.cos(ang),-np.sin(ang)],1); C=A+np.vstack([[0,0,0],np.cumsum((D[1:]+D[:-1])/2,0)*LEN/199]); N_=np.stack([0*t,-np.sin(ang),np.cos(ang)],1)
f=lambda a,k,arr:np.interp(a,t*LEN,arr[:,k])
m=s>0; a=np.minimum(s[m],S1); u=a/S1; a1=u*LEN*(.62+.38*u); a1=np.maximum(a1,0)
wx=np.interp(a1,[0,.7,1.4,2.2,3.6],[I(0,0),.93,.76,.67,.64]); wn=np.interp(a1,[0,.7,1.4,2.2,3.6],[I(0,1),.72,.56,.49,.47]); c0=I(a,2)*(1-np.clip(a1/1.2,0,1)); X=(x[m])*wx/I(a,0); Y=(n[m]-I(a,2))*wn/I(a,1)+c0
o=p.copy(); o[m]=np.stack([f(a1,k,C)+f(a1,k,N_)*Y for k in range(3)],1); o[m,0]=X
end=np.zeros(len(p),bool); end[np.where(m)[0]]=s[m]>=S1; print('end points',end.sum(),'center',C[-1].round(3),'down',D[-1].round(3),'front',N_[-1].round(3))
a_=np.r_[F[:,0],F[:,1],F[:,2]]; b_=np.r_[F[:,1],F[:,2],F[:,0]]; M=sp.coo_matrix((np.ones(len(a_)),(a_,b_)),shape=(len(p),)*2).tocsr(); M=((M+M.T)>0).astype(float); dg=np.asarray(M.sum(1)).ravel()
w=np.zeros(len(p)); w[m]=np.clip(s[m]/.5,0,1); w[end]=0
for i in range(8):
    for z in (.5,-.53): o=o+(w*z)[:,None]*((M@o)/dg[:,None]-o)
np.save('/tmp/q/br/bs1.npy',o); print('moved max',np.linalg.norm(o-p,axis=1).max().round(2),'lowest',o[:,1].min().round(2))
json=dict(c=C[-1].round(3).tolist(),d=D[-1].round(3).tolist(),n=N_[-1].round(3).tolist()); print(json)
