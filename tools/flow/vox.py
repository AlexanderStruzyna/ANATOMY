import json,numpy as np,numba as nb,sys
from scipy import ndimage as nd
R='/home/user/anatomy/heart/'
meta=json.load(open(R+'meta.json'));lm=json.load(open(R+'lmk.json'));buf=open(R+'heart.bin','rb').read()
al=lambda o:(o+3)&~3
M=[];o=0
for p in meta:
    q=np.frombuffer(buf,np.uint16,p['v']*3,o).reshape(-1,3);o=al(o+p['v']*6)
    I=np.frombuffer(buf,np.uint32 if p['w'] else np.uint16,p['t']*3,o).reshape(-1,3).astype(np.int64);o=al(o+p['t']*(12 if p['w'] else 6))
    A=np.frombuffer(buf,np.uint8,p['v']*p['a'],o).reshape(-1,p['a']);o=al(o+p['v']*p['a'])
    lo=np.array(p['lo']);hi=np.array(p['hi']);M.append((p['id'],p['c'],p['n'],lo+q/65535*(hi-lo),I,A))
h=0.1; LO=np.array([-6.4,-6.4,-7.0]); N=np.array([128,150,130])   # y up to 8.6
@nb.njit
def para(V,I,LO,h,N,ax):
    # parity rasterise along axis ax (count of crossings), returns bool solid
    a=(ax+1)%3;b=(ax+2)%3
    cnt=np.zeros((N[0],N[1],N[2]),np.int8)
    for t in range(len(I)):
        A=V[I[t,0]];B=V[I[t,1]];C=V[I[t,2]]
        u0,u1,u2=[(P[a]-LO[a])/h-0.5+1e-5*1.37 for P in (A,B,C)];v0,v1,v2=[(P[b]-LO[b])/h-0.5+1e-5*0.73 for P in (A,B,C)]
        d=(u1-u0)*(v2-v0)-(u2-u0)*(v1-v0)
        if abs(d)<1e-12: continue
        for i in range(max(0,int(np.ceil(min(u0,u1,u2)))),min(N[a]-1,int(np.floor(max(u0,u1,u2))))+1):
            for j in range(max(0,int(np.ceil(min(v0,v1,v2)))),min(N[b]-1,int(np.floor(max(v0,v1,v2))))+1):
                w1=((i-u0)*(v2-v0)-(u2-u0)*(j-v0))/d;w2=((u1-u0)*(j-v0)-(i-u0)*(v1-v0))/d
                if w1<0 or w2<0 or w1+w2>1: continue
                z=((A[ax]+w1*(B[ax]-A[ax])+w2*(C[ax]-A[ax]))-LO[ax])/h-0.5
                k=int(np.ceil(z))
                if k<0:k=0
                if k>=N[ax]: continue
                q=np.zeros(3,np.int64);q[a]=i;q[b]=j;q[ax]=k
                cnt[q[0],q[1],q[2]]+=1
    return cnt
def solid(V,I):
    r=[]
    for ax in range(3): r.append(np.cumsum(para(V,I,LO,h,N,ax),axis=ax)%2)
    return sum(r)>=2
def idx(p): return tuple(np.round((np.array(p)-LO)/h-0.5).astype(int))
if __name__=='__main__':
    out={}
    for id,c,n,V,I,A in M:
        if c in('wall','valve','pap','aorta','cava','pa','pv'):
            s=solid(V,I);out.setdefault(c,np.zeros(tuple(N),bool));out[c]|=s;print(id,n,c,s.sum()*h**3)
    np.savez_compressed('/tmp/h/fl/vox.npz',**out)
    w=out['wall'];ves=out['aorta']|out['cava']|out['pa']|out['pv']
    # cavities: label non wall after closing small leaks
    from scipy.ndimage import label
    for nm in ['cRA','cRV','cLA','cLV','AV','PV','TV','MV']:
        i=idx(lm[nm]);print(nm,i,'wall' if w[i] else 'free',[k for k in out if out[k][i]])
    d=nd.distance_transform_edt(~w)*h
    for nm in ['cRA','cRV','cLA','cLV']: print(nm,'dist to wall',d[idx(lm[nm])])
