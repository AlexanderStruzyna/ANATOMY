# Builds cutmuscle.json and cutmuscle.mpk (root): the 424 muscles of the bones simulator in the body frame that the other
# simulators share (cm, y up, +x = the patient's left, +z = front). cutmuscle.js shows them on the cut faces of kidney, vessels and reproductive.
#   python3 tools/cutmuscle/build.py [folder]     writes meta.json and cutmuscle.bin into the folder (default /tmp/mus)
#   STEP=0.004 node tools/meshpack.mjs <folder> cutmuscle.bin     makes cutmuscle.mpk there; then copy meta.json to cutmuscle.json and cutmuscle.mpk to the root
import json,os,sys
import numpy as np
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
D=sys.argv[1] if len(sys.argv)>1 else '/tmp/mus'
os.makedirs(D,exist_ok=True)
P=json.load(open(R+'musculoskeletal/meta.json')); buf=open(R+'musculoskeletal/body.bin','rb').read()
rm={p['id']:p for p in json.load(open(R+'renal/meta.json'))['parts']}
off=0; out=[]; blob=b''
for p in P:
    v,t=p['v'],p['t']; q=buf[off:off+v*6]; off+=v*6; ix=buf[off:off+t*6]; off+=t*6
    if p['id']=='BP24': print('bone check', p['lo'],p['hi'], rm['BP24']['lo'], rm['BP24']['hi'])
    if p['c']!='muscle' and p['n'].lower()!='diaphragm': continue
    Q=np.frombuffer(q,dtype='<u2').reshape(-1,3)
    # x, y(back), z(up) in mm -> x, y(up), z(front) in cm: z' = -y
    N=np.stack([Q[:,0],Q[:,2],65535-Q[:,1]],1).astype('<u2')
    lo=[round(p['lo'][0]/10,4),round(p['lo'][2]/10,4),round(-p['hi'][1]/10,4)]; hi=[round(p['hi'][0]/10,4),round(p['hi'][2]/10,4),round(-p['lo'][1]/10,4)]
    out.append({'id':p['id'],'n':p['n'],'c':'muscle','v':v,'t':t,'lo':lo,'hi':hi}); blob+=N.tobytes()+ix
assert off==len(buf),(off,len(buf))
json.dump(out,open(D+'/meta.json','w'),separators=(',',':')); open(D+'/cutmuscle.bin','wb').write(blob); print(len(out),len(blob),len(open(D+'/meta.json').read()))
