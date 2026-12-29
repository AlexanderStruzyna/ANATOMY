import sys; from lib import *
from concurrent.futures import ThreadPoolExecutor
def build(cat,dens,out,extra=()):
    M=[m for m in meta('musculoskeletal') if m['c']==cat]; print(cat,len(M),M[0]['id'],M[0]['n'])
    C,N,W,names=[],[],[],[]
    def one(m):
        f=m['id']; 
        if not os.path.exists(STL+f+'.stl'): return None
        t=stl(f); c,n=samples(t,dens,1); vol=np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2])).sum()/6; return c,(n if vol>0 else -n),m['n'],vol
    with ThreadPoolExecutor(4) as ex: R=list(ex.map(one,M))
    miss=[m['n'] for m,r in zip(M,R) if r is None]; print('missing',miss[:10],len(miss)); R=[r for r in R if r]
    for j,(c,n,nm,vol) in enumerate(R): C.append(c); N.append(n); W.append(np.full(len(c),j,'i2')); names.append(nm)
    np.savez(out,c=np.concatenate(C).astype('f4'),n=np.concatenate(N).astype('f4'),w=np.concatenate(W),names=np.array(names)); print(out,sum(map(len,C)))
if __name__=='__main__': build(sys.argv[1],float(sys.argv[2]),sys.argv[3])
