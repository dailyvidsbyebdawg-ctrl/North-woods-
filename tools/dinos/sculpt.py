"""Dinosaur maker: sculpts a closed body from sweeps, skins it, paints it, and writes the game's three detail levels and the inside of the animal.
pip install numpy scipy scikit-image xatlas fast-simplification Pillow"""
import numpy as np,struct,json,gzip,io
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import fast_simplification as fs, xatlas
from PIL import Image
A=np.asarray
BONES=['Root','Pelvis','Spine','Mid','Chest','Neck','Neck2','Head','Jaw','Tail','Tail2','Tail3','Tail4']
PAR={'Pelvis':'Root','Spine':'Pelvis','Mid':'Spine','Chest':'Mid','Neck':'Chest','Neck2':'Neck','Head':'Neck2','Jaw':'Head','Tail':'Pelvis','Tail2':'Tail','Tail3':'Tail2','Tail4':'Tail3'}
for s in 'LR':
 for f in('Front','Rear'):
  for i,k in enumerate(('Upper','Lower','Cannon','Foot')):
   n=f'{f}{k}.{s}';BONES.append(n);PAR[n]=('Chest' if f=='Front' else 'Pelvis') if i==0 else f"{f}{('Upper','Lower','Cannon')[i-1]}.{s}"
BI={n:i for i,n in enumerate(BONES)};NB=len(BONES)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def noise(p,seed=0):
 i=np.floor(p).astype(np.int64);f=p-i;f=f*f*(3-2*f)
 def h(o):
  q=i+A(o);v=(q[:,0]*374761393+q[:,1]*668265263+q[:,2]*2147483647+seed*1274126177)&0xffffffff;v=((v^(v>>13))*1274126177)&0xffffffff;return((v^(v>>16))&0xffff)/65535.
 X=lambda y,z:h((0,y,z))*(1-f[:,0])+h((1,y,z))*f[:,0]
 return(X(0,0)*(1-f[:,1])+X(1,0)*f[:,1])*(1-f[:,2])+(X(0,1)*(1-f[:,1])+X(1,1)*f[:,1])*f[:,2]
