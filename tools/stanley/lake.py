"""Stanley • Minnesota freshwater species, dimensions in metres."""
from mesh import *
from scipy.ndimage import gaussian_filter
root=Path('assets/fish')
species={
'Walleye':(.50,.105,.062,.17,.81,'30442a','bca143','f5ecc7'),
'Muskellunge':(1,.071,.05,.226,.86,'324439','9f9a65','e3dcba'),
'BlackCrappie':(.27,.192,.069,.12,.76,'283b38','a2b2a8','e2e1d8'),
'LakeSturgeon':(1.3,.077,.067,.19,.83,'373936','857a63','ede1bc'),
'RockBass':(.2,.169,.081,.139,.78,'393e21','948644','ded0a3'),
'Pumpkinseed':(.17,.209,.079,.095,.77,'244d3c','67926c','f38927'),
'Cisco':(.33,.097,.052,.104,.80,'253b4a','a6bccc','f6f6ef'),
'LakeWhitefish':(.48,.126,.064,.102,.79,'38494b','a9af9d','eee9d7')}
def col(s):return np.array(list(bytes.fromhex(s)),float)
def atlas():
 rng=np.random.default_rng(17);v,u=np.mgrid[:512,:1024].astype(float)
 u/=1024;v/=512;t=v/.72
 C=np.zeros((512,1024,3))
 for k in range(3):C[:,:,k]=np.interp(t,[0,.31,.55,.82,1],[col(top)[k],col(top)[k]*1.4,col(mid)[k],col(low)[k],col(low)[k]])
 def fill(mask,color,alpha=1):
  C[mask]=C[mask]*(1-alpha)+col(color)*alpha
 def noise(s):
  q=gaussian_filter(rng.normal(size=u.shape),s);return q/q.std()
 xx=u*69;yy=t*29
 d=np.hypot((xx+.5*(yy.astype(int)%2))%1-.5,yy%1-.5)
 H=np.where((u>.24)&(t<.93),np.cos(np.minimum(d,.52)*6)*.24,0)
 if name=='LakeSturgeon':H*=.25
 if name=='Muskellunge':fill((np.cos(81*u+3*t+.4*noise(9))>.36)&(t<.70)&(u>.26),'283727',.75)
 if name=='Walleye':fill((noise(7)>.57)&(t<.55)&(u>.28),'30341c',.65)
 if name=='RockBass':fill((d<.37)&(xx.astype(int)%3==0)&(yy.astype(int)%2==0)&(u>.23),'202419',.87)
 if name=='BlackCrappie':fill((noise(3)+noise(10)*.6>.45)&(t<.78),'0e1918',.89)
 if name=='Pumpkinseed':
  fill((noise(3)>1)&(t<.74),'e58128',.8);fill((u<.25)&(np.cos(t*116+u*36+np.sin(u*90))>.23)&(t>.32)&(t<.72),'46ccdc')
  fill(np.hypot((u-.255)*3,t-.48)<.081,'131617');fill(np.hypot((u-.276)*4,t-.48)<.036,'ed5426')
 if name in ('Cisco','LakeWhitefish'):C+=noise(4)[:,:,None]*5
 C+=H[:,:,None]*57+noise(.45)[:,:,None]*6
 fill((abs(u-.239+.18*(t-.46)**2)<.003)&(t>.25)&(t<.76),'322c26',.8)
 fill((u<eye+.015)&(abs(t-.55+.28*u)<.008),'231e18')
 fill((u>.24)&(abs(t-.49-.03*np.sin(6*u))<.003),'3b3927',.64)
 z=(v-.75)*5
 mask=v>.737
 C[mask]=(col(mid)*.70 if name not in ('RockBass','Pumpkinseed') else col('a86b37'))
 C[mask]*=(.86+.18*np.cos(2*np.pi*u[mask]*28)+.18*z[mask])[:,None]
 if name in ('BlackCrappie','Muskellunge','Pumpkinseed'):fill(mask&(noise(4)>.55),'262b26',.7)
 H[mask]=np.cos(u[mask]*np.pi*56)*.22
 for i,c in enumerate(['0a0b09','b83613' if name=='RockBass' else 'ccb262','d9ceac','79877b' if name=='Walleye' else '121716','f5f1d7','988869']):
  C[390:,830+i*32:862+i*32]=col(c)
 dy,dx=np.gradient(H);normal=np.stack([-dx,dy,np.ones_like(H)],2);normal/=np.linalg.norm(normal,axis=2,keepdims=True)
 return [Image.fromarray(np.clip(x,0,255).astype('uint8')) for x in (C,127.5+127.5*normal)]
