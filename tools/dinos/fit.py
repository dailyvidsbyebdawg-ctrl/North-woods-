"""Puts Stanley's finished dinosaurs into the game: python tools/dinos/fit.py <folder with the delivered .glb files> [id ...]
Packs the three models (pictures to WebP, file gzipped) and builds body_<id>.bin, the inside of the animal, to the shape of that model.
The body is measured from the model itself: a line from tail tip to skull, and how far the skin is from it on every side. Prints the sizes for `p` in src/sim/dinos.js"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
import sculpt,inside
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/animals')
FILE=dict(trex='Tyrannosaurus',utahraptor='Utahraptor',dilophosaurus='Dilophosaurus',gallimimus='Gallimimus',compy='Compsognathus',parasaur='Parasaurolophus',triceratops='Triceratops',stegosaurus='Stegosaurus',ankylosaurus='Ankylosaurus',pachy='Pachycephalosaurus')
LB=dict(trex=17600,utahraptor=800,dilophosaurus=880,gallimimus=970,compy=6.6,parasaur=6600,triceratops=14000,stegosaurus=9900,ankylosaurus=12000,pachy=1000);BIP={'trex','utahraptor','dilophosaurus','gallimimus','compy','parasaur','pachy'}
CT={5126:('<f4',4),5123:('<u2',2),5121:('u1',1),5125:('<u4',4)}
def read(f):
 b=open(f,'rb').read();b=gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b;n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[28+n:]
def acc(j,b,i):
 a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];t,s=CT[a['componentType']];r=np.ndarray((a['count'],k),t,b,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride') or k*s,s)).copy();return r/({5121:255,5123:65535}[a['componentType']]) if a.get('normalized') else r
def pack(src,dst,lod):
 j,b=read(src);pic={}
 for q,im in enumerate(j.get('images',[])):
  v=j['bufferViews'][im['bufferView']];i=Image.open(io.BytesIO(b[v.get('byteOffset',0):][:v['byteLength']])).convert('RGB');o=io.BytesIO();i.save(o,'WEBP',quality={'high':84,'distance':80,'far':78}[lod],method=6);pic[im['bufferView']]=o.getvalue();im['mimeType']='image/webp'
 for t in j.get('textures',[]):t['extensions']={'EXT_texture_webp':{'source':t.pop('source')}}
 for k in('extensionsUsed','extensionsRequired'):j[k]=sorted(set(j.get(k,[]))|{'EXT_texture_webp'})
 # the game works out tangents by itself
 drop=set()
 for m in j['meshes']:
  for p in m['primitives']:
   t=p['attributes'].pop('TANGENT',None)
   if t is not None:drop.add(t)
 use=[i for i in range(len(j['accessors'])) if i not in drop];re={a:i for i,a in enumerate(use)}
 for m in j['meshes']:
  for p in m['primitives']:p['attributes']={k:re[v] for k,v in p['attributes'].items()};p['indices']=re[p['indices']]
 for s in j.get('skins',[]):s['inverseBindMatrices']=re[s['inverseBindMatrices']]
 j['accessors']=[j['accessors'][i] for i in use];keep=sorted({a['bufferView'] for a in j['accessors']}|set(pic));rv={a:i for i,a in enumerate(keep)};data=bytearray();V=[]
 for i in keep:
  v=j['bufferViews'][i];d=pic.get(i) or b[v.get('byteOffset',0):][:v['byteLength']];v={**v,'byteOffset':len(data),'byteLength':len(d)};V.append(v);data+=d;data+=bytes(-len(data)%4)
 j['bufferViews']=V
 for a in j['accessors']:a['bufferView']=rv[a['bufferView']]
 for im in j['images']:im['bufferView']=rv[im['bufferView']]
 j['buffers']=[dict(byteLength=len(data))];h=json.dumps(j,separators=(',',':')).encode();h+=b' '*(-len(h)%4);out=struct.pack('<4sIIII',b'glTF',2,28+len(h)+len(data),len(h),0x4e4f534a)+h+struct.pack('<I4s',len(data),b'BIN\0')+bytes(data);open(dst,'wb').write(gzip.compress(out,9,mtime=0));return len(out)
def measure(src,id):
 j,b=read(src);N=j['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])};w=lambda i:A(N[i].get('translation',[0,0,0]),float)+(w(par[i]) if i in par else 0);s=j['skins'][0]['joints'];names=[N[i]['name'] for i in s];J={N[i]['name']:w(i) for i in s}
 P=[];W=[];eye=None;rng=np.random.default_rng(1)
 for m in j['meshes']:
  for p in m['primitives']:
   n=j['materials'][p['material']]['name'];q=p['attributes'];v=acc(j,b,q['POSITION']).astype(float)
   if n=='Cornea':eye=v[v[:,2]>0].mean(0)
   if n!='Guard coat':continue
   ji=acc(j,b,q['JOINTS_0']).astype(int);wt=acc(j,b,q['WEIGHTS_0']);ww=np.zeros((len(v),len(names)));np.add.at(ww,(np.arange(len(v))[:,None].repeat(4,1),ji),wt);f=acc(j,b,p['indices']).reshape(-1,3).astype(int);a=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1);t=rng.choice(len(f),400000,p=a/a.sum());u=rng.random((len(t),2));u=np.where(u.sum(1,keepdims=True)>1,1-u,u);k=np.c_[1-u.sum(1),u];P=(v[f[t]]*k[:,:,None]).sum(1);W=(ww[f[t]]*k[:,:,None]).sum(1);V=v;F=f
 ix={n:i for i,n in enumerate(names)};trunk=['Tail4','Tail3','Tail2','Tail','Pelvis','Root','Spine','Mid','Chest','Neck','Neck2','Head'];wt=W[:,[ix[n] for n in trunk]].sum(1);on=wt>.35;TP=P[on];TW=W[on][:,[ix[n] for n in trunk]].argmax(1)
 tip=P[P[:,0]>P[:,0].max()-.012*np.ptp(P[:,0])].mean(0);L=np.ptp(P[:,0]);seq=['Tail4','Tail3','Tail2','Tail','Pelvis','Spine','Mid','Chest','Neck','Neck2','Head'];H=J['Head'];hd=H-J['Neck2'];hd/=np.linalg.norm(hd);pts=[tip*[1,1,0]]+[J[n] for n in seq]+[H+hd*.03*L];pts=A(pts)*[1,1,0];C=catmull([(*p,0,0,0) for p in pts],40)[0][:,:3]
 def ring(C,TP,ok,h):
  T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];T=A([np.convolve(np.pad(T[:,k],2,'edge'),np.ones(5)/5,'valid') for k in range(3)]).T;T/=np.linalg.norm(T,axis=1)[:,None];out=[]
  for i,(c,t) in enumerate(zip(C,T)):
   n=A([-t[1],t[0],0]);n=n if n[1]>0 or (abs(n[1])<.15 and n[0]>0) else -n;v=TP-c;m=(abs(v@t)<h)&ok(i)&(np.linalg.norm(v,axis=1)<.28*L);q=v[m]
   if len(q)<12:out.append((np.nan,)*3);continue
   a=q@n;z=abs(q[:,2]);mid=z<max(np.percentile(z,99)*.35,.002*L);g=a[mid] if mid.sum()>6 else a;out.append((np.percentile(g,97),-np.percentile(g,3),np.percentile(z,98)))
  out=A(out)
  for k in range(3):q=np.isnan(out[:,k]);out[q,k]=np.interp(np.nonzero(q)[0],np.nonzero(~q)[0],out[~q,k])
  return out,T
 # which joints a place along the line lies between: only skin that belongs near there counts
 for it in range(3):
  tr=cKDTree(C);sx=[tr.query(J[n]*[1,1,0])[1] for n in seq];seg=A([np.searchsorted(sx,i,'right') for i in range(len(C))]);own=A([{5:5}.get(t,t) for t in TW]);R,T=ring(C,TP,lambda i:abs(own-np.clip(seg[i],0,11))<=2,L*.012)
  # a crest or a frill behind the head is not neck
  z0=R[sx[seq.index('Neck')],2]*1.1;nk=seg>=seq.index('Neck')+1;R[nk,2]=np.minimum(R[nk,2],z0);R[nk,0]=np.minimum(R[nk,0],1.15*R[nk,2])
  if it<2:
   nrm=np.c_[-T[:,1],T[:,0],0*T[:,0]];nrm*=np.where(nrm[:,1]<0,-1,1)[:,None];sh=(R[:,0]-R[:,1])/2;sh=np.convolve(np.pad(sh,2,'edge'),np.ones(5)/5,'valid');sh[-4:]=sh[-5]*.5;C=C+nrm*sh[:,None]*.8
 R=A([np.convolve(np.pad(R[:,k],1,'edge'),[.25,.5,.25],'valid') for k in range(3)]).T;R=np.maximum(R,.0015*L);R[0]*=.4
 sq=[('Tail4',None),('Tail3',J['Tail4']),('Tail2',J['Tail3']),('Tail',J['Tail2']),('Pelvis',J['Tail'])]+[(n,J[n]) for n in seq[5:]];prims=[Sweep([(*c,*r) for c,r in zip(C,R)],sq,.1,2.1,n=320,tag='body')]
 # skull and lower jaw, front to back. A frill or a crest does not count as skull: nothing behind the eye may be wider than a little over the width at the eye
 for bone,lim in(('Head',1),('Jaw',0)):
  m=W[:,ix[bone]]>.55;q=P[m];x0=min(J[bone][0]+.01*L,np.percentile(q[:,0],99));x1=np.percentile(q[:,0],.15);X=np.linspace(x0,x1,14);st=[]
  for x in X:
   g=q[abs(q[:,0]-x)<(x0-x1)*.05];st.append((x,np.percentile(g[:,1],97),np.percentile(g[:,1],3),np.percentile(abs(g[:,2]),97)) if len(g)>10 else (x,np.nan,np.nan,np.nan))
  st=A(st)
  for k in(1,2,3):o=np.isnan(st[:,k]);st[o,k]=np.interp(-st[o,0],-st[~o,0],st[~o,k])
  if lim:
   e=np.argmin(abs(X-eye[0]));w=st[e,3]*1.2;top=eye[1]+(st[e,1]-eye[1])*1.25 if id!='parasaur' else eye[1]+(eye[1]-st[e,2])*.55;st[:,3]=np.minimum(st[:,3],w);st[:,1]=np.minimum(st[:,1],top)
  cy=(st[:,1]+st[:,2])/2;h=(st[:,1]-st[:,2])/2;prims.append(Sweep([(x,y,0,r,r,z) for x,y,r,z in zip(X,cy,np.maximum(h,.002*L),np.maximum(st[:,3],.002*L))],[(bone,None)],.05,2.5,n=100))
 for pre in('Rear','Front'):
  for sd in'LR':
   B=[f'{pre}{k}.{sd}' for k in('Upper','Lower','Cannon','Foot')];q=W[:,[ix[x] for x in B]];lp_=P[q.sum(1)>.5];lw=q[q.sum(1)>.5].argmax(1);Q=A([J[x] for x in B]);st=[]
   for i,u in((0,0),(0,.5),(1,0),(1,.5),(2,0),(2,.5),(3,0)):
    a,b_=Q[i],Q[min(i+1,3)];c=a+(b_-a)*u;t=(b_-a) if i<3 else Q[3]-Q[2];t/=np.linalg.norm(t);v=lp_-c;d=v@t;g=(abs(d)<.012*L)&(abs(lw-i)<=1);r=np.linalg.norm(v[g]-d[g][:,None]*t,axis=1);st.append((*c,*[max(np.percentile(r,35) if g.sum()>12 else .01*L,.002*L)]*3))
   prims.append(Sweep(st,[(B[0],None),(B[1],Q[1]),(B[2],Q[2]),(B[3],Q[3]*.93+Q[2]*.07)],.05,front=True,n=90,tag=pre+sd))
 return dict(id=id,file=FILE[id],size=L,prims=prims,J={k:tuple(v) for k,v in J.items()},lb=LB[id],biped=id in BIP),V,F,names
if __name__=='__main__':
 src=sys.argv[1]
 for id in sys.argv[2:] or FILE:
  n=[pack(f'{src}/{FILE[id]}_{l}.glb',f'{OUT}/{FILE[id]}_{l}.glb',l)//1024 for l in('high','distance','far')];D,V,F,names=measure(f'{src}/{FILE[id]}_high.glb',id);R=inside.write(D,V,F,OUT)
  # the insides point at bones by number, so the numbers have to be this model's
  p=f'{OUT}/body_{id}.bin';b=gzip.decompress(open(p,'rb').read());h=struct.unpack('<I',b[:4])[0];j=json.loads(b[4:4+h]);o=bytearray(b[4+h:]);v=j['verts'];m=A([names.index(x) for x in BONES],'u1');g=np.frombuffer(bytes(o[v*16:v*20]),'u1');o[v*16:v*20]=m[g].tobytes();j['joints']=names;k=json.dumps(j,separators=(',',':')).encode();k+=b' '*(-len(k)%4);open(p,'wb').write(gzip.compress(struct.pack('<I',len(k))+k+bytes(o),9,mtime=0))
  print(id,n,'KB',R,'hip',round(D['J']['RearUpper.L'][1],3),'length',round(D['size'],2),flush=True)