fbm=lambda p,s=0,o=3:sum(noise(p*2**k,s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def catmull(P,n):
 P=A(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);d=np.linalg.norm(np.diff(P[:,:3],axis=0),axis=1);s=np.r_[0,np.cumsum(d)];t=np.linspace(0,s[-1],n);i=np.clip(np.searchsorted(s,t,'right')-1,0,len(P)-2);u=((t-s[i])/d[i])[:,None];a,b,c,e=Q[i],Q[i+1],Q[i+2],Q[i+3]
 # centripetal enough for hand placed stations: limit the tangents by the spacing
 D=np.r_[d[0],d,d[-1]];ta=(c-a)/(D[i]+D[i+1])[:,None]*d[i][:,None];tb=(e-b)/(D[i+1]+D[i+2])[:,None]*d[i][:,None];u2=u*u;u3=u2*u
 return(2*u3-3*u2+1)*b+(u3-2*u2+u)*ta+(-2*u3+3*u2)*c+(u3-u2)*tb,t
class Sweep:
 """stations: x,y,z, r1 (up or front), r2 (down or back), rz. bones: [(name, joint xyz)] in order along the curve; the first also covers everything before it"""
 def __init__(s,st,bones,k=.05,pw=2.,front=False,n=240,blend=.35,tag=''):
  q,s.t=catmull(st,n);s.C=q[:,:3];s.R=np.maximum(q[:,3:6],1e-3);s.k=k;s.pw=pw;s.tag=tag;T=np.gradient(s.C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];B=A([0,0,1.])-T*T[:,2:3];B/=np.linalg.norm(B,axis=1)[:,None];N=np.cross(B,T);ref=N[:,0]*-1 if front else N[:,1];N*=np.where(ref<0,-1,1)[:,None];s.T,s.N,s.B=T,N,B;s.tree=cKDTree(s.C)
  # bone weights along the curve
  W=np.zeros((n,NB));J=[s.t[s.tree.query(A(j,float))[1]] if j is not None else -9 for _,j in bones];J[0]=-9;E=J[1:]+[9e9];hw=[blend*.5*min((E[i]-max(J[i],0)),(min(E[i+1],s.t[-1])-E[i])) for i in range(len(bones)-1)]
  for i,(b,_) in enumerate(bones):
   w=np.ones(n)
   if i:w*=ss(J[i]-hw[i-1],J[i]+hw[i-1]+1e-6,s.t)
   if i<len(bones)-1:w*=1-ss(E[i]-hw[i],E[i]+hw[i]+1e-6,s.t)
   W[:,BI[b]]+=w
  s.W=W/W.sum(1,keepdims=True);m=s.R.max()+.02;s.lo=s.C.min(0)-m;s.hi=s.C.max(0)+m
 def d(s,p):
  _,i=s.tree.query(p);v=p-s.C[i];t=(v*s.T[i]).sum(1);a=(v*s.N[i]).sum(1);b=(v*s.B[i]).sum(1);R=s.R[i];ra=np.where(a>0,R[:,0],R[:,1]);end=(i==0)|(i==len(s.C)-1);q=(np.abs(a/ra)**s.pw+np.abs(b/R[:,2])**s.pw+np.where(end,np.abs(t/R.min(1))**s.pw,0))**(1/s.pw);l=np.sqrt(a*a+b*b+np.where(end,t*t,0))
  return np.where(q>1e-4,(q-1)*l/np.maximum(q,1e-4),-R.min(1)),i
def ball(c,r,bone,k=.05):return Sweep([(c[0]-1e-3,c[1],c[2],r[1],r[1],r[2]),(c[0]+1e-3,c[1],c[2],r[1],r[1],r[2])],[(bone,None)],k,n=2) if 0 else Ball(c,r,bone,k)
class Ball:
 def __init__(s,c,r,bone,k):s.c=A(c,float);s.r=A(r,float);s.k=k;s.W=np.zeros((1,NB));s.W[0,BI[bone]]=1;s.lo=s.c-s.r-.02;s.hi=s.c+s.r+.02;s.tag=''
 def d(s,p):
  v=p-s.c;q=np.linalg.norm(v/s.r,axis=1);l=np.linalg.norm(v,axis=1);return np.where(q>1e-4,(q-1)*l/np.maximum(q,1e-4),-s.r.min()),np.zeros(len(p),int)
def smin(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def field(prims,vox):
 lo=np.min([q.lo for q in prims],0)-vox*4;hi=np.max([q.hi for q in prims],0)+vox*4;n=np.ceil((hi-lo)/vox).astype(int);ax=[lo[i]+vox*np.arange(n[i]) for i in range(3)];F=np.full(n,1.,np.float32)
 for q in prims:
  m=q.k+vox*3;a=np.maximum(0,((q.lo-m-lo)/vox).astype(int));b=np.minimum(n,((q.hi+m-lo)/vox).astype(int)+2);g=np.stack(np.meshgrid(*[ax[i][a[i]:b[i]] for i in range(3)],indexing='ij'),-1);sh=g.shape[:3];v=q.d(g.reshape(-1,3))[0].reshape(sh).astype(np.float32);sl=tuple(slice(a[i],b[i]) for i in range(3));F[sl]=smin(F[sl],v,q.k)
 return F,lo
def weights(prims,p,soft):
 D=[];I=[]
 for q in prims:d,i=q.d(p);D.append(d);I.append(i)
 D=A(D);m=D.min(0);W=np.zeros((len(p),NB))
 for q,d,i in zip(prims,D,I):W+=np.exp(-(d-m)/(soft*.5+q.k*.35))[:,None]*q.W[i]
 return W/W.sum(1,keepdims=True)
def smooth_w(W,F,n,it=4):
 from scipy.sparse import coo_matrix,diags
 e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);M=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr();M.data[:]=1;d=np.maximum(1,A(M.sum(1)).ravel());M=diags(1/d)@M
 for _ in range(it):W=.5*W+.5*(M@W)
 return W
def normals(P,F):
 a,b,c=P[F].transpose(1,0,2);f=np.cross(b-a,c-a);N=np.zeros_like(P)
 for k in range(3):np.add.at(N,F[:,k],f)
 return N/np.maximum(1e-12,np.linalg.norm(N,axis=1))[:,None]
def grid(n,m,flip=False):
 i,j=np.mgrid[:n-1,:m-1];a=(i*m+j).ravel();f=np.stack([a,a+m,a+1,a+1,a+m,a+m+1],1).reshape(-1,3);return f[:,::-1] if flip else f
def horn(path,r0,bone,n=14,m=10,tip=.03,flat=1.):
 q,t=catmull([(*p,0,0,0) for p in path],n);C=q[:,:3];T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];e=A([0,0,1.]) if abs(T[0][2])<.8 else A([0,1.,0]);V=[]
 a=np.linspace(0,2*np.pi,m,endpoint=False)
 for i in range(n):
  u=np.cross(T[i],e);u/=np.linalg.norm(u);w=np.cross(T[i],u);r=r0*(tip+(1-tip)*(1-i/(n-1))**.8);V.append(C[i]+r*(np.cos(a)[:,None]*u+flat*np.sin(a)[:,None]*w))
 V=np.vstack(V);F=[]
 for i in range(n-1):
  for j in range(m):x,y,z,w=i*m+j,i*m+(j+1)%m,(i+1)*m+j,(i+1)*m+(j+1)%m;F+=[(x,y,z),(y,w,z)]
 c=len(V);V=np.vstack([V,C[0]-T[0]*r0*.2,C[-1]+T[-1]*r0*.1]);e=(n-1)*m
 for j in range(m):F+=[(c,(j+1)%m,j),(c+1,e+j,e+(j+1)%m)]
 return fixw(V,F),bone
def fixw(V,F):
 F=A(F);a,b,c=V[F].transpose(1,0,2);vol=(np.cross(a,b)*c).sum();return V,(F if vol>0 else F[:,::-1])
def leaf(base,up,side,H,W,th,bone,shape=None,n=9,m=7):
 """a flat blade: base point, direction it stands in, direction of its width"""
 up=A(up,float);up/=np.linalg.norm(up);side=A(side,float);side-=up*(side@up);side/=np.linalg.norm(side);nn=np.cross(up,side);shape=shape or(lambda v:np.sqrt(np.clip(1-abs(2*v**.8-.72)**2.2/1.6,0,1))*(1-v**6));V=[];F=[]
 for s in(1,-1):
  for i in range(n):
   v=i/(n-1)
   for j in range(m):
    u=-1+2*j/(m-1);e=s*th*(1-u*u)*(1-v*.8) if 0<j<m-1 and i<n-1 else 0;V.append(A(base)+up*H*v+side*W*.5*u*shape(v)+nn*e)
 F=np.vstack([grid(n,m),grid(n,m,True)+n*m]);return fixw(A(V),F),bone
def blob(c,r,bone,n=10,m=7):
 a,b=np.mgrid[0:np.pi:complex(m),0:2*np.pi:complex(n+1)];P=(A(c)+A(r)*np.stack([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)],2)).reshape(-1,3);return fixw(P,grid(m,n+1)),bone
