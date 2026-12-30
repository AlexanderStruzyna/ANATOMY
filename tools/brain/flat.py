# medial and lower side of the right half, grooves dark, with a centimeter grid
import sys,pickle; sys.path.insert(0,'/tmp/q/br')
import numpy as np; from PIL import Image,ImageDraw,ImageFont
from scipy.spatial import cKDTree
O=pickle.load(open('/tmp/q/br/hull.pkl','rb'))['R']; v,n=O['v'],O['n']; val=245-np.clip(O['ray0'],0,1.0)*170-np.clip(O['gr0'],0,0.2)*250; val[O['sol']<0]*=0.6
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
def pic(k,u,w,bx,su,S=78,paths=()):
    W=int((bx[1]-bx[0])*S),int((bx[3]-bx[2])*S); X,Y=np.meshgrid((np.arange(W[0])+.5)/S,(np.arange(W[1])+.5)/S); U=bx[0]+X if su>0 else bx[1]-X; V=bx[3]-Y
    t=cKDTree(v[k][:,[u,w]]); d,i=t.query(np.stack([U.ravel(),V.ravel()],1),k=4); q=1/(d+1e-3)**2; g=(val[k][i]*q).sum(1)/q.sum(1); g[d[:,0]>0.16]=10
    im=Image.fromarray(np.clip(g.reshape(W[1],W[0]),0,255).astype('u1')).convert('RGB'); D=ImageDraw.Draw(im); px=lambda a:(a-bx[0])*S if su>0 else (bx[1]-a)*S; py=lambda b:(bx[3]-b)*S
    for a in range(-12,12):
        if bx[0]<a<bx[1]: D.line([(px(a),0),(px(a),W[1])],fill=(60,110,170)); D.text((px(a)+2,1),str(a),fill=(30,90,255),font=F)
        if bx[2]<a<bx[3]: D.line([(0,py(a)),(W[0],py(a))],fill=(60,110,170)); D.text((2,py(a)+1),str(a),fill=(30,90,255),font=F)
    for P,c,wd in paths: P=np.asarray(P); D.line([(px(p[u]),py(p[w])) for p in P],fill=tuple(c),width=wd)
    return im
if __name__=='__main__':
    a=pic((n[:,0]>0.25)&(v[:,0]>-2.2),2,1,(-9.6,8.3,-5.6,5.6),-1); a.save('/tmp/q/ht/fm.png')
    b=pic((n[:,1]<-0.25)&(v[:,1]<0.5),0,2,(-7.1,0.1,-9.5,8.3),-1,S=70); b.save('/tmp/q/ht/fb.png'); print(a.size,b.size)
