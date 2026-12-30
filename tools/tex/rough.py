# how much of a relief's roughness is finer than one point of the screen, by distance: three numbers per tissue for real3d.js
T=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','tex')
import numpy as np
from PIL import Image
from scipy.optimize import least_squares
KINDS='muscle tendon bone cartilage fat organ gland gut mucosa brain pia vessel wall nerve skin lung membrane heart clot'.split(); out={}
for k in KINDS:
    a=np.asarray(Image.open(f'{T}/{k}_r.webp').convert('L')).astype(float); s=a.shape[1]; n=s-32
    x,y=[a[i*s+16:i*s+16+n,16:16+n]/127.5-1 for i in (0,1)]; x=x-x.mean(); y=y-y.mean(); V=[]; 
    while x.shape[0]>=4: V.append((x*x+y*y).mean()); x=(x[::2,::2]+x[1::2,::2]+x[::2,1::2]+x[1::2,1::2])/4; y=(y[::2,::2]+y[1::2,::2]+y[::2,1::2]+y[1::2,1::2])/4
    V=np.array(V); V0=V[0]; lost=(V0-V)/V0; L=np.arange(len(V)); r=L-1+np.log2(1024/n)      # r3lv at which one point of the screen has twice this level: lost(l + 1)
    f=lambda p: 1/(1+2.0**((p[0]-r)*p[1]))-lost
    q=least_squares(f,[3,1]).x; out[k]=[round(float(V0),4),round(float(q[0]),2),round(float(q[1]),2)]
    print(f'{k:10s} V0 {V0:.4f} half at {q[0]:.2f} steep {q[1]:.2f}  lost',' '.join(f'{v:.2f}' for v in lost),' fit',' '.join(f'{v:.2f}' for v in (f(q)+lost)))
print('{'+', '.join(f'{k}: [{v[0]}, {v[1]}, {v[2]}]' for k,v in out.items())+'}')
