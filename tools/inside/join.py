# join.py V|N [write]: joins every branch to what it comes from, chooses control points and writes the simulator's file
import sys,re,time,pickle,collections; import fit; from fit import *
JOIN={'N':[(r'n_phr[35]','n_phr'),(r'mb_scal','bp_root_C5'),(r'mb_psoas','lp_fem_L3'),(r'cn10_(?:hep|lat_a)','cn10_tr_L'),(r'cn10_(?:cel|lat_p|grassi)','cn10_tr_R'),(r'bvn_(L\d)','svn_\1_R'),(r'n_clu_s([123])','lbr_L\\1'),(r'n_clu_i','n_pfc'),(r'ic_ac_T(\d+)','ic_T\\1'),(r'ic_acl_T(\d+)','ic_ac_T\\1'),(r'ic_lc_(\d+)','ic_T\\1'),(r'ic_lcp_(\d+)','ic_lc_\\1'),(r'[ml]br_(T\d+)','dr_\\1'),(r'n_srdd.*','n_srad'),(r'mb_ecrb','n_pin'),(r'n_pldig_4b?|n_lplc','n_lpls'),(r'n_ddig_4.*','n_idcf'),(r'n_ddig_[23].*','n_mdcf'),(r'n_clu_m([123])','dr_S\\1'),(r'n_lt','bp_root_C6'),(r'n_ds','bp_root_C5'),(r'dr_([CTLS]\d+)','sn_\\1'),(r'n_med1','n_med'),(r'(cn7_(?:temporal|zygomatic|buccal|marginal)|cn5_(?:so|io|mn))_\d','\\1'),(r'cn7_(temporal|zygomatic|buccal|marginal|cervical|pa)','cn7'),(r'n_scb','n_lsc')],
      'V':[(r'dpa_arch','radsn'),(r'dig2b','dpa_arch'),(r'radsn','rad')]}
def bend(x,h=.25):          # the angle between the direction h cm before and after every point
    s=arc(x); g=lambda u: np.stack([np.interp(np.clip(u,0,s[-1]),s,x[:,k]) for k in range(3)],1); a,b=x-g(s-h),g(s+h)-x; la,lb=np.linalg.norm(a,axis=1),np.linalg.norm(b,axis=1); c=(a*b).sum(1)/np.maximum(la*lb,1e-9); w=np.degrees(np.arccos(np.clip(c,-1,1))); w[(s<h*.6)|(s>s[-1]-h*.6)]=0; return w
def unkink(x,top=50):
    if len(x)<4 or arc(x)[-1]<1.0: return None
    y=even(x,.1); w=bend(y)
    if w.max()<top: return None
    a,b=y[0].copy(),y[-1].copy()
    for _ in range(160):
        w=bend(y)
        if w.max()<top*.85: break
        s=arc(y); i=np.flatnonzero(w>top*.7); m=np.exp(-.5*(np.abs(s[:,None]-s[i][None]).min(1)/.3)**2) if len(i) else np.zeros(len(y)); z=y.copy(); z[1:-1]=(y[:-2]+y[1:-1]*2+y[2:])/4
        for _q in range(3): z[1:-1]=(z[:-2]+z[1:-1]*2+z[2:])/4
        y=y+m[:,None]*(z-y); y[0],y[-1]=a,b; y=even(y,.1); y[0],y[-1]=a,b
    return even(y,.2)
