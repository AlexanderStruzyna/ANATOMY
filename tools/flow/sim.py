# Blood flow through this heart's own cavities (incompressible flow, MAC grid, moving-wall volume as sources)
import numpy as np,numba as nb,sys,json,time
from scipy import ndimage as nd
from numba import njit,prange
Hh=.2
z=np.load('lab.npz')
VAL={'L':dict(av=((.44,-.727,-2.511),(.609,-.308,.731)),sl=((-1.258,1.826,.247),(-.087,.988,.125))),'R':dict(av=((-2.846,-.814,.678),(.788,-.279,.548)),sl=((.86,3.1,2.31),(.239,.969,-.065)))}
def domain(side):
    C=z['C'];LO=z['LO'];ids=(4,5,6) if side=='L' else (1,2,3)
    n=[s//2 for s in C.shape]
    B=C[:2*n[0],:2*n[1],:2*n[2]].reshape(n[0],2,n[1],2,n[2],2).transpose(0,2,4,1,3,5).reshape(*n,8)
    cnt=np.stack([(B==i).sum(-1) for i in ids],-1);tot=cnt.sum(-1);lab=np.where(tot>=4,cnt.argmax(-1)+1,0).astype(np.int8)
    P=np.stack(np.meshgrid(*[LO[a]+(np.arange(n[a])+.5)*Hh for a in range(3)],indexing='ij'),-1)
    return lab,P,LO,n
def run(side,mode='normal',SV=60.,T=.857,beats=3,nbin=24,dt=.004,log=True):
    lab,P,LO,n=domain(side)
    v=VAL[side];av,nv=[np.array(x) for x in v['av']];sl,ns=[np.array(x) for x in v['sl']];nv/=np.linalg.norm(nv);ns/=np.linalg.norm(ns)
    def rad(c,nn):
        r=P-c;hh=r@nn;return np.sqrt(np.maximum((r**2).sum(-1)-hh**2,0)),hh
    ra,ha=rad(av,nv);rs,hs=rad(sl,ns)
    # inlets/outlets: far ends of the tubes
    far=np.zeros(lab.shape,bool);cl=np.array([[-.004,1.247,-2.839],[-3.4,-.4,-.1]][side=='R'])
    if side=='L':
        dl=np.linalg.norm(P-cl,axis=-1);inl=(lab==1)&(dl>4.6);drop=(lab==1)&(dl>5.0);outl=(lab==3)&(P[...,1]<-8.2)&(P[...,2]<-3)
    else:
        inl=(lab==1)&((P[...,1]>8.0)|(P[...,1]<-8.0));drop=(lab==1)&((P[...,1]>8.4)|(P[...,1]<-8.6));dl=np.linalg.norm(P-np.array([.2,3.8,.3]),axis=-1);outl=(lab==3)&(dl>4.9);drop|=(lab==3)&(dl>5.5)
    lab=np.where(drop,0,lab)
    l,k=nd.label(lab>0);i0=tuple(((cl-LO)/Hh).astype(int));lab=np.where(l==l[i0],lab,0);inl&=lab>0;outl&=lab>0
    vol=[(lab==i).sum()*Hh**3 for i in range(4)]
    if log:print(side,mode,'cells',(lab>0).sum(),'vol',np.round(vol[1:],1),'in',inl.sum(),'out',outl.sum())
    ro={'normal':(1.35,1.02),'mr':(1.35,1.02),'ar':(1.35,1.02),'ms':(.5,1.02),'as':(1.35,.42),'tr':(1.5,1.1)}.get(mode,(1.35,1.02)) if side=='L' else (1.5,1.15)
    leakA={'mr':.34,'tr':.4}.get(mode,0);leakS={'ar':.34}.get(mode,0)
    F0=[]
    def faces(raO,rsO):
        out=[]
        for ax in range(3):
            a=np.moveaxis(lab,ax,0);A=a[:-1];Bb=a[1:]
            mid=lambda q:(np.moveaxis(q,ax,0)[:-1]+np.moveaxis(q,ax,0)[1:])/2
            op=(A>0)&(Bb>0)&(A==Bb)
            pav=((A==1)&(Bb==2))|((A==2)&(Bb==1));psl=((A==2)&(Bb==3))|((A==3)&(Bb==2))
            op|=pav&(mid(ra)<raO);op|=psl&(mid(rs)<rsO)
            f=np.zeros((lab.shape[ax]+1,)+a.shape[1:],bool);f[1:-1]=op;out.append(np.moveaxis(f,0,ax).copy())
        return out
    FD=faces(ro[0],leakS);FS=faces(leakA,ro[1])
    import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
    num=-np.ones(lab.shape,int);num[lab>0]=np.arange((lab>0).sum())
    def alive(F,D):
        I=[];J=[]
        for ax in range(3):
            f=np.moveaxis(F[ax],ax,0)[1:-1];a=np.moveaxis(num,ax,0);I.append(a[:-1][f]);J.append(a[1:][f])
        I=np.concatenate(I);J=np.concatenate(J);n=num.max()+1;_,l=cc(sp.coo_matrix((np.ones(len(I)),(I,J)),(n,n)),False)
        ok=np.zeros(l.max()+1,bool);ok[l[num[D]]]=1;r=np.zeros(lab.shape);r[lab>0]=ok[l];return r
    cache={}
    ts0,ts1=.03,.33                      # ejection window
    tt=np.arange(0,T,dt);ej=np.where((tt>ts0)&(tt<ts1),np.sin(np.pi*np.clip((tt-ts0)/(ts1-ts0),0,1)**.8)**1.1,0)
    g=lambda c,s:np.exp(-((tt-c)/s)**2)
    fi=np.where(tt>.38,1.0*g(.48,.055)+.12*g(.62,.08)+.62*g(.775,.035),0);fi*=np.clip((tt-.38)/.02,0,1)*np.clip((T-.005-tt)/.02,0,1)
    ej*=SV/(ej.sum()*dt);fi*=SV/(fi.sum()*dt)
    pvin=(1+.5*g(.2,.1)+.6*g(.5,.08)-.7*g(.79,.04));pvin*=SV/(pvin.sum()*dt)
    rv=0.
    reg=np.zeros_like(tt);reD=np.zeros_like(tt)
    if leakA:reg=ej/ej.sum()*(.55*SV/dt)
    if leakS:reD=np.where(tt>.37,np.clip((T-tt)/(T-.37),0,1)**.5,0);reD*=.45*SV/(reD.sum()*dt)
    st=.5*ej;ro_=np.where(tt>ts1,np.exp(-(tt-ts1)/.35),0);ro_*=st.sum()/ro_.sum()
    fluid=lab>0;ijk=np.argwhere(fluid).astype(np.int32)
    s1,s2,s3=[(1/ vol[i]) for i in(1,2,3)]
    u=[np.zeros(tuple(np.array(lab.shape)+np.eye(3,dtype=int)[a])) for a in range(3)];p=np.zeros(lab.shape)
    nt=len(tt);acc=np.zeros((nbin,len(ijk),3),np.float32);cn=np.zeros(nbin);t0=time.time();mx=0
    for b in range(beats):
        for i in range(nt):
            sys_=tt[i]<.355
            F=FS if sys_ else FD
            dirI=not(leakA and sys_ and tt[i]>ts0 and tt[i]<ts1);dirO=not(leakS and not sys_)
            D=(inl if dirI else np.zeros_like(inl))|(outl if dirO else np.zeros_like(outl))
            inflow=pvin[i] if dirI else 0
            fill=fi[i];
            qLA=-(inflow+(reg[i])-fill)*s1; qLV=(ej[i]+reg[i]-fill-reD[i])*s2; qAO=(-st[i]+ro_[i]*(1 if dirO else 0)+reD[i])*s3
            src=np.array([0,qLA,qLV,qAO])
            ky=(sys_,dirI,dirO)
            if ky not in cache:cache[ky]=alive(F,D);log and print('  state',ky,'live',cache[ky].sum(),'of',len(ijk))
            step(u[0],u[1],u[2],p,F[0],F[1],F[2],lab,ijk,D,src[lab]*cache[ky],dt,Hh)
            p*=cache[ky]
            for ax in range(3):
                np.clip(u[ax],-380,380,out=u[ax]);a=np.moveaxis(u[ax],ax,0);dd=np.moveaxis(D,ax,0);a[1:-1][dd[:-1]&dd[1:]]*=.85
            if b==beats-1:
                k=int(i*nbin/nt);acc[k]+=cen(u[0],u[1],u[2],ijk);cn[k]+=1
        m=np.sqrt((acc**2).sum(-1)).max() if b==beats-1 else max(abs(x).max() for x in u)
        if log:print(' beat',b,'max',round(float(m),1),'t',round(time.time()-t0,1),flush=True)
    acc/=cn[:,None,None]
    return dict(lab=lab,ijk=ijk,acc=acc,LO=LO,inl=inl,outl=outl,T=T)
@njit(parallel=True,fastmath=True)
def samp(f,x,y,z_):  # not used directly
    return 0
@njit(fastmath=True)
def tri(f,x,y,zz):
    nx,ny,nz=f.shape
    x=min(max(x,0.),nx-1.001);y=min(max(y,0.),ny-1.001);zz=min(max(zz,0.),nz-1.001)
    i=int(x);j=int(y);k=int(zz);a=x-i;b=y-j;c=zz-k
    return ((f[i,j,k]*(1-a)+f[i+1,j,k]*a)*(1-b)+(f[i,j+1,k]*(1-a)+f[i+1,j+1,k]*a)*b)*(1-c)+((f[i,j,k+1]*(1-a)+f[i+1,j,k+1]*a)*(1-b)+(f[i,j+1,k+1]*(1-a)+f[i+1,j+1,k+1]*a)*b)*c
@njit(parallel=True,fastmath=True)
def adv(q,u,v,w,F,ax,dt,h,sgn,ox,oy,oz):
    r=np.zeros_like(q);nx,ny,nz=q.shape
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz):
                if not F[i,j,k]:continue
                x=i+ox;y=j+oy;zz=k+oz  # cell-corner units
                U=tri(u,x,y-.5,zz-.5);V=tri(v,x-.5,y,zz-.5);W=tri(w,x-.5,y-.5,zz)
                mx=x-.5*sgn*dt/h*U;my=y-.5*sgn*dt/h*V;mz=zz-.5*sgn*dt/h*W
                U=tri(u,mx,my-.5,mz-.5);V=tri(v,mx-.5,my,mz-.5);W=tri(w,mx-.5,my-.5,mz)
                r[i,j,k]=tri(q,x-sgn*dt/h*U-ox,y-sgn*dt/h*V-oy,zz-sgn*dt/h*W-oz)
    return r
