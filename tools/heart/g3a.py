from load import *
import manifold3d as M3
G=dict(asc='FMA3736',arch='FMA3768',desc='FMA3784',bca='FMA3932nsn',rcca='FMA3941',rsca='FMA3953',lcca='FMA4058',lsca='FMA4694',svc='FMA4720',ivc='FMA10951',rbcv='FMA4751',lbcv='FMA4761',rscv='FMA4755',lscv='FMA4763',rijv='FMA4754',lijv='FMA4762',pa='FMA66326',pv='FMA66643')
def solid(m):
    m=m.copy(); m.merge_vertices(digits_vertex=5); m.update_faces(m.nondegenerate_faces()); m.fix_normals()
    x=M3.Manifold(M3.Mesh(vert_properties=np.asarray(m.vertices,np.float32),tri_verts=np.asarray(m.faces,np.uint32))); return x
if __name__=='__main__':
    for k,i in G.items():
        m=mesh(i); cc=m.split(only_watertight=False); s=solid(m); print(k,i,'tris',len(m.faces),'watertight',m.is_watertight,'pieces',[len(c.faces) for c in cc][:6],'solid',s.status(),s.num_tri(),'vol %.2f'%s.volume(),m.vertices.min(0).round(1).tolist(),m.vertices.max(0).round(1).tolist())