def run(sim,write):
    t0=time.time(); fit.init(); f=REPO+('vascular/vessels.json' if sim=='V' else 'nervous-system/nerves.json'); J=json.loads(__import__('subprocess').run(['git','-C',REPO,'show',OLD+':'+f[len(REPO):]],capture_output=True).stdout); L=J['v' if sim=='V' else 'nerves']; pk='parent' if sim=='V' else 'par'
    K={d['k']:d for d in L}; z=pickle.load(open('co_%s.pkl'%sim,'rb')); CO,RR,NEW=z['CO'],z['RR'],z['NEW']; X=pickle.load(open('x_%s.pkl'%sim,'rb'))
    old={k:even(catmull(d['pts'],0.1)[0],0.15) for k,d in K.items()}
    for k,(par,p) in NEW.items():
        d=dict(K[NAMES.get(base(k),base(par))+k[-2:]] if sim=='N' or 1 else 0); d=json.loads(json.dumps(d)); d['k']=k; d[pk]=par if sim=='V' else base(par); trunkname(k,d) if base(k) not in TITLES else d.update(n=TITLES[base(k)]%{'S':'Right' if k.endswith('_R') else 'Left'}); d.pop('mesh',None); K[k]=d; L.append(d)
    raw={k:np.atleast_1d(np.array(RR.get(k,d['r']),float)) for k,d in K.items()}; cur={k:(X[k][1] if k in X else old[k]) for k in K}; des={k:(X[k][0] if k in CO or k in NEW else old[k]) for k in K}; hand=set(CO)|set(NEW)
    prof=lambda k,n: np.interp(np.linspace(0,1,n),np.linspace(0,1,len(raw[k])),raw[k]) if len(raw[k])>1 else np.full(n,raw[k][0]); bl=bold if sim=='V' else (lambda r:r); R={k:bl(prof(k,len(cur[k]))) for k in K}
    def parent(k):
        for p,q in JOIN[sim]:
            m=re.fullmatch(p,base(k))
            if m:
                t=m.expand(q)
                for t in (t+k[-2:],t):
                    if t in K: return t
        p=K[k].get(pk)
        if not p: return None
        for t in (p,p+k[-2:] if k[-2:] in('_R','_L') else p): 
            if t in K and t!=k: return t
    PAR={k:parent(k) for k in K}; kids=collections.defaultdict(list); [kids[p].append(k) for k,p in PAR.items() if p]
    # contacts between ends and other paths
    con=[]; sets=[('hand',[k for k in K if k in hand],des),('old',[k for k in K if k in old],old)]; got={}
    for nm,ks,geo in sets:
        al=np.concatenate([geo[k] for k in ks]); ow=np.concatenate([np.full(len(geo[k]),i) for i,k in enumerate(ks)]); ix=np.concatenate([np.arange(len(geo[k])) for k in ks]); T=cKDTree(al)
        for k in ks:
            for e in (0,1):
                if (k,e) in got: continue
                p=geo[k][0 if e==0 else -1]; rk=float(raw[k][0 if e==0 else -1]); best=None
                for j in T.query_ball_point(p,1.6):
                    q=ks[ow[j]]; 
                    if q==k or q in kids[k] or PAR.get(q)==k: continue
                    g=np.linalg.norm(al[j]-p); rq=float(prof(q,len(geo[q]))[ix[j]]); lim=rk+rq+(0.3 if nm=='hand' else 0.12)
                    if g<lim and (best is None or g-rq<best[0]): best=(g-rq,q,ix[j]/max(1,len(geo[q])-1),nm,g)
                if best: got[(k,e)]=best
    AT={}                  # which end of a branch sits on what it comes from: as in the old paths
    for k,p in PAR.items():
        if not p: continue
        if sim=='V': AT[k]=0 if K[k].get('kind')=='a' else 1
        elif k in NEW or k.startswith('mb_'): AT[k]=0
        else: q,x=(old[p],old[k]) if k in old and p in old else (cur[p],cur[k]); AT[k]=0 if np.linalg.norm(q-x[0],axis=1).min()<=np.linalg.norm(q-x[-1],axis=1).min()+0.4 else 1
    def tgt(k,e):          # where this end belongs now
        p=PAR.get(k); x=cur[k]; end=x[0 if e==0 else -1]
        if p:
            q=cur[p]; at=AT[k]
            if sim=='V' and K[k].get('kind')!='a' and k in('rpv','lpv'): at=0
            if e==at:
                b=got.get((k,e)); j=int(round(b[2]*(len(q)-1))) if b and b[1]==p and not (b[3]=='old' and p in hand) else int(np.linalg.norm(q-end,axis=1).argmin()); return p,j
        b=got.get((k,e))
        if b and b[1]!=p:
            q=b[1]; 
            if raw[q].max()<raw[k].max()*0.8 and (q not in hand or k in hand) and not (sim=='V' and K[k].get('term')): return None      # the thinner one comes to the thicker one
            if b[3]=='old' and q in hand and k in hand: return None
            y=cur[q]; j=int(round(b[2]*(len(y)-1))) if not (b[3]=='old' and q in hand) else int(np.linalg.norm(y-end,axis=1).argmin()); 
            if np.linalg.norm(y[j]-end)>1.5: return None
            return q,j
    far=[]; moved=set(X); touched=set()
    def depth(k,seen=()): p=PAR.get(k); return 0 if not p or p in seen else 1+depth(p,seen+(k,))
    order=sorted(K,key=depth)
    def join_all(times,near=4.0):
        for it in range(times):
            n=0
            for k in order:
                if 'mesh' in K[k]: continue
                x=cur[k]; D=[np.zeros(3),np.zeros(3)]
                for e in (0,1):
                    t=tgt(k,e)
                    if not t: continue
                    q,j=t; 
                    if not (k in moved or q in moved or q in touched) and not PAR.get(k)==q: continue
                    y=cur[q][j]; rq=R[q][min(j,len(R[q])-1)]; end=x[0 if e==0 else -1]; v=end-y; g=np.linalg.norm(v)
                    if g<=max(rq*1.05,0.06) and not(rq<0.3 and g>0.1): continue
                    if g>near: far.append((k,q,round(g,1))); continue
                    inn=x[min(3,len(x)-1)]-y if e==0 else x[max(-4,-len(x))]-y; w=unit(inn) if np.linalg.norm(inn)>1e-6 else v/g; to=y+w*(rq*0.75 if rq>0.3 else 0.0); D[e]=to-end
                if max(np.linalg.norm(D[0]),np.linalg.norm(D[1]))<0.03: continue
                s=arc(x); u=s/s[-1]; W=max(0.6,min(2.2,s[-1]/4)); cur[k]=x+np.outer(np.exp(-s/W)*(1-u),D[0])+np.outer(np.exp(-(s[-1]-s)/W)*u,D[1]); touched.add(k); n+=1
            if not n: break
        return it+1
    it=join_all(4)-1
    print('joined',len(touched),'in',it+1,'passes',round(time.time()-t0,1),'s; too far to join:',sorted(set(far),key=lambda a:-a[2])[:12])
    # a last light pass with the ends held
    al=np.concatenate([cur[k] for k in touched]) if touched else np.zeros((0,3)); dp=Fields().skin(al)[0]; o=0; PA=[]
    for k in list(touched):
        n=len(cur[k]); out=(dp[o:o+n]-R[k][:n]).min() if len(R[k])>=n else dp[o:o+n].min(); o+=n; c=cls(sim,k)
        if (k in X and c) or out<0.02: d,l=c or (float(R[k].max())+0.1,FREE); PA.append(dict(k=k,P0=cur[k],r=R[k],dmin=d,layer=l,D0=np.zeros(3),D1=np.zeros(3)))
    if PA:
        for p,x in zip(PA,solve(PA,rounds=10)): cur[p['k']]=x
    n_=0
    for k in K:
        if 'mesh' in K[k] or k.startswith(('g_','cord')) : continue
        y=unkink(cur[k])
        if y is not None: cur[k]=y; touched.add(k); n_+=1; R[k]=bl(prof(k,len(y)))
    print('kinks taken out of',n_)
    join_all(2,1.0)          # the light pass moved some of them a little: the branches follow
    ch=[k for k in K if k in X or k in touched]; print(len(ch),'changed; light pass over',len(PA),round(time.time()-t0,1),'s')
    al=np.concatenate([cur[k] for k in ch]); dp=Fields().skin(al)[0]; o=0; bad=[]
    for k in ch: n=len(cur[k]); m=(dp[o:o+n]-R[k]).min(); o+=n; bad.append((round(float(m),2),k))
    bad.sort(); print('thinnest skin over a wall:',bad[:16])
    n0=n1=0
    for k in ch:
        d=K[k]; x=cur[k]; kn=knots(x,(0.02 if len(x)<=12 else 0.03)+0.05*min(0.4,float(raw[k].max()))); s=arc(x); n0+=len(d['pts']); n1+=len(kn); d['pts']=[[round(float(c),3) for c in x[i]] for i in kn]
        if isinstance(d['r'],list) or k in RR: rr=raw[k]; d['r']=[round(float(np.interp(s[i]/s[-1],np.linspace(0,1,len(rr)),rr)),3) for i in kn]
    if sim=='V':
        fin={k:catmull(d['pts'],0.1)[0] for k,d in K.items()}; cs=set(ch)
        for k,d in K.items():
            p=PAR.get(k)
            if not p: continue
            if base(k) in ('dpa_arch','radsn') or k in NEW: d['parent']=p
            if k in cs or p in cs: y=fin[p]; e=fin[k][0] if d['kind']=='a' or k in('rpv','lpv') else fin[k][-1]; j=int(np.linalg.norm(y-e,axis=1).argmin()); s=arc(y); d['tp']=round(float(s[j]/s[-1]),3)
    print('control points',n0,'->',n1,'; file',len(json.dumps(J,separators=(',',':')))); pickle.dump(dict(cur=cur,PAR=PAR,ch=ch),open('fin_%s.pkl'%sim,'wb'))
    # how each end looks: 0 plain, 1 it opens into a thicker one (flare), 2 free (fine tip)
    ks=[k for k in K if len(K[k]['pts'])>1]; fin2={k:catmull(K[k]['pts'],0.1)[0] for k in ks}; al=np.concatenate([fin2[k] for k in ks]); ow=np.repeat(np.arange(len(ks)),[len(fin2[k]) for k in ks]); ix=np.concatenate([np.arange(len(fin2[k])) for k in ks]); T=cKDTree(al); rm=np.array([float(bl(np.atleast_1d(np.array(K[k]['r'],float))).max()) for k in ks]); cnt=[0]*9
    for i,k in enumerate(ks):
        x=fin2[k]; code=[]
        for e in (0,-1):
            j=np.array(T.query_ball_point(x[e],rm.max()+.12)); j=j[ow[j]!=i]; g=np.linalg.norm(al[j]-x[e],axis=1)-rm[ow[j]]; j=j[g<.07]
            if sim=='V': j=np.array([q for q in j if K[ks[ow[q]]]['kind']==K[k]['kind'] or PAR.get(k)==ks[ow[q]] or PAR.get(ks[ow[q]])==k],int)
            inner=[q for q in j if 3<ix[q]<len(fin2[ks[ow[q]]])-4 and rm[ow[q]]>=rm[i]*.8]; code.append(1 if inner else 0 if len(j) else 2)
        if k.startswith(('root_','g_','cn')) and sim=='N' and code[0]==2: code[0]=0
        if K[k].get('ganglion'): code=[0,0]
        c=code[0]*3+code[1]; cnt[c]+=1
        if c: K[k]['e']=c
        else: K[k].pop('e',None)
    print('ends (start*3+end):',cnt)
    if sim=='N':
        for k,p in PAR.items():
            if p and AT[k]==0 and any(re.fullmatch(a,base(k)) for a,_ in JOIN[sim]): K[k]['par']=base(p)
    if write: json.dump(J,open(f,'w'),separators=(',',':')); print('written',f)
