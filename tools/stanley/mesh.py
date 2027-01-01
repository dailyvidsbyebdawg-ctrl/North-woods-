"""Stanley • compact jointed GLB writer. Python, numpy and Pillow."""
import numpy as np,struct,json,gzip,io
from PIL import Image
from pathlib import Path
A=np.asarray
def grid(n,m):
 i,j=np.mgrid[:n-1,:m-1];a=(i*m+j).ravel()
 return np.stack([a,a+m,a+1,a+1,a+m,a+m+1],1).reshape(-1,3)
class Geo:
 def __init__(s):s.rows=[];s.size=0
 def add(s,p,uv,idx=None,w=0):
  if idx is None:idx=grid(*p.shape[:2])
  p=A(p).reshape(-1,3);u=np.broadcast_to(A(uv).reshape(-1,2), (len(p),2))
  if np.isscalar(w):
   m=np.zeros((len(p),12));m[:,w]=1;w=m
  s.rows.append((p,u,A(idx).reshape(-1,3)+s.size,w));s.size+=len(p)
 def oval(s,pos,r,uv,w=0,n=12,m=8):
  a,b=np.mgrid[0:np.pi:complex(m),0:2*np.pi:complex(n+1)]
  s.add(A(pos)+r*np.stack([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)],2),uv,grid(m,n+1)[:,::-1],w)
 def tube(s,a,b,r,uv,w=0,n=8,end=None):
  d=A(b)-a;d=d/np.linalg.norm(d);e=np.cross(d,[0,1,0] if abs(d[1])<.9 else [0,0,1]);e/=np.linalg.norm(e);f=np.cross(e,d)
  t=np.linspace(0,2*np.pi,n+1)[:,None];v=e*np.cos(t)+f*np.sin(t)
  s.add(A([a+v*0,a+v*r,b+v*(r if end is None else end),b+v*0]),uv,w=w)
 def box(s,c,r,uv):
  p=A(c)+np.array([[1 if k>>j&1 else -1 for j in range(3)] for k in range(8)])*r
  for i,j,k,l in [(0,2,1,3),(4,5,6,7),(0,1,4,5),(2,6,3,7),(0,4,2,6),(1,3,5,7)]:s.add(p[[i,j,k,l]],uv,grid(2,2))
def glb(path,parts,images,bones=None,clips=None):
 data=bytearray();V=[];B=[];N=[];M=[];R=[];mat=[]
 j=dict(asset=dict(version='2.0',generator='Stanley'),scene=0,scenes=[dict(nodes=R)],nodes=N,meshes=M,materials=mat,images=[],textures=[],bufferViews=V,accessors=B)
 def push(d):
  V.append(dict(buffer=0,byteOffset=len(data),byteLength=len(d)));data.extend(d);data.extend(bytes(-len(data)%4));return len(V)-1
 def ac(q,ty=None,dtype='<f4'):
  q=A(q,dtype);assert np.isfinite(q).all()
  a=dict(bufferView=push(q.tobytes()),componentType={'<f4':5126,'<u2':5123,'u1':5121}[dtype],count=len(q),type=ty or 'VEC'+str(q.shape[1]))
  if a['type'] in ('VEC3','SCALAR'):a.update(min=q.reshape(len(q),-1).min(0).tolist(),max=q.reshape(len(q),-1).max(0).tolist())
  B.append(a);return len(B)-1
 for i,pic in enumerate(images):
  buf=io.BytesIO();pic.save(buf,'JPEG',quality=92,subsampling=0)
  j['images'].append(dict(mimeType='image/jpeg',bufferView=push(buf.getvalue())));j['textures'].append(dict(source=i))
 if bones:
  ib=[]
  for i,(name,parent,pos) in enumerate(bones):
   q=np.eye(4);q[3,:3]=-A(pos);ib.append(q.ravel())
   N.append(dict(name=name,translation=(A(pos)-(bones[parent][2] if parent>=0 else 0)).tolist()))
   if parent<0:R.append(i)
   else:N[parent].setdefault('children',[]).append(i)
  j['skins']=[dict(joints=list(range(len(bones))),inverseBindMatrices=ac(ib,'MAT4'),skeleton=0)]
  j['animations']=[]
  for title,(times,tracks) in clips.items():
   inp=ac(times,'SCALAR');ch=[];sa=[]
   for i,values in tracks.items():
    ch.append(dict(sampler=len(sa),target=dict(node=i,path='rotation')));sa.append(dict(input=inp,output=ac(values)))
   j['animations'].append(dict(name=title,channels=ch,samplers=sa))
 for name,g,offset in parts:
  p,u,I,w=[np.concatenate(x) for x in zip(*g.rows)]
  p=p-offset;a,b,c=p[I].transpose(1,0,2);f=np.cross(b-a,c-a);ok=np.linalg.norm(f,axis=1)>1e-13;I=I[ok];f=f[ok]
  norm=np.zeros_like(p,dtype=float)
  for k in range(3):np.add.at(norm,I[:,k],f)
  l=np.linalg.norm(norm,axis=1);norm[l==0]=[0,1,0];norm/=np.linalg.norm(norm,axis=1)[:,None]
  attrs=dict(POSITION=ac(p),NORMAL=ac(norm),TEXCOORD_0=ac(u))
  node=dict(name=name,mesh=len(M))
  if bones:
   ids=np.argsort(-w)[:,:4];wt=np.take_along_axis(w,ids,axis=1);wt/=wt.sum(1,keepdims=True)
   attrs.update(JOINTS_0=ac(ids,dtype='u1'),WEIGHTS_0=ac(wt));node['skin']=0
  else:node['translation']=offset
  R.append(len(N));N.append(node)
  eye='Cornea' in name
  material=dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=.04,roughnessFactor=.13 if eye else .44))
  if len(images)>1 and not eye:material['normalTexture']=dict(index=1,scale=.47)
  mat.append(material);M.append(dict(name=name,primitives=[dict(attributes=attrs,indices=ac(I.ravel(),'SCALAR','<u2'),material=len(mat)-1)]))
 j['buffers']=[dict(byteLength=len(data))];b=json.dumps(j,separators=(',',':')).encode();b+=b' '*(-len(b)%4)
 out=struct.pack('<4sIIII',b'glTF',2,28+len(b)+len(data),len(b),0x4e4f534a)+b+struct.pack('<I4s',len(data),b'BIN\0')+data
 Path(path).write_bytes(gzip.compress(out,6,mtime=0));return out
