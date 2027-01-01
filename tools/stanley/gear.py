"""Stanley • painted shells, spinning wing decoy and optional lakeshore props."""
from mesh import *
import runpy
birds=runpy.run_path('tools/birds/make.py');rng=np.random.default_rng(14)
root=Path('assets/gear');root.mkdir(exist_ok=True)
for name,key,length in [('mallard','mallard',.40),('mallard_hen','blackduck',.38),('goose','canada',.60),('dove','dove',.30)]:
 o=birds['SP'][key];T,J,M,W,E=birds['build'](o,'far')
 art=birds['paint'](key,o,T).C
 if 'hen' in name:
  light=art.mean(2);art=np.clip((.12+light[:,:,None]*1.24)*[1.16,.92,.66],0,1)
  art[:512]*=(.89+.11*np.cos(np.arange(1024)[None,:,None]*.44))
 art[940:,940:]=[.05,.05,.048]
 image=Image.fromarray(np.uint8(np.clip(art,0,1)*255)).resize((512,512),Image.Resampling.LANCZOS)
 g=Geo();p,_,uv,j,w,I=M.done();legs=[i for i,n in enumerate(birds['SI']) if n.startswith(('Foot','Thigh','Shank'))]
 I=I[~np.isin(j[I,0],legs).any(1)]
 scale=length/np.ptp(p[I,0]);water=name.startswith('mallard')
 dy=-.119*o['k']*scale if water else .16 if name=='goose' else 1-J['Wing.L'][1]*scale
 delta=[0,dy,0];black=[.96,.96]
 # Compact plastic bodies exclude feet even in the accessor bounds.
 def shell(geo,p,u,I):
  ix,idx=np.unique(I,return_inverse=True);geo.add(p[ix]*scale+delta,u[ix],idx.reshape(-1,3))
 shell(g,p,uv,I)
 p,_,uv,j,w,I=E.done();shell(g,p,np.full_like(uv,.96),I)
 if water:g.box([0,-.029,0],[.113,.025,.007],black);g.box([0,-.053,0],[.115,.005,.013],black)
 else:g.tube([0,0,0],[0,.37 if name=='goose' else 1,0],.008,black)
 parts=[('body',g,[0,0,0])]
 if name=='dove':
  ax=J['Wing.L'][0]*scale
  p,_,uv,j,w,I=W.done();wing=Geo();shell(wing,p,uv,I)
  g.tube([ax,1,-.065],[ax,1,.065],.004,black)
  parts.append(('wings',wing,[ax,1,0]))
 glb(root/('decoy_'+name+'.glb'),parts,[image])
colors=['75412a','ab7046','543320','313631','223133','97a9ad','d7dbd9','f64c16','e5c282','8d8038','c0944a','505d28','253137','584d42','a25a32','d6ae74']
a=np.empty((512,512,3))
for i,c in enumerate(colors):a[32*i:32*i+32]=list(bytes.fromhex(c))
a+=rng.normal(size=(512,512,1))*5
tex=Image.fromarray(np.uint8(a.clip(0,255)))
def uv(i):return [.5,(i+.5)/16]
def save(f):glb(root/(f+'.glb'),[(f,g,[0,0,0])],[tex])
g=Geo()
for i in range(6):
 t=np.linspace(0,2*np.pi,21)
 p=np.stack([.09*np.cos(t),.006+i*.009+t*.009/(2*np.pi),.09*np.sin(t)],1)
 for a,b in zip(p,p[1:]):g.tube(a,b,.005,uv(8),n=5)
g.tube([.096,.059,0],[.175,.059,0],.004,uv(8));g.tube([.16,.059,0],[.39,.059,0],.053,uv(7),n=18,end=.059)
for x in [.181,.349]:g.tube([x,.059,0],[x+.014,.059,0],.061,uv(6),n=18)
g.tube([.39,.059,0],[.41,.059,0],.051,uv(3));save('throwline')
g=Geo()
for i in range(10):
 x,z=rng.uniform(-.24,.24,2);h=1.5 if i==0 else rng.uniform(.9,1.44)
 g.tube([x,-.13,z],[x,h,z],.005,uv(9),n=3,end=.001)
 for j in range(5):
  d=rng.uniform(0,6.28);y=rng.uniform(.05,h*.77);q=np.array([np.cos(d),0,np.sin(d)]);v=np.array([q[2],0,-q[0]])*.016
  m=A([x,y,z]);g.add(A([m,m+.18*q+[0,.22,0]-v,m+.18*q+[0,.22,0]+v,m+.39*q+[0,.17,0]]),uv(9+j%3),[[0,1,2],[2,1,3]])
 for j in range(3):g.tube([x,h-.21,z],[x+.04*np.sin(2*j),h,z+.04*np.cos(2*j)],.012,uv(10),n=3,end=.001)
save('wild_rice')
g=Geo()
u,v=np.mgrid[-1:1:43j,-1:1:13j]
p=np.stack([2.6*u,-.13+.28*u**4+.33*v**4,.45*v*(1-abs(u)**2.3)],2)
g.add(p,uv(5))
for edge in [p[:,0],p[:,-1]]:
 for a,b in zip(edge,edge[1:]):g.tube(a,b,.017,uv(6),n=6)
for x in [-1.45,0,1.45]:
 w=.45*(1-abs(x/2.6)**2.3)
 g.box([x,.16,0],[.11 if x else .036,.018,w],uv(1 if x else 5))
for line in p[6:-6:6]:
 for a,b in zip(line,line[1:]):g.tube(a,b,.009,uv(6),n=5)
save('canoe')
g=Geo()
for i in range(14):
 y=.1+.19*i
 for s in [-1,1]:
  g.tube([s*3,y,-2.45],[s*3,y,2.45],.11,uv(i%2),n=10)
  g.tube([-3.25,y,s*2.2],[3.25,y,s*2.2],.11,uv(i%2),n=10)
for s in [-1,1]:
 for i in range(7):
  x=3-.43*i;g.tube([-x,2.75+.19*i,s*2.2],[x,2.75+.19*i,s*2.2],.115,uv(0),n=8)
 for j in range(34):
  z=-2.72+j*.165;g.tube([0,4.04,z],[s*3.56,2.45,z],.098,uv(3),n=8)
 for x in [-1.7,1.7]:
  g.box([x,1.48,s*2.32],[.72,.56,.05],uv(2));g.box([x,1.48,s*2.38],[.63,.48,.025],uv(4))
  g.box([x,1.48,s*2.41],[.025,.5,.025],uv(1));g.box([x,1.48,s*2.41],[.67,.025,.025],uv(1))
 for z in [-1.6,1.6]:
  g.box([3.05*s,1.42,z],[.09,.49,.42],uv(2));g.box([3.15*s,1.42,z],[.02,.42,.35],uv(4))
g.box([0,1,2.33],[.56,1,.07],uv(2))
for i in range(8):g.box([-.45+i*.128,1,2.41],[.06,.97,.034],uv(1))
g.oval([.36,1,2.49],[.045]*3,uv(10));g.box([0,.08,2.72],[1,.08,.39],uv(0));g.box([1.4,3.55,-1],[.18,.81,.21],uv(13));save('lodge')
