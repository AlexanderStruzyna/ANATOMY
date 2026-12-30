# vessels of the heart for vesseltree.js: smooth middle lines, radii that only get thinner, every branch hung on its parent
from load import *
import pickle, struct
from scipy.ndimage import gaussian_filter1d, median_filter
from scipy.spatial import cKDTree
T=pickle.load(open('tree.pkl','rb'))
# the wall as the simulator has it
meta=json.load(open('meta.live.json')); B=open('heart.live.bin','rb').read(); off=0; parts={}
al=lambda x:(x+3)&~3
for p in meta:
    q=np.frombuffer(B,np.uint16,p['v']*3,off).reshape(-1,3); off=al(off+p['v']*6); I=np.frombuffer(B,np.uint32 if p['w'] else np.uint16,p['t']*3,off).reshape(-1,3); off=al(off+p['t']*(12 if p['w'] else 6)); A=np.frombuffer(B,np.uint8,p['v']*p['a'],off).reshape(p['v'],-1); off=al(off+p['v']*p['a'])
    lo,hi=np.array(p['lo']),np.array(p['hi']); parts[p['n']]=dict(p=p,v=lo+q*(hi-lo)/65535,f=I.astype(np.int64),a=A)
W=parts['Heart wall (myocardium)']; V=W['v']; F=W['f']; out=np.unpackbits(np.fromfile('outer0.bin',np.uint8),bitorder='little')[:len(V)].astype(bool)
m=trimesh.Trimesh(V,F,process=False); N=np.asarray(m.vertex_normals); oi=np.where(out)[0]; TO=cKDTree(V[oi])
if __name__=='__main__':
    print('outside points',out.sum(),'of',len(V))
    def foot(P,k=12):          # the nearest place of the outside surface and its normal, averaged over a small patch
        d,ix=TO.query(P,k=k); w=np.exp(-(d/0.12)**2)+1e-6; w/=w.sum(1,keepdims=True); s=(V[oi][ix]*w[...,None]).sum(1); n=(N[oi][ix]*w[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); return s,n
    def smooth(P,s):
        return np.stack([gaussian_filter1d(P[:,k],s,mode='nearest') for k in range(3)],1)
    L=[]
    def add(key,part,b,parent=None,tp=None,cut=None,sink=0.15,n=None,ext=None):
        P=b['p'].copy(); R=b['r'].copy()
        if cut: P,R=P[cut[0]:cut[1]],R[cut[0]:cut[1]]
        e0,e1=P[0].copy(),P[-1].copy(); Q=smooth(P,1.6); Q[0]=e0; Q[-1]=e1; Q[1]=(Q[1]+smooth(P,.8)[1])/2
        l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]
        rr=median_filter(R,7,mode='nearest'); k=max(2,min(6,len(rr)//4)); rr[:k]=np.median(rr[k:2*k+1]) if len(rr)>3*k else np.median(rr); rr=gaussian_filter1d(rr,3,mode='nearest')
        n=max(3,int(round(l[-1]/0.22))+1); s=np.linspace(0,l[-1],n); P2=np.stack([np.interp(s,l,Q[:,k]) for k in range(3)],1); R2=np.interp(s,l,rr)
        L.append(dict(k=key,part=part,p=parent,tp=tp,pts=P2,r=R2,len=l[-1])); return L[-1]
    G=lambda b,i:(lambda l:l[min(i,len(l)-1)]/l[-1])(np.r_[0,np.cumsum(np.linalg.norm(np.diff(b['p'],axis=0),axis=1))])
    def fam(name,part,names={},root=None,rtp=1.0,skip=()):
        t=T[name]; key={}
        for i,b in enumerate(t):
            if i in skip: continue
            nm=names.get(i); key[i]=nm[0] if nm else f'{name[:-1]}{i}'; pr=part if not nm else nm[1]
            if b['par']<0: add(key[i],pr,b,root,rtp)
            else:
                # inside a named branch the side twigs belong to it
                j=b['par']; 
                if not nm and j in names: names[i]=(key[i],names[j][1]); pr=names[j][1]
                add(key[i],pr,b,key[j],G(t[j],b['at']))
    KEY={}
    def P_(k): return next(v for v in L if v['k']==k)
    def hang(name,part,parents,**kw):
        """a separate piece of the scan is hung on the nearest place of its parent"""
        t=T[name]; P=t[0]['p']; best=(9,None,None,None)
        for k in parents:
            v=P_(k); q=v['pts']; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; s=np.linspace(0,l[-1],400); qq=np.stack([np.interp(s,l,q[:,j]) for j in range(3)],1); d=np.linalg.norm(qq-P[0],axis=1); i=d.argmin()
            if d[i]<best[0]: best=(d[i],k,s[i]/l[-1],qq[i])
        d,k,tp,pt=best; t[0]['p']=np.vstack([pt,P]); t[0]['r']=np.r_[t[0]['r'][0],t[0]['r']]
        for b in t[1:]:
            if b['par']==0: b['at']+=1
        print(name,'hangs on',k,'at %.2f'%tp,'gap %.2f'%d); fam(name,part,root=k,rtp=tp,**kw)
    # the circumflex ends where it leaves the groove between atrium and ventricle (7.2 cm); what goes on down the side wall is the obtuse marginal branch
    t=T['lcx0']; b=t[0]; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(b['p'],axis=0),axis=1))]; c=t[2]['at']; tw=t[1]
    om=dict(par=0,at=c,p=b['p'][c:],r=b['r'][c:]); b['p']=b['p'][:c+1]; b['r']=b['r'][:c+1]
    kids=[]
    for j in (2,3,4,5): kids.append(dict(par=6,at=max(0,t[j]['at']-c),p=t[j]['p'],r=t[j]['r']))
    T['lcx0']=[b,tw]; T['om0']=[dict(par=-1,at=0,p=om['p'],r=om['r'])]+[dict(par=0,at=k['at'],p=k['p'],r=k['r']) for k in kids]
    fam('lm0','lm'); fam('lad0','lad',{3:('D1','D1'),9:('D2','D2')},'lm0',1.0); fam('lcx0','lcx',{1:('OM2','OM2')},'lm0',1.0)
    fam('om0','OM1',{0:('OM1','OM1')},'lcx0',1.0); fam('rca0','rca')
    hang('pda0','pda',['rca0']); hang('pl0','pl',['rca0']); hang('am0','am',['rca0']); hang('am1','am',['rca0']); hang('am2','am',['rca0'],skip=(1,)); hang('am3','CON',['rca0'],skip=(1,))
    hang('lsep0','lsep',['lad0']); hang('lsep1','lsep',['lad0']); hang('lsep2','lsep',['lad0']); hang('rsep0','rsep',['pda0']); hang('rsep1','rsep',['pda0'])
    fam('cs0','cs',skip=(1,)); hang('gcv0','gcv',['cs0']); hang('mcv0','mcv',['cs0'],skip=(1,)); hang('pvl0','pvl',['cs0'],skip=(1,)); hang('pvl1','pvl',['gcv0','cs0']); fam('acv0','acv')
    # the artery of the sinus node is too thin for the scan: from the first piece of the right coronary artery behind the auricle over the front of the right atrium to the foot of the superior vena cava
    import scipy.sparse as sp; from scipy.sparse.csgraph import dijkstra; from noise import vn
    v=P_('rca0'); q=v['pts']; lq=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; s0=1.0; A0=np.array([np.interp(s0,lq,q[:,j]) for j in range(3)]); ch=W['a'][:,0]
    E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.unique(np.sort(E,1),axis=0); E=E[out[E].all(1)&(ch[E]==0).all(1)]; M=(V[E[:,0]]+V[E[:,1]])/2; ln=np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1)
    w=ln*(1+3*np.clip(M[:,2]-1.0,0,3))*np.exp(1.2*(vn(M*2.2)-0.5)); G_=sp.coo_matrix((np.r_[w,w],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(len(V),)*2).tocsr()
    ra=np.where(out&(ch==0))[0]; b=oi[TO.query([-4.5,3.75,0.6])[1]]; dist,pr=dijkstra(G_,indices=b,return_predecessors=True); d,i=cKDTree(V[ra]).query(A0,k=30); way=[ra[i][(2*d+dist[ra[i]]).argmin()]]
    while way[-1]!=b and pr[way[-1]]>=0: way.append(pr[way[-1]])
    P=np.vstack([[A0+(V[way[0]]-A0)*u for u in np.linspace(0,1,6,endpoint=False)],V[way]]); P=np.vstack([A0,smooth(P,2.4)[1:]]); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=int(l[-1]/0.2); s=np.linspace(0,l[-1],n); P=np.stack([np.interp(s,l,P[:,j]) for j in range(3)],1)
    L.append(dict(k='san0',part='SAN',p='rca0',tp=s0/lq[-1],pts=P,r=np.linspace(0.062,0.036,n),len=l[-1])); print('artery of the sinus node',l[-1].round(1),'cm',P[::4].round(1).tolist())
    # depth: the middle line a little under the surface, unless it lies deeper already (left main under the auricle, coronary sinus)
    for v in L:
        if v['part'] in('lsep','rsep','lm'): continue
        s_,n=foot(v['pts']); h=np.einsum('ij,ij->i',v['pts']-s_,n); w=np.minimum(h,-0.15*v['r'])-h; w[np.abs(h)>0.4]=0
        w=gaussian_filter1d(w,1.2,mode='nearest'); 
        if v['p']: w[0]=0
        v['pts']=v['pts']+n*w[:,None]
    KIND=lambda p:'v' if p in('cs','gcv','mcv','pvl','acv') else 'a'
    json.dump([dict(k=v['k'],part=v['part'],p=v['p'],tp=None if v['tp'] is None else round(float(v['tp']),4),kind=KIND(v['part']),pts=[[round(float(x),3) for x in p] for p in v['pts']],r=[round(float(x),4) for x in v['r']]) for v in L],open('ves.json','w'))
    print(len(L),'vessels,',round(sum(v['len'] for v in L)),'cm')
