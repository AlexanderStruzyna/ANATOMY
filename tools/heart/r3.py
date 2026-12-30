# the root of the lung artery: way from the axis to the inside of the wall, 24 directions, heights -0.8 .. 0.8
import numpy as np, json
exec(open('r2.py').read().split("for nm,mm in")[0].replace("H=np.arange(-1.6,1.8,0.2)","H=np.arange(-0.8,0.81,0.2)"))
R=prof(m,c,n,u,w); M2=prof(m2,c,n,u,w); R[-1]=np.where((M2[-1]<4)&(M2[-1]>1.2),np.minimum(R[-1],M2[-1]),R[-1]); R[R>4]=np.nan
for i in range(len(R)):          # gaps and single outliers from the neighbors around the ring
    x=R[i]; k=np.arange(24); ok=~np.isnan(x); x=np.interp(k,np.r_[k[ok]-24,k[ok],k[ok]+24],np.r_[x[ok],x[ok],x[ok]]); med=np.median([np.roll(x,j) for j in(-2,-1,0,1,2)],0); x=np.where(abs(x-med)>0.18,med,x); R[i]=0.25*np.roll(x,1)+0.5*x+0.25*np.roll(x,-1)
print(json.dumps([[round(float(x),2) for x in r] for r in R]).replace(' ','')); print(n.round(4).tolist())