fg=dict(dig1b='thumb, outer side',dig2b='index finger, thumb side',dig3b='middle finger, thumb side',dig4b='ring finger, little finger side',dig5b='little finger, outer side')
TITLES={k:'%(S)s digital artery of the '+v for k,v in fg.items()}; TITLES.update(n_pldig_1b='Deep and medial plantar digital nerve: big toe (outer side)',n_pldig_2b='Medial plantar digital nerve: second toe (outer side)',n_pldig_3b='Plantar digital nerve: third toe (outer side)',n_pldig_4b='Lateral plantar digital nerve: fourth toe (outer side)')
TITLES.update(n_phr_a='Phrenic nerve: front (sternal) branch to the diaphragm',n_phr_l='Phrenic nerve: front outer branch to the diaphragm',n_phr_p='Phrenic nerve: back outer branch to the diaphragm')
NAMES=dict(dig1b='dig1',dig2b='dig2',dig3b='dig3',dig4b='dig4',dig5b='dig5',n_pldig_1b='n_pldig_1',n_pldig_2b='n_pldig_2',n_pldig_3b='n_pldig_3',n_pldig_4b='n_pldig_4')
FACE=dict(cn7_temporal_2='Facial nerve: temporal branch, front twig (ring muscle of the eye)',cn7_temporal_3='Facial nerve: temporal branch, back twig (temple)',cn7_zygomatic_2='Facial nerve: zygomatic branch, lower twig (lower eyelid)',cn7_buccal_2='Facial nerve: buccal branch, lower twig (buccinator, corner of the mouth)',cn7_buccal_3='Facial nerve: buccal branch, twig to the nose and upper lip',
  cn7_marginal_2='Facial nerve: marginal mandibular branch, twig to the chin',cn5_so_2='Supraorbital nerve (V1): deep lateral branch',cn5_io_2='Infraorbital nerve (V2): branch to the side of the nose',cn5_io_3='Infraorbital nerve (V2): branch to the lower eyelid',cn5_mn_2='Mental nerve (V3): branch to the chin',n_tc_2='Transverse cervical nerve (C2, C3): lower branch',n_ga_2='Great auricular nerve (C2, C3): front branch (skin over the parotid gland)')
