# the course of the folds of the cerebellum: turns around a bent axis from one middle peduncle over the roof of the fourth ventricle to the other
import numpy as np
AX=(-5.644,-2.849,-.312,-.007,.040,.194); LINES=128
def around(p):                    # offsets from the axis: up, back
    p=np.atleast_2d(p); x=np.minimum(np.abs(p[:,0]),4.2); return p[:,1]-(AX[0]+AX[2]*x+AX[4]*x*x), (AX[1]+AX[3]*x+AX[5]*x*x)-p[:,2]
def across(p,n,e=.02):            # unit vector on the surface at right angles to the folds, and the distance from the axis
    u,b=around(p); r=np.hypot(u,b); g=np.zeros_like(p)
    for k in range(3):
        d=np.eye(3)[k]*e; u1,b1=around(p+d); u0,b0=around(p-d); t=np.arctan2(u1,b1)-np.arctan2(u0,b0); g[:,k]=((t+np.pi)%(2*np.pi)-np.pi)/(2*e)
    g-=n*(g*n).sum(1)[:,None]; return g/np.maximum(np.linalg.norm(g,axis=1),1e-9)[:,None],r,np.linalg.norm(g,axis=1)
