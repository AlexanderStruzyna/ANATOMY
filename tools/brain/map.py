# pictures of the brain seen straight from one side with a centimeter grid, vessels on top
import sys,pickle; sys.path.insert(0,'/tmp/q/br')
import numpy as np; from vox import *; from PIL import Image,ImageDraw,ImageFont
VIEW={'R':(0,1,2,1,-1),'L':(0,-1,2,-1,1),'T':(1,1,0,1,1),'B':(1,-1,0,-1,-1),'ML':(0,1,2,1,-1),'MR':(0,-1,2,-1,1),'P':(2,1,0,-1,-1),'A':(2,-1,0,1,1)}
def view(name,g,d,S=70,paths=(),half=None,box=None,pts=None,text=True):
    """name: side the eye is on. returns picture; paths = [(points, rgb, width)]"""
    m=g; X=[LO[k]+H*(np.arange(N[k])+.5) for k in range(3)]
    if name in('ML','MR'): m=m&((X[0]>0.02) if name=='ML' else (X[0]<-0.02))[:,None,None]
    ax={'R':0,'L':0,'ML':0,'MR':0,'T':1,'B':1,'A':2,'P':2}[name]; neg={'R':1,'ML':1,'B':1,'P':1}.get(name,0)      # looking along + (eye on the minus side)
    q=m if neg else np.flip(m,ax); i=q.argmax(ax); hit=q.any(ax); i=np.where(hit,i,0); i=i if neg else N[ax]-1-i
    o=[k for k in range(3) if k!=ax]; A,B=np.meshgrid(X[o[0]],X[o[1]],indexing='ij'); P=np.zeros(A.shape+(3,)); P[...,o[0]]=A; P[...,o[1]]=B; P[...,ax]=X[ax][i]
    n=grad(d,P.reshape(-1,3),0.06).reshape(P.shape); e=np.zeros(3); e[ax]=-1 if neg else 1; c=np.clip(n@e,0,1)**0.8; h=X[ax][i]*(1 if neg else -1); dep=np.clip((h-nd.minimum_filter(h,25))/1.2,0,1); I=np.where(hit,60+190*c*(1-0.6*dep),12)
    # picture axes: right = u, up = w
    if ax==0: u,w=2,1
    elif ax==1: u,w=0,2
    else: u,w=0,1
    su={'R':1,'L':-1,'ML':1,'MR':-1,'T':1,'B':-1,'A':1,'P':-1}[name]; img=I if o[0]==u else I.T; img=img if su>0 else img[::-1]; img=img.T[::-1]      # rows from top
    im=Image.fromarray(img.astype(np.uint8)).convert('RGB'); W=int(N[u]*H*S),int(N[w]*H*S); im=im.resize(W,Image.BICUBIC); D=ImageDraw.Draw(im,'RGBA'); F=ImageFont.load_default()
    pu=lambda x:(x-LO[u])*S if su>0 else W[0]-(x-LO[u])*S; pw=lambda y:W[1]-(y-LO[w])*S
    if text:
        for k in range(int(np.ceil(LO[u])),int(HI[u])+1): D.line([(pu(k),0),(pu(k),W[1])],fill=(80,160,255,120 if k%2==0 else 45)); 0
        for k in range(int(np.ceil(LO[w])),int(HI[w])+1): D.line([(0,pw(k)),(W[0],pw(k))],fill=(80,160,255,120 if k%2==0 else 45)); 0
    for P_,col,wd in paths:
        P_=np.asarray(P_); D.line([(pu(p[u]),pw(p[w])) for p in P_],fill=tuple(col)+(230,),width=wd)
    for t,p,col in (pts or ()): D.ellipse([pu(p[u])-4,pw(p[w])-4,pu(p[u])+4,pw(p[w])+4],fill=tuple(col)); D.text((pu(p[u])+5,pw(p[w])-6),t,fill=(255,255,0),font=F)
    x0,y0=0,0
    if box: x0,y0=int(min(pu(box[0]),pu(box[1]))),int(pw(box[3])); im=im.crop((x0,y0,int(max(pu(box[0]),pu(box[1]))),int(pw(box[2]))))
    if text:
        D=ImageDraw.Draw(im); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
        for k in range(-12,10):
            if k%2==0: D.text((pu(k)-x0+2,2),str(k),fill=(120,220,255),font=F); D.text((2,pw(k)-y0+1),str(k),fill=(120,220,255),font=F)
    return im
def sheet(L,out,w=1990):
    S=Image.new('RGB',(sum(i.width for i in L),max(i.height for i in L))); x=0
    for i in L: S.paste(i,(x,0)); x+=i.width
    if S.width>w: S=S.resize((w,round(S.height*w/S.width)),Image.LANCZOS)
    S.save(out); print(out,S.size)
if __name__=='__main__':
    Z=np.load('/tmp/q/br/cer.npz'); g,d=Z['g'],Z['d']; b=(-9.6,8.4,-7.2,5.8)
    sheet([view('R',g,d,box=b)],'/tmp/q/ht/map1.png'); sheet([view('MR',g,d,box=b)],'/tmp/q/ht/map2.png'); sheet([view('T',g,d,box=(-7.2,7.2,-9.6,8.4)),view('B',g,d,box=(-7.2,7.2,-9.6,8.4))],'/tmp/q/ht/map3.png')
