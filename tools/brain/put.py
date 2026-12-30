# write positions into the working copy: put.py cer.npy [cbl.npy] [bs.npy]
import sys; sys.path.insert(0,'/tmp/q/br'); from load import *; import os
src='/tmp/q/br/brain0.bin'
if not os.path.exists(src): open(src,'wb').write(open('/home/user/anatomy/brain-sim/brain.bin','rb').read())
R=load(src); A=[np.load(f) if f!='-' else None for f in sys.argv[1:]]+[None]*3; b=b''
for (p,F),q in zip(R,A): b+=(p if q is None else q).astype('<f4').tobytes()+F.astype('<u4').tobytes()
open('/home/user/anatomy/brain-sim/brain.bin','wb').write(b)