def mir(L):
 o=[]
 for (V,F),b in L:
  o.append(((V,F),b));V2=V*[1,1,-1];o.append(((V2,F[:,::-1]),b.replace('.L','.R')))
 return o
# ---------- painting
def raster(uv,F,P,N,sz):
 pos=np.zeros((sz,sz,3),np.float32);nor=np.zeros((sz,sz,3),np.float32);tri=np.full((sz,sz),-1,np.int32);U=uv*sz-.5
 for i,f in enumerate(F):
  a,b,c=U[f];x0,y0=np.maximum(0,np.floor(np.minimum(np.minimum(a,b),c)-.8)).astype(int);x1,y1=np.minimum(sz-1,np.ceil(np.maximum(np.maximum(a,b),c)+.8)).astype(int);det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
  if abs(det)<1e-9 or x1<x0 or y1<y0:continue
  X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/det;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/det;w0=1-w1-w2;e=-.06;m=(w0>=e)&(w1>=e)&(w2>=e)
  if not m.any():continue
  w=np.stack([w0[m],w1[m],w2[m]],1);yy,xx=Y[m],X[m];pos[yy,xx]=w@P[f];nor[yy,xx]=w@N[f];tri[yy,xx]=i
 return pos,nor,tri
def fill(img,ok):
 from scipy.ndimage import distance_transform_edt as edt
 i=edt(~ok,return_distances=False,return_indices=True);return img[i[0],i[1]]
def webp(a,q=86):
 b=io.BytesIO();Image.fromarray(a).save(b,'WEBP',quality=q,method=5);return b.getvalue()
