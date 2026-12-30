# chest.py: the phrenic nerves with their roots and their branches under the diaphragm, and the arteries under the diaphragm.
# Right and left are laid apart: the right one runs beside the caval vein and the right atrium, the left one over the aortic arch and beside the left ventricle.
import sys,pickle; from chest0 import *
D,DN=samples(stl('FMA13295'),150); D_=cKDTree(D); k_=D[:,1].argmax(); DN=DN*(1 if DN[k_,1]>0 else -1); P=lambda t: [np.array([float(x) for x in q.split(',')]) for q in t.split()]
def under(p,off=.1):            # the nearest place on the side of the diaphragm that looks into the belly
    p=np.array(p,float); d,i=D_.query(p,k=4000); q=D[i]; n=DN[i]; c=np.array([p[0]*.7,min(p[1]-5,111),12.]); ok=((c-q)*n).sum(1)>.25*np.linalg.norm(c-q,axis=1); j=i[ok][0] if ok.any() else i[0]; return D[j]+DN[j]*off
U=lambda t,off=.1: [under(p,off) for p in P(t)]
G={}
for sd,s in (('right',-1),('left',1)):
    m=lambda L: [q*np.array([s,1,1]) for q in L]; o={}; r={}; X={}
    neck=m(P('2.7,143.8,8.9 3.15,142.4,9.75 3.45,140.9,10.25 3.5,139.3,10.72 3.6,137.8,10.86'))
    if sd=='right':
        tr=P('-3.62,136.6,10.86 -3.4,135.8,10.78 -2.95,134.6,11.2 -2.62,133.2,11.75 -2.4,131.5,12.0 -2.6,130.0,11.9 -3.05,128.7,11.75 -3.42,127.0,11.65 -3.72,125.0,11.4 -3.75,123.0,11.15 -3.75,121.6,11.0'); end=under([-4.0,120.6,11.0],.02); ab='-4.1,120.0,9.4 -3.8,119.2,7.9 -3.2,117.6,6.6 -2.6,115.2,6.9 -2.2,112.4,8.2 -1.8,110.0,9.9'; g=np.array([-1.5,108.3,11.4])
    else:
        tr=P('3.5,136.7,10.86 3.3,135.9,10.62 2.85,134.7,11.0 2.72,133.3,11.35 2.85,131.6,11.5 3.55,130.1,11.7 4.4,128.8,11.9 5.75,127.2,12.1 7.0,125.4,12.25 7.75,123.6,12.4 8.0,121.6,12.6 7.85,120.0,12.8'); end=under([7.7,118.8,13.0],.02); ab='7.0,118.3,11.2 5.7,118.3,9.3 4.4,117.4,7.4 3.1,115.2,7.0 2.4,112.4,8.2 1.9,110.0,9.9'; g=np.array([1.5,108.3,11.4])
    o['n_phr']=neck+tr+[end]; o['n_phr3']=m(P('2.7,145.2,8.8 3.0,144.1,9.3 3.2,143.0,9.75'))+[(neck[1]+neck[2])/2]; o['n_phr5']=m(P('2.7,142.2,8.9 3.2,141.7,9.5'))+[(neck[2]*.7+neck[3]*.3)]
    o['n_aphr']=m(P('7.65,136.6,9.1 6.9,136.55,10.1 5.6,136.75,10.95 4.3,136.6,11.1'))+[tr[1]*.5+tr[2]*.5]
    o['n_phab']=[end]+U(ab)+[g]
    x=end[0]; X['n_phr_a']=('n_phr',[end]+[under([x*(1-.7*t),end[1]-.3-1.6*t,end[2]+4.6*t]) for t in (.25,.5,.75,1)]); X['n_phr_l']=('n_phr',[end]+[under([x+s*4.4*t,end[1]-.2-2.2*t,end[2]+2.6*t]) for t in (.25,.5,.75,1)]); X['n_phr_p']=('n_phr',[end]+[under([x+s*2.4*t,end[1]-.2-2.4*t*t,end[2]-6.0*t]) for t in (.25,.5,.75,1)])
    v=[np.array(q) for q in V['iphr'+('_R' if s<0 else '_L')]['pts']]; o['iphr']=v[:1]+[under(q,.13) for q in ([s*1.5,111.6,9.2],[s*2.3,114.2,7.4],[s*3.4,117.4,6.8],[s*4.9,118.9,7.6],[s*6.6,119.4,9.4],[s*8.2,119.3,11.6],[s*9.3,118.6,13.6])]; r['iphr']=[.085,.08,.075,.07,.065,.06,.05,.04]
    G[sd]=(o,r,X)
pickle.dump(G,open('/tmp/anatomy-inside/chest.pkl','wb'))
if __name__=='__main__':
    for sd in G:
        for k,p in list(G[sd][0].items())+[(k,q[1]) for k,q in G[sd][2].items()]: print(sd,k,' '.join('%.1f,%.1f,%.1f'%tuple(q) for q in p))
