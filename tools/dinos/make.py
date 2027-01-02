"""python tools/dinos/make.py [id ...] writes assets/animals/<File>_{high,distance,far}.glb and body_<id>.bin"""
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from species import *
import inside
OUT=os.path.join(os.path.dirname(__file__),'../../assets/animals')
def painter(D):
 pal=D['pal'];s0=D['scale'];ax=D['prims'][0];C=A;big=D['size']
 def paint(kind,p,n,tx,seeds,V):
  u=p/big
  if kind=='Cornea':
   c=np.zeros_like(p);zc=p[:,2]>0
   for z in(True,False):
    m=zc==z
    if not m.any():continue
    q=p[m];o=(q.min(0)+q.max(0))/2;r=np.ptp(q[:,0])/2;d=np.hypot(q[:,0]-o[0],q[:,1]-o[1])/r;sl=np.hypot((q[:,0]-o[0])*(2.6 if D.get('biped') else 1.3),(q[:,1]-o[1])*.8)/r;ir=C([.72,.46,.10]) if D['id'] in('trex','utahraptor','dilophosaurus','compy') else C([.42,.25,.10]);col=ir*(.55+.6*noise(q/r*9,3))[:,None];col[sl<.42]=.012;col[d>.66]=C([.05,.035,.025]);c[m]=col
   return c,np.zeros(len(p))
  if kind=='Keratin':
   g=fbm(p/big*220,5);tooth=(p[:,1]>big*.16) if D['id'] not in('triceratops','parasaur','stegosaurus','ankylosaurus') else np.zeros(len(p),bool);tooth&=p[:,0]<D['J']['Neck'][0];a=np.where(tooth[:,None],C([.80,.73,.57]),C([.12,.095,.075]));return a*(.72+.5*g)[:,None],g*s0*.05
  if kind=='Feathers':
   w=fbm(p*C([30,30,8])/big*5.5,4,2);g=noise(p/big*26,8);a=C(pal['back'])*.9;b=C(pal['belly'])*.75;bar=ss(.52,.60,np.sin((np.linalg.norm(p-C([-.8,1.2,0])*[1,1,0],axis=1))*26)*.5+.5);return(a*(1-bar[:,None])+b*bar[:,None])*(.7+.5*w)[:,None]*(.8+.35*g)[:,None],w*s0*.15
  if kind=='Trophy':
   g=fbm(p/big*90,6);h=fbm(p/big*C([300,60,300]),7)
   t=pal.get('trophy')
   if t:
    if D['id']=='stegosaurus':top=np.interp(p[:,0],[-2.45,-2.05,-1.6,-1.0,-.3,.45,1.15,1.9,2.7,3.5],[1.36,1.52,1.81,2.25,2.63,2.78,2.66,2.36,1.99,1.72]);k=ss(.05,.65,p[:,1]-top+.25*(g-.5));sp=p[:,0]>3.3
    elif D['id']=='dilophosaurus':k=ss(2.12,2.32,p[:,1]+.1*(g-.5));sp=p[:,0]>90
    else:k=ss(.35,.7,g);sp=p[:,0]>90
    a=C(t[0])*(1-k[:,None])+C(t[1])*k[:,None];a[sp]=C([.62,.54,.40]);vein=ss(.47,.5,fbm(p/big*C([40,16,40]),9))*(1-ss(.5,.53,fbm(p/big*C([40,16,40]),9)));a=a*(1-.28*vein)[:,None]
   else:a=C([.52,.43,.31])*(.7+.5*h)[:,None]
   return a*(.72+.5*g)[:,None],(h*.6+g*.4)*s0*.22
  # hide
  _,i=ax.tree.query(p);ctr=ax.C[i];R=ax.R[i];up=(p[:,1]-ctr[:,1])/np.maximum(R[:,0],R[:,1]);mixv=np.clip(.55*n[:,1]+.45*np.clip(up,-1.2,1.2),-1,1);f=fbm(p/big*9,1);f2=fbm(p/big*34,2)
  back=C(pal['back']);side=C(pal['side']);bel=C(pal['belly']);k=ss(.05,.62,mixv+.45*(f-.5));b=ss(-.05,-.62,mixv+.35*(f-.5));c=side+(back-side)*k[:,None];c=c+(bel-c)*b[:,None]
  fr,am=pal['stripe'];st=np.sin(p[:,0]*fr*2*np.pi+3.2*(fbm(p/big*7,11)-.5)*4+p[:,1]*fr*1.5);band=ss(.10,.62,st+.5*(f2-.5))*am*ss(-.45,.35,mixv);c=c+(C(pal['mark'])-c)*band[:,None]
  sz=max(s0*.62,tx*5.5)
  if D.get('feather'):
   q=p/big;h=fbm(np.stack([q[:,0]*85+q[:,1]*30,q[:,1]*260+q[:,0]*60,q[:,2]*260],1),12,3);tuft=noise(np.stack([q[:,0]*45,q[:,1]*100,q[:,2]*100],1),13);ht=(h*.7+tuft*.5)*s0*.42;cell=h
   leg=p[:,1]<D['J']['RearCannon.L'][1]*.95;face=p[:,0]<D['J']['Head'][0]-.02*big;bare=leg|face;c=c*(.60+.62*h+.22*(tuft-.5))[:,None]
  else:bare=np.ones(len(p),bool)
  if bare.any():
   key=round(sz,5)
   if key not in seeds:
    rg=np.random.default_rng(3);kk=np.floor(V/sz).astype(int);_,ui=np.unique(kk,axis=0,return_index=True);base=V[ui]
    if len(V)<len(ui)*1.6:base=np.vstack([V,V+rg.normal(size=V.shape)*sz*.6]);_,ui=np.unique(np.floor(base/sz).astype(int),axis=0,return_index=True);base=base[ui]
    seeds[key]=(cKDTree(base),rg.random(len(base)))
   T,rn=seeds[key];d,ix=T.query(p[bare],k=2,workers=1);e=(d[:,1]-d[:,0])/sz;dome=ss(0,.34,e);r=rn[ix[:,0]];fold=fbm(p[bare]/big*C([46,20,46]),21);hh=dome*sz*(.13+.10*r)+ss(.42,.5,fold)*(1-ss(.5,.58,fold))*-sz*.32
   cc=c[bare]*(.66+.36*dome)[:,None]*(.86+.28*r)[:,None]
   if D.get('feather'):ht[bare]=hh;c[bare]=cc*.9
   else:ht=hh;c=cc
  else:c=c
  c*=(.80+.40*f2)[:,None]
  J=D['J']
  # mouth line and lips, inside of the mouth, ground dust on the feet
  m=C(D['mouth']);my=np.interp(-p[:,0],-m[:,0],m[:,1]);hd=(p[:,0]<m[0,0]+.01*big)&(p[:,0]>p[:,0].min()+.018*big)&(abs(p[:,1]-my)<.02*big);inn=hd&(n[:,1]*np.sign(my-p[:,1])>.5)&(abs(p[:,2])<.9*np.interp(-p[:,0],-m[:,0],[.022*big,.018*big,.008*big]));c[inn]=C([.42,.14,.12])*(.7+.5*f2[inn])[:,None];lip=hd&~inn&(abs(p[:,1]-my)<.0055*big);c[lip]*=.55
  if 'frill' in pal:
   fm=(p[:,0]>-2.95)&(p[:,0]<-1.3)&(p[:,1]>2.25)&(abs(p[:,2])<1.3)&(n[:,0]<.2);w=ss(.35,.9,np.hypot(p[:,2],(p[:,1]-2.1)))*fm*ss(.38,.55,fbm(p/big*16,31));c=c+(C(pal['frill'])-c)*(.75*w)[:,None]
  if 'crest' in pal:
   w=ss(2.85,3.0,p[:,1]);c=c+(C(pal['crest'])*(.7+.5*f2)[:,None]-c)*(.72*w*ss(-.5,.5,np.sin(p[:,0]*18)))[:,None]
  if 'dome' in pal:w=ss(1.82,1.86,p[:,1]);c=c+(C(pal['dome'])*(.8+.4*f2)[:,None]-c)*w[:,None];ht=ht*(1-.8*w)
  dust=ss(.16,.01,p[:,1]/J['RearLower.L'][1])*(.35+.3*f);c=c+(C([.33,.24,.16])-c)*dust[:,None]
  eye=next(l for k_,l in D['extra'] if k_=='Cornea')[0][0][0].mean(0);q=p*C([1,1,0])+C([0,0,1])*abs(p[:,2:3]);d=np.linalg.norm(q-eye,axis=1);r=np.ptp(next(l for k_,l in D['extra'] if k_=='Cornea')[0][0][0][:,0])/2;c*=(1-.6*ss(2.1,1.1,d/r))[:,None]
  return c,ht
 return paint
def one(id):
 D=ALL[id]();D['J']['Root']=(0,0,0);D['paint']=painter(D);V,F,info=build(D,OUT);P=inside.write(D,V,F,OUT);o=(V.min(0),V.max(0));return id,info,[x.round(2).tolist() for x in o],P
if __name__=='__main__':
 from multiprocessing import Pool
 L=sys.argv[1:] or list(ALL)
 with Pool(min(4,len(L))) as p:
  for r in p.imap_unordered(one,L):print(*r,flush=True)