@njit(parallel=True,fastmath=True)
def mac(q,q1,q2,F):
    r=np.zeros_like(q);nx,ny,nz=q.shape
    for i in prange(1,nx-1):
        for j in range(1,ny-1):
            for k in range(1,nz-1):
                if not F[i,j,k]:continue
                e=q1[i,j,k]+.5*(q[i,j,k]-q2[i,j,k])
                a=q[i-1:i+2,j-1:j+2,k-1:k+2]
                lo=min(q1[i,j,k],a.min());hi=max(q1[i,j,k],a.max());r[i,j,k]=min(max(e,lo),hi)
    return r
@njit(parallel=True,fastmath=True)
def visc(q,F,nu):
    r=q.copy();nx,ny,nz=q.shape
    for i in prange(1,nx-1):
        for j in range(1,ny-1):
            for k in range(1,nz-1):
                if not F[i,j,k]:continue
                s=0.;c=0
                for a,b,d in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
                    if F[i+a,j+b,k+d]:s+=q[i+a,j+b,k+d];c+=1
                if c:r[i,j,k]+=nu*(s-c*q[i,j,k])
    return r
@njit(parallel=True,fastmath=True)
def Ax(x,r,ijk,F0,F1,F2,D):
    for q in prange(len(ijk)):
        i,j,k=ijk[q]
        if D[i,j,k]:r[i,j,k]=0;continue
        s=0.;c=x[i,j,k]
        if F0[i,j,k]:s+=c-x[i-1,j,k]
        if F0[i+1,j,k]:s+=c-x[i+1,j,k]
        if F1[i,j,k]:s+=c-x[i,j-1,k]
        if F1[i,j+1,k]:s+=c-x[i,j+1,k]
        if F2[i,j,k]:s+=c-x[i,j,k-1]
        if F2[i,j,k+1]:s+=c-x[i,j,k+1]
        r[i,j,k]=s
