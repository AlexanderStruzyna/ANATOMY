# grooves of the original shape under every point of the outline
import sys,pickle; sys.path.insert(0,'/tmp/q/br')
from load import *; from vox import *
R=load('/tmp/q/br/brain0.bin'); d0=sd(fill(*R[0])); db=sd(fill(*R[1])); O=pickle.load(open('/tmp/q/br/hull.pkl','rb'))
for k,o in O.items():
    d=d0 if k!='C' else db; v,n=o['v'],o['n']; s=np.arange(0,1.2,0.025); S=np.stack([at(d,v-n*x) for x in s],1); i=S<0; o['ray0']=np.where(i.any(1),s[i.argmax(1)],1.2); o['gr0']=np.max(np.stack([at(d,v-n*x) for x in (0.06,0.12,0.18)],1),1)
    print(k,'groove',(o['ray0']>0.2).mean().round(3),(o['gr0']>0.03).mean().round(3))
pickle.dump(O,open('/tmp/q/br/hull.pkl','wb'))