def glb(path,parts,col,nrm,ns,J):
 data=bytearray();V=[];B=[];N=[];M=[];j=dict(asset=dict(version='2.0',generator='North Woods dinos'),scene=0,scenes=[dict(nodes=[0])],nodes=N,meshes=M,materials=[],images=[],textures=[],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],bufferViews=V,accessors=B,extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'])
 def push(d):V.append(dict(buffer=0,byteOffset=len(data),byteLength=len(d)));data.extend(d);data.extend(bytes(-len(data)%4));return len(V)-1
 def ac(q,ty,dt,norm=False):
  q=A(q);q=q.astype(dt);a=dict(bufferView=push(q.tobytes()),componentType={'<f4':5126,'<u2':5123,'u1':5121}[dt],count=len(q),type=ty)
  if norm:a['normalized']=True
  if ty=='VEC3':a.update(min=q.min(0).tolist(),max=q.max(0).tolist())
  B.append(a);return len(B)-1
 for im in[col]+([nrm] if nrm else []):j['images'].append(dict(mimeType='image/webp',bufferView=push(im)));j['textures'].append(dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=len(j['images'])-1))))
 ib=[]
 for n in BONES:
  q=np.eye(4);q[3,:3]=-A(J[n]);ib.append(q.ravel());p=PAR.get(n);N.append(dict(name=n,translation=(A(J[n],float)-(A(J[p]) if p else 0)).tolist()))
  if p:N[BI[p]].setdefault('children',[]).append(BI[n])
 j['skins']=[dict(joints=list(range(NB)),inverseBindMatrices=ac(ib,'MAT4','<f4'),skeleton=0)]
 for nm,P,Nn,uv,F,W,ro in parts:
  ids=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,ids,1);w/=w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1);ids=np.where(q>0,ids,0)
  at=dict(POSITION=ac(P,'VEC3','<f4'),NORMAL=ac(Nn,'VEC3','<f4'),TEXCOORD_0=ac(uv,'VEC2','<f4'),JOINTS_0=ac(ids,'VEC4','u1'),WEIGHTS_0=ac(q,'VEC4','u1',True));m=dict(name=nm,pbrMetallicRoughness=dict(roughnessFactor=ro,metallicFactor=0,baseColorTexture=dict(index=0)))
  if nrm and nm!='Cornea':m['normalTexture']=dict(index=1,scale=ns)
  if nm=='Feathers':m['doubleSided']=True
  j['materials'].append(m);M.append(dict(name=nm,primitives=[dict(attributes=at,indices=ac(F.ravel(),'SCALAR','<u2'),material=len(M))]));j['scenes'][0]['nodes'].append(len(N));N.append(dict(name=nm,mesh=len(M)-1,skin=0))
 j['buffers']=[dict(byteLength=len(data))];b=json.dumps(j,separators=(',',':')).encode();b+=b' '*(-len(b)%4);out=struct.pack('<4sIIII',b'glTF',2,28+len(b)+len(data),len(b),0x4e4f534a)+b+struct.pack('<I4s',len(data),b'BIN\0')+data;open(path,'wb').write(gzip.compress(out,6,mtime=0))
def decimate(P,F,n):
 if len(F)<=n:return P,F
 P,F=fs.simplify(P.astype(np.float32),F.astype(np.int32),target_count=int(n),agg=4);return P.astype(float),F