def trunkname(k,d):       # the new branches of the rib nerves, of the back and of the face
    if base(k) in FACE: d['n']=FACE[base(k)]; d['par']=re.sub(r'_\d$','',base(k)); return
    m=re.fullmatch(r'(ic_ac|ic_acl|ic_lcp|ic_lc|mbr|lbr)_T?(\d+)',base(k)); a,i=m[1],int(m[2]); t='T%d'%i; up=i<=6; nerve='intercostal nerve '+t if i<12 else 'the subcostal nerve (T12)'
    d['n']={'ic_ac':'Anterior cutaneous branch of '+nerve+(' (pierces pectoralis major)' if up else ''),'ic_acl':'Anterior cutaneous branch of '+nerve+', lateral twig','ic_lcp':'Lateral cutaneous branch of '+nerve+', posterior branch','ic_lc':'Lateral cutaneous branch of '+nerve+' (skin over the hip)',
      'mbr':'Medial branch of '+t+' dorsal ramus ('+('multifidus and semispinalis; its end reaches the skin beside the spine)' if up else 'multifidus and facet joints)'),'lbr':'Lateral branch of '+t+' dorsal ramus (longissimus and iliocostalis'+(')' if up else '; its end reaches the skin of the back)')}[a]
    d['par']={'ic_ac':'ic_'+t,'ic_acl':'ic_ac_'+t,'ic_lcp':'ic_lc_%d'%i,'ic_lc':'ic_'+t,'mbr':'dr_'+t,'lbr':'dr_'+t}[a]; d['roots']=[t]
    if 'seg' in d: d['seg']=t
if __name__=='__main__': run(sys.argv[1],'write' in sys.argv)
