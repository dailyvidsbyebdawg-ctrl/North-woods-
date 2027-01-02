"""The inside of the animal: what a bullet can hit, and what the X-ray shows"""
from sculpt import *
import zlib
def tube(C,R,m=9):
 """C: points, R: (up, side) radii per point"""
 C=A(C,float);R=A(R,float);n=len(C);R=R if R.ndim>1 else np.stack([R,R],1);T=np.gradient(C,axis=0);T/=np.maximum(1e-9,np.linalg.norm(T,axis=1))[:,None];a=np.linspace(0,2*np.pi,m,endpoint=False);V=[];F=[];e=None
 for i in range(n):
  r=A([0,0,1.]) if abs(T[i][2])<.9 else A([1.,0,0]);w=np.cross(r,T[i]);w/=np.linalg.norm(w);s=np.cross(T[i],w);V.append(C[i]+np.cos(a)[:,None]*w*R[i,0]+np.sin(a)[:,None]*s*R[i,1])
 V=np.vstack(V)
 for i in range(n-1):
  for j in range(m):x,y,z,w=i*m+j,i*m+(j+1)%m,(i+1)*m+j,(i+1)*m+(j+1)%m;F+=[(x,y,z),(y,w,z)]
 c=len(V);V=np.vstack([V,C[0]-T[0]*R[0].mean()*.3,C[-1]+T[-1]*R[-1].mean()*.3]);e=(n-1)*m
 for j in range(m):F+=[(c,(j+1)%m,j),(c+1,e+j,e+(j+1)%m)]
 return fixw(V,F)
def lump(c,r,rot=0,n=18,m=13,f=None,rough=0,seed=0):
 a,b=np.mgrid[0:np.pi:complex(m),0:2*np.pi:complex(n+1)];a=a[:,:-1];b=b[:,:-1];D=np.stack([np.cos(a),np.sin(a)*np.cos(b),np.sin(a)*np.sin(b)],-1).reshape(-1,3);k=1+rough*(noise(D*3+7,seed)-.5) if rough else 1;P=D*A(r)*(k[:,None] if rough else 1)
 if f:P=f(P,D)
 c_,s=np.cos(rot),np.sin(rot);P=P@A([[c_,s,0],[-s,c_,0],[0,0,1]])+A(c);F=[]
 for i in range(m-1):
  for j in range(n):x,y,z,w=i*n+j,i*n+(j+1)%n,(i+1)*n+j,(i+1)*n+(j+1)%n;F+=[(x,y,z),(y,w,z)]
 # weld the poles
 F=A(F);F[F<n]=0;F[F>=(m-1)*n]=(m-1)*n;F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];u,iv=np.unique(F,return_inverse=True);return fixw(P[u],iv.reshape(-1,3))