@njit(fastmath=True)
def cg(p,b,ijk,F0,F1,F2,D,it,tol):
    r=np.zeros_like(p);Ap=np.zeros_like(p);Ax(p,Ap,ijk,F0,F1,F2,D)
    n=len(ijk);rr=0.;bb=1e-12
    d=np.zeros_like(p);zz=0.
    dg=np.ones_like(p)
    for q in range(n):
        i,j,k=ijk[q]
        if D[i,j,k]:continue
        dg[i,j,k]=max(1,int(F0[i,j,k])+int(F0[i+1,j,k])+int(F1[i,j,k])+int(F1[i,j+1,k])+int(F2[i,j,k])+int(F2[i,j,k+1]))
        r[i,j,k]=b[i,j,k]-Ap[i,j,k];d[i,j,k]=r[i,j,k]/dg[i,j,k];rr+=r[i,j,k]*d[i,j,k];bb+=b[i,j,k]**2/dg[i,j,k]
    for t in range(it):
        if rr<tol*tol*bb:break
        Ax(d,Ap,ijk,F0,F1,F2,D);dA=1e-30
        for q in range(n):
            i,j,k=ijk[q];dA+=d[i,j,k]*Ap[i,j,k]
        al=rr/dA;r2=0.
        for q in range(n):
            i,j,k=ijk[q]
            if D[i,j,k]:continue
            p[i,j,k]+=al*d[i,j,k];r[i,j,k]-=al*Ap[i,j,k];r2+=r[i,j,k]**2/dg[i,j,k]
        be=r2/rr;rr=r2
        for q in range(n):
            i,j,k=ijk[q]
            if D[i,j,k]:continue
            d[i,j,k]=r[i,j,k]/dg[i,j,k]+be*d[i,j,k]
    return t
