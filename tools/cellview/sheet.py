import sys,glob
from PIL import Image
fs=sorted(f for p in sys.argv[1:] for f in glob.glob('/tmp/cv/'+p+'*.png'))
ims=[Image.open(f) for f in fs]; w,h=ims[0].size; cols=3; rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(w*cols//2,h*rows//2))
for i,im in enumerate(ims): S.paste(im.resize((w//2,h//2)),((i%cols)*w//2,(i//cols)*h//2))
S.save('/tmp/sheet.png')
