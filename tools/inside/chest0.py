import sys; from lib import *
V={d['k']:d for d in json.load(open(REPO+'vascular/vessels.json'))['v']}
def pack(sim,f,shift):          # the shapes of one simulator, in body space
    m=json.load(open(REPO+sim+'/meta.json')); b=open(REPO+sim+'/'+f,'rb').read(); off=0; o={}
    for p in m:
        q=np.frombuffer(b,'<u2',p['v']*3,off).reshape(-1,3).astype(float); off+=p['v']*6; off=(off+3)&~3; n=p['t']*3; I=np.frombuffer(b,'<u4' if p['w'] else '<u2',n,off).astype(int); off+=n*(4 if p['w'] else 2); off=(off+3)&~3; off+=p['v']*p.get('a',0); off=(off+3)&~3
        lo,hi=np.array(p['lo']),np.array(p['hi']); o[p['id']]=((lo+q/65535*(hi-lo))-np.array(shift))[I].reshape(-1,3,3)
    return o
if __name__=='__main__':
    surf=lambda T,dens=30: np.concatenate([samples(t,dens)[0] for t in T])
    U=pack('lungs','lungs.bin',(0,-124,-10.6)); H=surf([stl('FMA7274')])
    for s,ids in (('R',['FMA7333','FMA7383','FMA7337']),('L',['FMA7370','FMA7371'])):
        L=surf([U[i] for i in ids]); q=-1 if s=='R' else 1
        print(s,'heart box',H.min(0).round(1),H.max(0).round(1),'lung box',L.min(0).round(1),L.max(0).round(1))
        for y in (134,133,131,129,127,125,123,121,119,117.5,116.5):
            r=[]
            for z in (7,8,9,10,11,12,13,14,15):
                h=H[(abs(H[:,1]-y)<.4)&(abs(H[:,2]-z)<.4)]; l=L[(abs(L[:,1]-y)<.4)&(abs(L[:,2]-z)<.4)]
                r.append('z%d h%s l%s'%(z,'%.1f'%((h[:,0]*q).max()*q) if len(h) else '-', '%.1f'%((l[:,0]*q).min()*q) if len(l) else '-'))
            print(y,' | '.join(r))
    D=surf([stl('FMA13295')],20); print('dia box',D.min(0).round(1),D.max(0).round(1))
    for x in (-9,-8,-7,-6,-5,-4,-3,3,4,5,6,7,8,9): print(x,[(z,round(float(D[(abs(D[:,0]-x)<.4)&(abs(D[:,2]-z)<.5)][:,1].max()),1)) for z in (8,10,12,14,16) if ((abs(D[:,0]-x)<.4)&(abs(D[:,2]-z)<.5)).any()])
    for s,f in (('R','FMA13392'),('L','FMA13393')):
        M=surf([stl(f)],200); print('ant scalene',s,M.min(0).round(1),M.max(0).round(1))
        for y in (143,142,141,140,139,138,137,136,135,134,133.5): m=M[abs(M[:,1]-y)<.25]; print(y,'x %.1f..%.1f front z %.1f at x %.1f'%(m[:,0].min(),m[:,0].max(),m[:,2].max(),m[m[:,2].argmax(),0]) if len(m) else '-')
    for k in ('sub_R','sub_L','scv_R','scv_L','bcv_R','bcv_L','svc','ij_R','ij_L','ita_R','ita_L','cca_L','thyct_R','trscap_R','supscap_R','pcphr_R','pcphr_L'):
        if k in V: print(k,V[k]['r'] if not isinstance(V[k]['r'],list) else V[k]['r'][0],[[round(c,1) for c in p] for p in V[k]['pts']][::max(1,len(V[k]['pts'])//6)])
