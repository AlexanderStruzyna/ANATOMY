# the great vessels again as lines with a true middle and a true width; where a trunk forks, its branches start at one common point
import sys, json, pickle, numpy as np
from lib import *
from scan1 import even, smooth
F=REPO+'vascular/vessels.json'; import os, shutil
if not os.path.exists('/tmp/anatomy-inside/v_before_scan.json'): shutil.copy(F,'/tmp/anatomy-inside/v_before_scan.json')
D=json.load(open('/tmp/anatomy-inside/v_before_scan.json')); L=D['v']; V={v['k']:v for v in L}; S=pickle.load(open('/tmp/anatomy-inside/scan1.pkl','rb'))
old={k:catmull(V[k]['pts'],.05)[0] for k in V}
def way(c): return np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
def near(c,p): d=np.linalg.norm(c-p,axis=1); i=int(d.argmin()); return i,float(d[i])
line={}; rad={}
for k,o in S.items():
    c,R,ok=o['c'],o['R'],o['ok'].copy(); r=np.sqrt(np.nanmean(R**2,axis=1)); r=np.where(ok,r,np.nan); med=np.array([np.nanmedian(r[max(0,i-6):i+7]) for i in range(len(r))]); g=np.isfinite(R).mean(1)
    ok&=np.abs(r/med-1)<.22; i0,i1=ok.argmax(),len(ok)-1-ok[::-1].argmax()
    if i1-i0>8: ok[i0:i0+2]=False; ok[i1-1:i1+1]=False
    if k in('spa','splv'): ok&=g>.9
    i=np.nonzero(ok)[0]; m=c[i[0]:i[-1]+1]; rr=np.interp(np.arange(i[0],i[-1]+1),i,r[i]); w=np.exp(-((np.arange(len(rr))[:,None]-np.arange(len(rr))[None])**2)/(2*2.2**2)); rr=(w@rr)/w.sum(1)
    q=even(old[k],.25); T=np.gradient(q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; d=np.linalg.norm(q[:,None]-m[None],axis=2); j=d.argmin(1); de=m[j]-q; de-=(de*T).sum(1)[:,None]*T
    free=(j==0)&(np.linalg.norm(m[j]-q,axis=1)>np.linalg.norm(de,axis=1)+.13)|(j==len(m)-1)&(np.linalg.norm(m[j]-q,axis=1)>np.linalg.norm(de,axis=1)+.13); use=np.nonzero(~free)[0]
    for x in np.nonzero(free)[0]: e=use[np.abs(use-x).argmin()]; de[x]=de[e]*np.exp(-abs(x-e)*.25/1.)
    de=smooth(de,5.0 if k in('desc','ivc') else 2.0); line[k]=q+de; rad[k]=rr[j]; print(k,'moved %.2f mean, %.2f most'%(np.linalg.norm(de,axis=1).mean(),np.linalg.norm(de,axis=1).max()),'measured',len(use),'of',len(q),end=' | ')
print()
# where the scan is too wide or too narrow for the anatomy: usual widths (radius in cm)
FIX=dict(ima=(.22,.17),ra_R=(.31,.25),ra_L=(.31,.25),splv=(.36,.44),smv=(.42,.5),lga=(.2,.18),cha=(.27,.25),spa=(.3,.24))
for k,(a,b) in FIX.items(): rad[k]=np.linspace(a,b,len(rad[k]))
def back(k): return line[k][::-1],rad[k][::-1]
def cut(k,i,end):  # keep the line up to i (end) or from i (start)
    if end: line[k]=line[k][:i+1]; rad[k]=rad[k][:i+1]
    else: line[k]=line[k][i:]; rad[k]=rad[k][i:]
def attach(k,J,start,gap):  # the line begins (or ends) at J; what lies closer than gap to J is left to the curve
    c=line[k] if start else line[k][::-1]; r=rad[k] if start else rad[k][::-1]; d=np.linalg.norm(c-J,axis=1); i=int(np.nonzero(d<gap)[0][-1])+1 if (d<gap).any() else 0; i=min(i,len(c)-3)
    c=np.r_[[J],c[i:]]; r=np.r_[[r[i]],r[i:]]; line[k],rad[k]=(c,r) if start else (c[::-1],r[::-1])
out={}
def fork(trunk,kids,end,at=None,gap=None):   # end: the trunk ends in its branches (arteries), else its beginning (veins)
    t=line[trunk]; J=old[trunk][-1 if end else 0] if at is None else at; i,_=near(t,J); 
    if end: cut(trunk,i,True); line[trunk][-1]=line[trunk][-1]
    else: cut(trunk,i,False)
    J=line[trunk][-1 if end else 0].copy(); R=rad[trunk][-1 if end else 0]
    for k in kids:
        if k in line: attach(k,J,end,gap or 1.5*R)
        else: out.setdefault(k,{})['J']=(J,end)
    return J
P=lambda k,u: old[k][int(round(u*(len(old[k])-1)))]
# one after the other along the aorta
def chain(a,b): J=(line[a][-1]+line[b][0])/2; line[a]=np.r_[line[a][:-1],[J]]; line[b]=np.r_[[J],line[b][1:]]; r=(rad[a][-1]+rad[b][0])/2; rad[a][-1]=r; rad[b][0]=r
def gapfill(a,b):  # bring the two ends together where the cut faces were left out
    d=np.linalg.norm(line[a][-1]-line[b][0]); return d
print('gaps',gapfill('asc','arch'),gapfill('arch','desc')); chain('asc','arch'); chain('arch','desc')
fork('desc',['cia_R','cia_L'],True,P('desc',.985)); fork('cia_R',['eia_R','iia_R'],True,P('cia_R',.92)); fork('cia_L',['eia_L','iia_L'],True,P('cia_L',.86)); fork('bct',['sub_R','cca_R'],True,P('bct',.76)); fork('celiac',['cha','spa'],True,P('celiac',.86))
fork('svc',['bcv_R','bcv_L'],False,P('svc',.2)); fork('bcv_R',['ij_R','scv_R'],False,P('bcv_R',.111)); fork('bcv_L',['ij_L','scv_L'],False,P('bcv_L',.05)); fork('ivc',['civ_R','civ_L'],False,P('ivc',.02)); fork('civ_R',['eiv_R','iiv_R'],False,P('civ_R',.06)); fork('civ_L',['eiv_L','iiv_L'],False,P('civ_L',.05))
JP=np.array(V['portal']['pts'][0],float); attach('splv',JP,False,1.1); attach('smv',JP,False,.8)
for a,b in(('sma','sma2'),('ima','sra'),('eia_R','cfa_R'),('eia_L','cfa_L'),('sub_R','ax_R'),('sub_L','ax_L'),('ij_R','iju_R'),('ij_L','iju_L'),('scv_R','axv_R'),('scv_L','axv_L'),('eiv_R','cfv_R'),('eiv_L','cfv_L'),('smv','smv2')):
    print(a,b,'ends differ',np.linalg.norm((line[a][-1] if V[a]['kind']=='a' else line[a][0])-(np.array(V[b]['pts'][0]) if V[a]['kind']=='a' else np.array(V[b]['pts'][-1]))).round(2))
pickle.dump((line,rad,out),open('/tmp/anatomy-inside/scan2.pkl','wb'))
for k in line: print(k,'len %.1f (was %.1f)'%(way(line[k])[-1],way(old[k])[-1]),'r',rad[k][[0,len(rad[k])//2,-1]].round(2),end=' | ')
