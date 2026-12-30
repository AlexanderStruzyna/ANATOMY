# one hemisphere unrolled around its outer side: a map in degrees. right = front, up = top
import sys,pickle; sys.path.insert(0,'/tmp/q/br')
import numpy as np; from PIL import Image,ImageDraw,ImageFont
from scipy.interpolate import LinearNDInterpolator
C0=np.array([-1.2,-0.6,-0.4])
def to(p):                        # points of the right half (x < 0) to the map
    q=np.atleast_2d(p)-C0; r=np.linalg.norm(q,axis=1); th=np.degrees(np.arccos(np.clip(-q[:,0]/r,-1,1))); f=np.arctan2(q[:,1],q[:,2]); return np.stack([th*np.cos(f),th*np.sin(f)],1)
F_=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',s)
def draw(v,val,R=125,S=8.4,paths=(),pts=(),grid=True,box=None):
    m=to(v); k=np.hypot(m[:,0],m[:,1])<R+4; m,val=m[k],val[k]; bx=box or (-R,R,-R,R)
    W=int((bx[1]-bx[0])*S),int((bx[3]-bx[2])*S); X,Y=np.meshgrid(bx[0]+(np.arange(W[0])+.5)/S,bx[3]-(np.arange(W[1])+.5)/S)
    g=LinearNDInterpolator(m,val,fill_value=0)(X,Y); im=Image.fromarray(np.clip(g,0,255).astype('u1')).convert('RGB'); D=ImageDraw.Draw(im); f=F_(17); tx=lambda p:((p[0]-bx[0])*S,(bx[3]-p[1])*S)
    if grid:
        for a in range(-120,121,20):
            D.line([tx((a,bx[2])),tx((a,bx[3]))],fill=(60,110,170)); D.line([tx((bx[0],a)),tx((bx[1],a))],fill=(60,110,170)); D.text((tx((a,0))[0]+2,2),str(a),fill=(120,220,255),font=f); D.text((2,tx((0,a))[1]+1),str(a),fill=(120,220,255),font=f)
    for P,c,w in paths:
        q=[tx(p) for p in to(P)]; D.line(q,fill=tuple(c),width=w)
    for t,p,c in pts: x,y=tx(to(p)[0] if len(p)==3 else p); D.ellipse([x-4,y-4,x+4,y+4],fill=tuple(c)); D.text((x+5,y-9),t,fill=(255,255,0),font=f)
    return im
if __name__=='__main__':
    O=pickle.load(open('/tmp/q/br/hull.pkl','rb'))['R']; v=O['v']; val=245-np.clip(O['ray0'],0,1.0)*170-np.clip(O['gr0'],0,0.2)*250; val[O['sol']<0]*=0.55
    draw(v,val).save('/tmp/q/ht/un.png'); print(Image.open('/tmp/q/ht/un.png').size)