def write(D,V,F,out):
 ax=D['prims'][0];J={k:A(v,float) for k,v in D['J'].items()};big=D['size'];bip=D.get('biped');parts=[]
 def at(x):i=np.argmin(np.hypot(ax.C[:,0]-x[0],ax.C[:,1]-x[1])) if not np.isscalar(x) else np.argmin(abs(ax.C[:,0]-x));return ax.C[i],ax.R[i],i
 IX=lambda n:at(J[n])[2]
 def add(n,t,m,bone=None,g=None):
  v,f=m
  if bone is None:_,i=ax.tree.query(v);W=ax.W[i]
  else:W=np.zeros((len(v),NB));W[:,BI[bone]]=1
  parts.append((n,t,v,f,W,g or n[0].upper()+n[1:]))
 # the trunk as the sweep has it, from the tail's root to the neck
 iT,iP,iC,iN,iH=IX('Tail'),IX('Pelvis'),IX('Chest'),IX('Neck'),IX('Head');lift=.46;off=lambda i:ax.C[i]+ax.N[i]*(ax.R[i,0]*lift)[:,None]
 def spine(n,a,b,k=.17,c=36,g=None):
  i=np.linspace(a,b,max(5,int(c))).astype(int);r=ax.R[i,0]*k*(1+.28*np.cos(np.arange(len(i))*np.pi));up=ax.R[i,0]*k*1.5*(1+.28*np.cos(np.arange(len(i))*np.pi));add(n,'spine',tube(off(i),np.stack([up,r],1),8),None,g)
 rib0=int(iN+(iC-iN)*.25);sacr=int(iP+(iT-iP)*.0)
 spine('Neck vertebrae',iH,iN,.20,22);spine('Thoracic vertebrae',iN,int(iC+(iP-iC)*.62),.17,34);spine('Loin vertebrae',int(iC+(iP-iC)*.64),iP,.19,14);spine('Sacrum',iP,iT,.21,14);spine('Tail vertebrae',iT,8,.24,60)
 cd=lambda n,a,b:(lambda i:add(n,'cord',tube(off(i),np.full(len(i),ax.R[i,0].mean()*.045),6)))(np.linspace(a,b,24).astype(int));cd('Neck spinal cord',iH,iN);cd('Spinal cord',iN,iT)
 # ribs hang from the spine and follow the body wall
 xs=np.linspace(iN+(iC-iN)*.10,iC+(iP-iC)*.66,13);brt=int(xs[0]),int(xs[7]);stv=[]
 for q,i in enumerate(xs.astype(int)):
  c,N,R=ax.C[i],ax.N[i],ax.R[i];full=.90 if q<8 else .80-.07*(q-8);th=np.linspace(0,1,15);a=th*np.pi*(full);y=np.cos(a);z=np.sin(a);r=np.where(y>0,R[0]*(lift+.34*(z)),R[1]*.84);P=c+N*(y*np.where(y>0,R[0]*.56,R[1]*.84))[:,None]+A([0,0,1.])*(np.maximum(.05,z)*R[2]*.84)[:,None]-A([1,0,0])*0+A([1,0,0])*(R[1]*.22*np.sin(th*np.pi*.9))[:,None];w=R[2]*.045*(1-.35*th)
  for s,m in(('left',1),('right',-1)):add(f'{s} rib {q+1}','rib',tube(P*[1,1,m],np.stack([w*1.0,w*1.7],1),7),None,'Ribs')
  if q<8:stv.append(c-N*R[1]*.86)
 add('Sternum','bone',tube(stv,np.stack([np.full(8,ax.R[iC,1]*.05),np.full(8,ax.R[iC,2]*.13)],1),8))
 # lungs, heart, liver and gut inside the ribs. x along the body, from the front
 def pos(u,h,zf=0):i=int(iN+(iP-iN)*u);return ax.C[i]+ax.N[i]*(ax.R[i,0] if h>0 else ax.R[i,1])*h+A([0,0,ax.R[i,2]*zf]),ax.R[i]
 Ln=np.linalg.norm(ax.C[iN]-ax.C[iP]);rot=np.arctan2(*(ax.C[iN]-ax.C[iP])[[1,0]]*A([1,1]));rot=np.arctan((ax.C[iN]-ax.C[iP])[1]/(ax.C[iN]-ax.C[iP])[0])
 for s,m in(('Left',1),('Right',-1)):
  c,R=pos(.33,-.12,.40*m);add(s+' lung','lung',lump(c,(Ln*.23,(R[0]+R[1])*.33,R[2]*.33),rot,rough=.25,seed=m+2),None,'Lungs')
 c,R=pos(.25,-.55,.03);hr=min(R[1]*.27,R[2]*.33);heart=c;add('Heart','heart',lump(c,(hr*1.15,hr*1.3,hr),rot+.5,f=lambda P,d:P*[1,1,1]*(1-.18*np.clip(-d[:,1:2],0,1)),rough=.15));add('Pulmonary hub','aorta',lump(c+A([hr*.2,hr*1.25,0]),(hr*.5,hr*.3,hr*.9),rot),None,'Great vessels')
 al=[c+A([0,hr*.9,0])]+[pos(u,h)[0] for u,h in((.27,.02),(.36,.20),(.55,.24),(.8,.24),(1.,.22))];add('Aorta','aorta',tube(catmull([(*p,0,0,0) for p in al],22)[0][:,:3],np.full(22,hr*.17),8));vc=[c+A([hr*.5,hr*.5,-hr*.3])]+[pos(u,h,-.06)[0] for u,h in((.42,.05),(.6,.14),(.8,.14),(1.,.12))];add('Vena cava','vein',tube(catmull([(*p,0,0,0) for p in vc],20)[0][:,:3],np.full(20,hr*.17),8))
 c,R=pos(.52,-.35,0);add('Liver','liver',lump(c,(Ln*.10,(R[1])*.50,R[2]*.60),rot+.25,rough=.3));c,R=pos(.68,-.25,.12);add('Stomach','gut',lump(c,(Ln*.14,R[1]*.45,R[2]*.52),rot,rough=.3))
 c,R=pos(.90,-.38,0);add('Intestines','gut',lump(c,(Ln*.20,R[1]*.46,R[2]*.62),rot,22,15,rough=.5,seed=5))
 c,R=pos(.64,-.05,.52);add('Spleen','spleen',lump(c,(Ln*.05,R[1]*.14,R[2]*.08),rot))
 for s,m in(('left',1),('right',-1)):c,R=pos(.93,.12,.22*m);add(s+' kidney','kidney',lump(c,(Ln*.08,R[0]*.12,R[2]*.13),rot),None,'Kidneys')
 i=np.linspace(iH,iN+(iC-iN)*.55,20).astype(int);thr=ax.C[i]-ax.N[i]*(ax.R[i,1]*.28)[:,None];nr=ax.R[i,2].mean();add('Windpipe','airway',tube(thr,np.full(20,nr*.17),8))
 for s,m in(('left',1),('right',-1)):
  o=A([0,0,1.])*(ax.R[i,2]*.30*m)[:,None];add(s+' carotid artery','artery',tube(thr+o,np.full(20,nr*.055),6),None,'Carotid artery');add(s+' jugular vein','vein',tube(thr+o*1.55-ax.N[i]*nr*.1,np.full(20,nr*.07),6),None,'Jugular vein')
 # limbs
 lp={q.tag:q for q in D['prims'] if getattr(q,'tag','')}
 def longbone(n,t,pre,a,b,k,g):
  for s,S_ in(('left','L'),('right','R')):
   q=lp[pre+S_];u=np.linspace(0,1,13);P=J[a+'.'+S_]*(1-u)[:,None]+J[b+'.'+S_]*u[:,None];_,ii=q.tree.query(P);r=q.R[ii].min(1);r=np.minimum(r,np.linalg.norm(P[-1]-P[0])*.30);r=r.mean()*k*(1+.55*np.abs(2*u-1)**3);add(f'{s} {n}',t,tube(P,r,8),a+'.'+S_,g)
 f=('upper arm bone','forearm bone','wrist bones','hand bones') if bip else('humerus','radius','cannon bone','foot bones');ty='bone' if bip else 'legbone'
 longbone(f[0],ty,'Front','FrontUpper','FrontLower',.34,'Humerus');longbone(f[1],ty,'Front','FrontLower','FrontCannon',.36,'Radius');longbone(f[2],ty,'Front','FrontCannon','FrontFoot',.42,'Cannon bone')
 longbone('femur','legbone','Rear','RearUpper','RearLower',.33,'Femur');longbone('tibia','legbone','Rear','RearLower','RearCannon',.38,'Tibia');longbone('hind cannon bone','legbone','Rear','RearCannon','RearFoot',.48,'Hind cannon bone')
 for s,S_,m in(('left','L',1),('right','R',-1)):
  for pre,n,g in(('Front',f[3],'Foot bones'),('Rear','hind foot bones','Hind foot bones')):
   o=J[pre+'Foot.'+S_];r=lp[pre+S_].R[-1].min();e=o+(A([-r*2.2,-o[1]*.5,0]) if pre=='Rear' or not bip else A([-r,-r*2.,0]));e[1]=max(e[1],min(r*.45,o[1]*.5));add(f'{s} {n}',ty if pre=='Front' else 'legbone',tube([o,(o+e)/2,e],np.stack([A([.5,.45,.3])*r,A([.6,.9,.9])*r],1),8),pre+'Foot.'+S_,g)
  sh=J['FrontUpper.'+S_];i=iC;R=ax.R[int((iC+iN)/2)];top=sh+A([R[1]*.45,R[0]*.35+abs(ax.C[iC,1]-sh[1])*.75,0]);top[2]=m*R[2]*.72;q0=sh*1.;q0[2]=m*min(abs(sh[2]),R[2]*.9)
  L=np.linalg.norm(top-q0);add(s+(' shoulder girdle' if bip else ' shoulder blade'),'scapula',tube([q0,q0*.6+top*.4,top],np.stack([A([.10,.13,.20])*L,A([.05,.025,.02])*L],1),10),'Chest','Shoulder blades')
  hp=J['RearUpper.'+S_];R=ax.R[iP];pv=ax.C[iP]+ax.N[iP]*R[0]*.35;ln=np.linalg.norm(J['Tail']-J['Pelvis'])*.62+R[0]*.3;z=m*min(abs(hp[2])*.55,R[2]*.5);add(s+' pelvis','bone',tube([pv+[-ln,0,z],pv+[-ln*.3,-R[0]*.10,z],pv+[ln*.3,-R[0]*.1,z],pv+[ln,0,z*.8]],np.stack([A([.18,.34,.36,.14])*R[0],A([.05,.09,.09,.05])*R[0]],1),10),'Pelvis','Pelvis')
  hv=.3*hr;a0=pos(1.,.05,.2*m)[0];b0=J['RearLower.'+S_]*.85+hp*.15;add(s+' femoral artery','artery',tube([a0,hp*.8+a0*.2,(hp+b0)/2+A([hv*2,0,-m*hv]),b0+A([hv*2,0,-m*hv])],np.full(4,hr*.10),6),'RearUpper.'+S_,'Femoral artery')
  add(s+' brachial artery','artery',tube([heart+A([0,hr*.8,hr*.4*m]),sh*.7+heart*.3,sh*.6+J['FrontLower.'+S_]*.4+A([hr*.2,0,-m*hr*.15])],np.full(3,hr*.08),6),'Chest','Brachial artery')
 # skull follows the head's own sweep
 hq=next(q for q in D['prims'] if isinstance(q,Sweep) and q.W[0,BI['Head']]==1);jq=next(q for q in D['prims'] if isinstance(q,Sweep) and q.W[0,BI['Jaw']]==1)
 i=np.linspace(0,len(hq.C)*.97-1,16).astype(int);add('Skull','skull',tube(hq.C[i],np.stack([(hq.R[i,0]+hq.R[i,1])*.5*.88,hq.R[i,2]*.84],1),12),'Head');i=np.linspace(0,len(jq.C)*.97-1,12).astype(int);add('Jaw','bone',tube(jq.C[i],np.stack([jq.R[i,1]*.62,jq.R[i,2]*.8],1),10),'Jaw')
 bi=int(len(hq.C)*.10);R=hq.R[bi];c=hq.C[bi]+hq.N[bi]*R[0]*.22;br=min(R[0],R[2])*(.42 if D['lb']>2000 else .55);add('Brain','brain',lump(c,(br*1.5,br*.9,br*.85),0,14,10),'Head')
 o=0;io=0;js=[];PV=[];WW=[];JJ=[];II=[]
 for n,t,v,f_,W,g in parts:
  a,b,c=v[f_].transpose(1,0,2);ml=abs((np.cross(a,b)*c).sum()/6)*1e6;ids=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,ids,1);w/=w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1);ids=np.where(q>0,ids,0)
  js.append(dict(n=n,t=t,v0=o,vn=len(v),i0=io,ic=f_.size,g=g,ml=round(ml,4),c=v.mean(0).round(4).tolist()));PV.append(v);WW.append(q);JJ.append(ids);II.append(f_.ravel()+o);o+=len(v);io+=f_.size
 assert o<65536
 mid=lambda n:(J[n+'.L'][:2]).round(4).tolist();j=dict(species=D['id'],verts=o,idx=io,joints=[b for b in BONES],elbow=mid('FrontLower'),heart=heart.round(4).tolist(),hip=mid('RearUpper'),lb=D['lb'],parts=js);h=json.dumps(j,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
 open(f"{out}/body_{D['id']}.bin",'wb').write(gzip.compress(struct.pack('<I',len(h))+h+np.vstack(PV).astype('<f4').tobytes()+np.vstack(WW).astype('u1').tobytes()+np.vstack(JJ).astype('u1').tobytes()+np.concatenate(II).astype('<u2').tobytes(),9,mtime=0))
 R=ax.R[iC];return dict(shoulder=round(float(max((ax.C[:,1]+ax.R[:,0])[iN:iT])) if iN<iT else float(max((ax.C[:,1]+ax.R[:,0])[iT:iN])),3),width=round(float(2*ax.R[min(iN,iT):max(iN,iT),2].max()),3),overall=round(float(V[:,1].max()),3),heart_ml=[p['ml'] for p in js if p['n']=='Heart'],lung=[p['ml'] for p in js if 'lung' in p['n']])
