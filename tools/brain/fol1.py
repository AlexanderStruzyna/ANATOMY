# which axis do the folds of the original cerebellum turn around? grain direction against planes through a bent left-right axis
import sys; sys.path.insert(0,'/tmp/q/br')
from load import *
import scipy.sparse as sp; from scipy.optimize import minimize
R=load('/tmp/q/br/brain0.bin'); p0,F=R[1]; q=np.load('cb1.npy'); n=normals(q,F); h=((p0-q)*n).sum(1); print('box',q.min(0).round(2),q.max(0).round(2),'grain',np.percentile(np.abs(h),[50,90,99]).round(3))
a,b,c=q[F[:,0]],q[F[:,1]],q[F[:,2]]; N=np.cross(b-a,c-a); A2=np.linalg.norm(N,axis=1); N/=A2[:,None]
def grad(f): return (np.cross(N,c-b)*f[F[:,0]][:,None]+np.cross(N,a-c)*f[F[:,1]][:,None]+np.cross(N,b-a)*f[F[:,2]][:,None])/A2[:,None]
G=grad(h); m=(a+b+c)/3; w=(G**2).sum(1)*A2; front=(m[:,2]>-1.2)&(np.abs(m[:,0])<2.2); w=np.where(front,0,np.minimum(w,np.percentile(w,97)))
def th(p,s): x=np.abs(p[:,0]); return np.arctan2(p[:,1]-(s[0]+s[2]*x+s[4]*x*x),-(p[:,2]-(s[1]+s[3]*x+s[5]*x*x)))
def cost(s):
    t=th(q,s); d0,d1,d2=t[F[:,0]],t[F[:,1]],t[F[:,2]]; wr=lambda z:(z+np.pi)%(2*np.pi)-np.pi; T=(np.cross(N,a-c)*wr(d1-d0)[:,None]+np.cross(N,b-a)*wr(d2-d0)[:,None])/A2[:,None]
    k=(G*T).sum(1)**2/np.maximum((G**2).sum(1)*(T**2).sum(1),1e-12); return 1-(k*w).sum()/w.sum()
best=None
for y0 in(-6.8,-6,-5.2):
    for z0 in(-3.2,-2.2,-1.2):
        for b1 in(0,.3):
            r=minimize(cost,[y0,z0,0,b1,0,0],method='Nelder-Mead',options=dict(maxiter=350,xatol=.01,fatol=1e-4))
            if best is None or r.fun<best.fun: best=r; print(round(r.fun,4),r.x.round(3))
np.save('fol.npy',best.x)
for x in range(0,6): print(x,'axis y %.2f z %.2f'%(best.x[0]+best.x[2]*x+best.x[4]*x*x,best.x[1]+best.x[3]*x+best.x[5]*x*x))