def patch(i):return [(846+32*i)/1024,.86]
def fish(lod,k):
 n,m,r,h,e=[(93,48,23,9,16),(51,26,14,6,10),(26,14,7,3,6)][k]
 skin,eyes,fins=Geo(),Geo(),Geo()
 st=name=='LakeSturgeon';mus=name=='Muskellunge';deep=name in ('Pumpkinseed','BlackCrappie','RockBass')
 def profile(x):
  return np.interp(x,[0,.025,.1,.22,.34,.45,.61,tail-.05,tail],[.025,.25 if st else .39,.49 if mus or st else .72,.90,1,.97,.76,.31,.26])
 def cy(x):return np.interp(x,[0,.22,.4,tail],[.014 if not st else -.03,0,.012 if deep else 0,.019 if st else 0])
 xs=np.array([0,.24,.39,.53,.65,tail-.035,tail,.92])
 def weight(x):
  x=A(x).ravel();w=np.zeros((len(x),12));a=np.interp(x,xs,np.arange(8));i=a.astype(int);w[np.arange(len(x)),i]=1-a+i;w[np.arange(len(x)),i+1]+=a-i;return w
 x,a=np.mgrid[:tail:complex(n),0:2*np.pi:complex(m+1)]
 p=L*np.stack([x-.5,cy(x)+depth*profile(x)*np.cos(a),width*profile(x)*np.sin(a)],2)
 skin.add(p,np.stack([x,.72*np.arccos(np.cos(a))/np.pi],2),grid(n,m+1)[:,::-1],weight(x))
 def fin(start,end,side,crest,bone=None,z=0,spine=False):
  u,v=np.mgrid[0:1:complex(r),0:1:complex(h)]
  x=start+(end-start)*u
  y=cy(x)+side*profile(x)*depth*.88
  out=np.interp(u,np.linspace(0,1,len(crest)),crest)
  if spine:out*=1-.14*(np.arange(r)[:,None]%2)
  xx=x+v*(.037+.035*(1-u));zz=z*(width*profile(x)*.8+v*.06) if z else .003*np.sin(u*6)*v
  if z:y=cy(x)-depth*.24
  P=np.stack([xx-.5,y+side*v*out,zz],2)*L
  fins.add(P,np.stack([.01+.77*u,.755+.225*v],2),w=weight(x) if bone is None else bone)
  if spine and k<2:
   for i in range(0,r-1,2):fins.tube(P[i,0],P[i,-1],.0018*L,patch(5),int(np.argmin(abs(xs-x[i,0]))),5,.0003*L)
 if name=='Walleye':
  fin(.27,.46,1,[.016,.112,.093,.045,.005],spine=True);fin(.5,.67,1,[.01,.07,.05,.01])
 elif mus or st:fin(.65,.8,1,[.01,.086,.082,.012])
 elif deep:fin(.265,.69,1,[.02,.087,.071,.131,.073,.016],spine=True)
 else:fin(.395,.54,1,[.01,.09,.055,.005]);fin(.698,.741,1,[.003,.032,.005])
 fin(.44 if deep else .592,tail-.064,-1,[.003,.11 if deep else .068,.073,.011])
 for i,s in enumerate([1,-1]):
  fin(.235,.356,-1,[.02,.072,.055,.009],10+i,s)
  fin(.38,.458,-1,[.012,.08,.052,.006],8+i,s*.55)
  er=(.012 if st else .027 if deep else .018 if mus else .021)*L
  q=L*A([eye-.5,cy(eye)+depth*profile(eye)*.38,s*width*profile(eye)*.91])
  for size,color,off in [(1.1,0,0),(.98,1,.24),(.61,3,.48)]:
   eyes.oval(q+[0,0,s*off*er],A([1,.99,.41])*size*er,patch(color),0,e,max(4,e//2))
  if st and k!=2:
   for dx in [0,.032]:
    a=L*A([-.39+dx,-.036,s*(.008+dx*.42)]);skin.tube(a,a+L*A([.012,-.047,.003*s]),L*.0028,patch(2),0,7,.0006*L)
   for i in range(11):
    x=.235+i*.05
    for angle in [.37,1.54]:
     skin.oval(L*A([x-.5,cy(x)+depth*profile(x)*np.cos(angle),s*width*profile(x)*np.sin(angle)]),L*A([.018,.007,.007]),patch(5),int(np.argmin(abs(xs-x))),6,4)
  if (mus or name=='Walleye') and k==0:
   for x in np.linspace(.036,eye,11):
    a=L*A([x-.5,cy(x)-depth*profile(x)*.096,s*width*profile(x)]);skin.tube(a,a+[.002*L,-.008*L,0],L*.0015,patch(2),0,5,.0001*L)
 u,v=np.mgrid[-1:1:complex(r),0:1:complex(h)]
 X=tail-.025+v*(1-tail+.025)*((.84+.16*u) if st else .68+.32*abs(u)**1.3)
 Y=cy(tail)+u*(.19*depth+v*(.145 if deep else .105))+(v*.049 if st else 0)
 uv=np.stack([.4+.38*u,.755+.225*v],2)
 if name=='Walleye':uv[(u<-.67)&(v>.68)]=patch(4)
 fins.add(L*np.stack([X-.5,Y,.002*np.sin(4*u)*v],2),uv,w=weight(X))
 names=['Head','Shoulder','Spine01','Spine02','Spine03','Peduncle','Tail','Caudal','Pelvic.L','Pelvic.R','Pectoral.L','Pectoral.R']
 bones=[(a,i-1 if i<8 else 2 if i<10 else 1,L*A([x-.5,0 if i<8 else -depth*.24,0 if i<8 else (-1)**i*width*.8])) for i,(a,x) in enumerate(zip(names,[.12,*xs[1:],.38,.38,.235,.235]))]
 clips={}
 for title,dur,amp in [('Idle',2.4,.032),('Swim',.8,.105),('Burst',.4,.165),('Fight',.8,.215)]:
  t=np.linspace(0,1,25);tracks={}
  for i in range(12):
   a=amp*np.sin(2*np.pi*t*(2 if title=='Fight' else 1)-i*.71)*([-.95 if title=='Fight' else -.24,.16,.29,.45,.7,.91,1.17,1.32][i] if i<8 else 1) if i<8 else .24*np.sin(2*np.pi*t+.6*i)*(-1)**i
   v=np.zeros((len(t),4));v[:,1 if i<8 else 0]=np.sin(a/2);v[:,3]=np.cos(a/2);v[-1]=v[0];tracks[i]=v
  clips[title]=(t*dur,tracks)
 pics=[im.resize((1024>>k,512>>k),Image.Resampling.LANCZOS) for im in art[:1 if k==2 else 2]]
 return glb(root/(name+'_'+lod+'.glb'),[(name+' '+title,g,[0,0,0]) for title,g in zip(['Skin','Cornea','Fins'],[skin,eyes,fins])],pics,bones,clips)
path=root/'far_minnesota.bin';data=gzip.decompress(path.read_bytes());off=4+int.from_bytes(data[:4],'little');pack={n:data[off+a:off+a+l] for n,(a,l) in json.loads(data[4:off]).items()}
for name,(L,depth,width,eye,tail,top,mid,low) in species.items():
 art=atlas()
 for k,lod in enumerate(['high','distance','far']):out=fish(lod,k)
 pack[name]=out
ix={};d=bytearray()
for key,b in pack.items():ix[key]=[len(d),len(b)];d.extend(b)
h=json.dumps(ix).encode();h+=b' '*(-len(h)%4);path.write_bytes(gzip.compress(struct.pack('<I',len(h))+h+d,6,mtime=0))
