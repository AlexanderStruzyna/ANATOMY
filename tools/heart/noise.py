import numpy as np
def hsh(i):
    i=i.astype(np.int64); n=(i[...,0]*73856093 ^ i[...,1]*19349663 ^ i[...,2]*83492791)&0x7fffffff; n=(n*1103515245+12345)&0x7fffffff; n^=n>>13; n=(n*1274126177)&0x7fffffff; return (n&0xffff)/65535.
def vn(p):
    i=np.floor(p); f=p-i; f=f*f*(3-2*f); r=0
    for a in range(8):
        o=np.array([a&1,(a>>1)&1,(a>>2)&1]); w=np.prod(np.where(o,f,1-f),axis=-1); r=r+w*hsh(i+o)
    return r
def fbm(p,o=3):
    s=0;a=.5;t=0
    for k in range(o): s=s+a*vn(p*2**k+k*17.3); t+=a; a*=.5
    return s/t
