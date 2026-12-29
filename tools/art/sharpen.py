"""Makes the pictures in /art twice as large with real detail (Real-ESRGAN general x4v3, weights from github.com/xinntao/Real-ESRGAN releases v0.2.5.0, needs torch).
python3 tools/art/sharpen.py <threads> art/heart.webp ...   writes out/<name>.png; save as webp quality 80 and raise ?v= in artPic (cellview.js)."""
import torch,sys,glob,os,numpy as np,torch.nn as nn,torch.nn.functional as F
from PIL import Image
torch.set_num_threads(int(sys.argv[1]))
class Net(nn.Module):
    def __init__(s,nf=64,nc=32):
        super().__init__();b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc): b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b.append(nn.Conv2d(nf,48,3,1,1));s.body=nn.ModuleList(b)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return F.pixel_shuffle(o,4)+F.interpolate(x,scale_factor=4,mode='nearest')
n=Net();n.load_state_dict(torch.load('realesr-general-x4v3.pth',map_location='cpu',weights_only=True)['params']);n.eval()
out='out';os.makedirs(out,exist_ok=True)
def up(a):
    H,W,_=a.shape;t=torch.from_numpy(a).permute(2,0,1)[None].float()/255;R=np.zeros((H*4,W*4,3),np.float32);S=200;P=36
    t=F.pad(t,(P,P,P,P),mode='replicate')
    with torch.inference_mode():
        for y in range(0,H,S):
            for x in range(0,W,S):
                h=min(S,H-y);w=min(S,W-x);o=n(t[:,:,y:y+h+2*P,x:x+w+2*P])[0].permute(1,2,0).numpy()
                R[y*4:(y+h)*4,x*4:(x+w)*4]=o[P*4:(P+h)*4,P*4:(P+w)*4]
    return R.clip(0,1)*255
for f in sys.argv[2:]:
    b=os.path.basename(f)[:-5]
    im=Image.open(f).convert('RGBA');a=np.array(im);al=a[...,3]
    # fill the clear surroundings with the nearest organ color so no dark rim is learned
    from scipy import ndimage as nd
    m=al>200;ix=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);rgb=a[...,:3][ix[0],ix[1]]
    r=up(rgb.copy());W,H=im.size;s=2 if max(W,H)>=500 else 2
    r=Image.fromarray(r.astype(np.uint8)).resize((W*s,H*s),Image.LANCZOS);A=Image.fromarray(al).resize((W*s,H*s),Image.BICUBIC);r.putalpha(A);r.save(f'{out}/{b}.png');print(b,flush=True)