@njit(fastmath=True)
def proj(u,v,w,p,F0,F1,F2,lab,ijk,D,src,h):
    b=np.zeros_like(p)
    for q in range(len(ijk)):
        i,j,k=ijk[q]
        if D[i,j,k]:p[i,j,k]=0;continue
        b[i,j,k]=src[i,j,k]*h-(u[i+1,j,k]-u[i,j,k]+v[i,j+1,k]-v[i,j,k]+w[i,j,k+1]-w[i,j,k])
    t=cg(p,b,ijk,F0,F1,F2,D,250,2e-3)
    for i in range(1,u.shape[0]-1):
        for j in range(u.shape[1]):
            for k in range(u.shape[2]):
                if F0[i,j,k]:u[i,j,k]-=p[i,j,k]-p[i-1,j,k]
    for i in range(v.shape[0]):
        for j in range(1,v.shape[1]-1):
            for k in range(v.shape[2]):
                if F1[i,j,k]:v[i,j,k]-=p[i,j,k]-p[i,j-1,k]
    for i in range(w.shape[0]):
        for j in range(w.shape[1]):
            for k in range(1,w.shape[2]-1):
                if F2[i,j,k]:w[i,j,k]-=p[i,j,k]-p[i,j,k-1]
    return t
def step(u,v,w,p,F0,F1,F2,lab,ijk,D,src,dt,h):
    u*=F0;v*=F1;w*=F2
    new=[]
    for q,F,ax,o in((u,F0,0,(0,.5,.5)),(v,F1,1,(.5,0,.5)),(w,F2,2,(.5,.5,0))):
        q1=adv(q,u,v,w,F,ax,dt,h,1.,*o);q2=adv(q1,u,v,w,F,ax,dt,h,-1.,*o);new.append(visc(mac(q,q1,q2,F),F,.025))
    u[:],v[:],w[:]=new
    proj(u,v,w,p,F0,F1,F2,lab,ijk,D,src,h)
    # project again without the source is not needed: velocities already carry the wall motion
@njit(parallel=True)
def cen(u,v,w,ijk):
    r=np.zeros((len(ijk),3),np.float32)
    for q in prange(len(ijk)):
        i,j,k=ijk[q];r[q,0]=.5*(u[i,j,k]+u[i+1,j,k]);r[q,1]=.5*(v[i,j,k]+v[i,j+1,k]);r[q,2]=.5*(w[i,j,k]+w[i,j,k+1])
    return r
if __name__=='__main__':
    s,m=sys.argv[1:3];r=run(s,m,beats=int(sys.argv[3]) if len(sys.argv)>3 else 3)
    np.savez_compressed(f'f_{s}_{m}.npz',**r)
    a=r['acc'];sp=np.sqrt((a**2).sum(-1));l=r['lab'][tuple(r['ijk'].T)]
    for i in(1,2,3):print('comp',i,'p99 speed per phase',np.percentile(sp[:,l==i],99,axis=1).round(0))
    A=a.reshape(24,-1);U,S,V=np.linalg.svd(A,full_matrices=False);print('POD',(np.cumsum(S**2)/np.sum(S**2)).round(4)[:12])