def build(D,out):
 """D: id, file, size, prims, extra [(material,[((V,F),bone)])], J joints, paint(kind,p,n,area)->colour,height"""
 import os;PRE=os.environ.get('PREVIEW');L=D['size'];vox=L/(D.get('res',520)*(.7 if PRE else 1))
 # eyes sit on the surface, two fifths out of it
 for m_,L_ in D['extra']:
  if m_=='Cornea':
   (v,f),b=L_[0];c=v.mean(0);r=np.ptp(v[:,0])/2;z=np.linspace(0,L*.08,160);q=np.stack([np.full(160,c[0]),np.full(160,c[1]),z],1);d=np.ones(160)
   for pr in D['prims']:d=smin(d,pr.d(q)[0],pr.k)
   s_=z[np.nonzero(d<0)[0].max()];v=v+[0,0,s_-c[2]-r*.22];L_[:]=mir([((v,f),b)]);Fd,lo=field(D['prims'],vox);V,F,_,_=marching_cubes(Fd,0,spacing=(vox,)*3);V=V+lo;F=F[:,::-1] if 0 else F
 a,b,c=V[F].transpose(1,0,2)
 if (np.cross(a,b)*c).sum()<0:F=F[:,::-1]
 # only the biggest piece
 from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
 _,lab=cc(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(len(V),)*2),directed=False);g=np.bincount(lab).argmax();keep=lab==g;ix=np.cumsum(keep)-1;F=ix[F[keep[F[:,0]]]];V=V[keep]
 hiV,hiF=decimate(V,F,45000 if PRE else 90000);area=lambda P,F:np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1).sum()*.5;info={};seeds={}
 for lod,nt,sz in(('high',20000,1024),) if PRE else (('high',20000,D.get('tex',2048)),('distance',6000,D.get('tex',2048)//2),('far',1500,256)):
  P,Fc=decimate(hiV,hiF,nt);W=smooth_w(weights(D['prims'],P,vox*3),Fc,len(P),{'high':5,'distance':2,'far':1}[lod]);mesh=[('Guard coat',P,Fc,W)]
  for mat,L_ in D['extra']:
   VV=[];FF=[];WW=[];o=0
   for (v,f),bn in L_:
    if lod!='high' and mat!='Cornea':v,f=decimate(v,f,max(8,len(f)*(.4 if lod=='distance' else .12)))
    if lod=='far' and mat=='Keratin' and np.ptp(v,0).max()<L_far(D):continue
    w=np.zeros((len(v),NB))
    if isinstance(bn,str):w[:,BI[bn]]=1
    else:w=weights(D['prims'],np.repeat(v.mean(0)[None] if bn is None else A([bn],float),len(v),0),.02)
    VV.append(v);FF.append(f+o);WW.append(w);o+=len(v)
   if VV:mesh.append((mat,np.vstack(VV),np.vstack(FF),np.vstack(WW)))
  at=xatlas.Atlas()
  for _,p,f,_ in mesh:at.add_mesh(p.astype(np.float32),f.astype(np.uint32),normals(p,f).astype(np.float32))
  po=xatlas.PackOptions();po.resolution=sz;po.padding=4 if lod!='far' else 2;po.bilinear=True;co=xatlas.ChartOptions();co.max_cost=4. if lod!='far' else 8.;at.generate(co,po);col=np.zeros((sz,sz,3));H=np.zeros((sz,sz));ok=np.zeros((sz,sz),bool);DU=np.ones((sz,sz,2));parts=[];tx=np.sqrt(sum(area(p,f) for _,p,f,_ in mesh)/(sz*sz*.6))
  for i,(mat,p,f,w) in enumerate(mesh):
   vm,ind,uv=at[i];N=normals(p,f);p2,n2,w2=p[vm],N[vm],w[vm];ps,ns,tr=raster(uv,ind,p2,n2,sz);m=tr>=0
   if m.any():
    c,h=D['paint'](mat,ps[m],ns[m]/np.maximum(1e-9,np.linalg.norm(ns[m],axis=1))[:,None],tx,seeds,hiV);col[m]=c;H[m]=h
    e1=p2[ind[:,1]]-p2[ind[:,0]];e2=p2[ind[:,2]]-p2[ind[:,0]];u1=uv[ind[:,1]]-uv[ind[:,0]];u2=uv[ind[:,2]]-uv[ind[:,0]];det=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1];det=np.where(abs(det)<1e-12,1e-12,det);du=(e1*u2[:,1:2]-e2*u1[:,1:2])/det[:,None];dv=(e2*u1[:,0:1]-e1*u2[:,0:1])/det[:,None];DU[m]=np.stack([np.linalg.norm(du,axis=1),np.linalg.norm(dv,axis=1)],1)[tr[m]]/sz
   ok|=m;parts.append((mat,p2,n2,uv,ind,w2,{'Guard coat':D.get('rough',.82),'Cornea':.14,'Keratin':.45,'Trophy':.62,'Feathers':.85}[mat]))
  Hf=fill(H,ok);gy,gx=np.gradient(Hf);gx/=np.maximum(DU[...,0],tx*.3);gy/=np.maximum(DU[...,1],tx*.3);n=np.stack([-gx,gy,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);n[~ok]=[0,0,1];n=fill(n,ok);c8=(np.clip(fill(col,ok),0,1)*255).astype(np.uint8);nm=((n*.5+.5)*255).astype(np.uint8)
  glb(f"{out}/{D['file']}_{lod}.glb",parts,webp(c8,84 if lod=='high' else 78),webp(nm,80) if lod!='far' else None,1.,D['J']);info[lod]=sum(len(q[4]) for q in parts)
 return hiV,hiF,info
L_far=lambda D:D['size']*.02
