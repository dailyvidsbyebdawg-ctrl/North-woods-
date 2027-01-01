"""Stanley • build the three sporting models from the shared North Woods geometry."""
from pathlib import Path
from PIL import Image
import io
from scipy.ndimage import gaussian_filter
source=Path(__file__).resolve().parents[1]/'guns/make.py'
# Reuse the project's lofts, parts and GLB writer without running the old batch.
lib={'__file__':str(source)}
exec(compile(source.read_text().split('\nr1100();')[0],str(source),'exec'),lib)
globals().update({k:v for k,v in lib.items() if not k.startswith('_')})
export=write

def paint(name):
    rng=np.random.default_rng(172)
    y,x=np.mgrid[0:2048,0:2048].astype('f')/2048
    def noise(s):
        a=rng.normal(size=(2048,2048)).astype('f')
        a=gaussian_filter(a,s) if np.max(s)<10 else np.asarray(Image.fromarray(a[::max(1,int(np.min(s))),::int(np.max(s))]).resize((2048,2048),Image.Resampling.BICUBIC))
        return a/a.std()
    # Two walnut panels with ribbon grain, pores and bordered diamond checkering.
    t=(y*4)%1
    f=t+.07*np.sin(8*x+4*t)+.017*noise((15,105))+.002*noise((3,18))
    grain=1+.13*noise((6,72))+.08*np.sin(f*138)+.05*np.sin(f*520)+.05*noise((.6,5))+.08*noise(0)
    panel=np.where(y<.25,abs(x-.76)/.155+abs(t-.49)/.36,(abs(x-.48)/.365)**3+abs(t-.49)/.33)
    check=np.minimum(abs(np.sin(320*x+53*t)),abs(np.sin(320*x-53*t)))
    h=np.where(panel<1,check*2,np.where(abs(panel-1.06)<.025,-1,0))+.18*grain
    rgb=grain[...,None]*np.array({'r1100':[132,69,34],'matador':[119,62,31],'citori':[143,79,40]}[name],dtype='f')
    rgb*=np.where(panel<1,.61+.32*check,np.where(abs(panel-1.06)<.025,.43,1))[...,None]
    mr=np.zeros_like(rgb);mr[:,:,1]=np.where(panel<1,128,80 if name=='r1100' else 108)
    for k,c in enumerate([[54,66,79],[173,176,175],[211,157,61],[29,27,25]]):
        i=slice(1024+256*k,1280+256*k)
        rgb[i]=np.array(c)+(noise((.7,16))[i]*3+noise(0)[i]*2)[...,None]
        h[i]=noise((.6,12))[i]*.038
        mr[i,:,1:]=[76 if k!=3 else 195,245 if k!=3 else 0]
    if name=='matador':
        i=slice(1280,1536)
        a=noise(16)[i]+.36*noise(5)[i]+.09*noise(1)[i]
        for k,c in enumerate(zip([57,65,83],[80,96,121],[147,126,101],[181,167,134],[113,102,98])):
            rgb[i,:,k]=np.interp(a,[-1.5,-.45,.12,.58,1.3],c)
    gy,gx=np.gradient(h)
    n=np.stack([-gx,gy,np.ones_like(h)],2);n/=np.linalg.norm(n,axis=2,keepdims=True)
    buf=b''
    for im,size in zip([rgb,127.5+127.5*n,mr],[2048,1024,1024]):
        out=io.BytesIO()
        Image.fromarray(np.uint8(np.clip(im,0,255))).resize((size,size),Image.Resampling.LANCZOS).save(out,'WEBP',quality=88)
        lib['J']['bufferViews'][J['images'][len(paint.ids)]['bufferView']]={'byteOffset':len(buf),'byteLength':len(out.getvalue())}
        paint.ids.append(size);buf+=out.getvalue()
    return buf

def surface(g,k):
    p=g[0];x,y,z=p.T
    u=(x-x.min())/max(np.ptp(x),1e-6)
    if k<2:
        # Unwrap the sides using the local height of the stock.
        b=np.round(u*55).astype(int)
        lo=np.full(56,1.);hi=-lo.copy()
        np.minimum.at(lo,b,y);np.maximum.at(hi,b,y)
        v=(y-lo[b])/np.maximum(hi[b]-lo[b],.0001)
        g[2]=np.c_[.01+.98*u,.01+.25*k+.23*v]
    else:g[2]=np.c_[.01+.98*u,.51+.125*(k-2)+.10*(y-y.min())/max(np.ptp(y),1e-5)]
    return g

def pin(x,y,z,r,length,k,axis=2):
    # Rounded rims, pivot caps and recessed screw heads.
    a=loft([(u,r*f,-r*f,r*f,2) for u,f in [(0,.86),(.12*length,1),(.84*length,1),(length,.82)]],GREY,m=26,sub=3)
    if axis==2:
        for i in [0,1,3]:a[i][:,:3]=a[i][:,[2,1,0]]*[-1,1,1]
    return surface(move(a,(x,y,z)),k)

def model(name,nodes,mats):
    single=name=='r1100';aya=name=='matador'
    extra=[]
    for key,(o,gs) in list(nodes.items()):
        g=gs[0][0];p=g[0]
        if key=='stock':
            target={'r1100':.50165,'citori':.4318,'matador':.4676}[name]
            p[:,0]+=np.clip((-p[:,0]-.21)/(-p[:,0].min()-.21),0,1)*(-p[:,0].min()-target)
        k={'stock':0,'forend':1,'receiver':3 if aya else 2,'bolt':3,'trigger':4 if name=='citori' else 2,'sight_front':4}.get(key,2)
        surface(g,k)
        if key=='stock':
            g[2][p[:,0]<-target+.011,1]=.94
        if key in ('forend','sight_front'):o=(0,0,0)
        nodes[key]=(o,[(g,0)])
    rc=nodes['receiver'][1][0][0]
    if single:
        # Cut away the solid floor below the bolt and line the loading recess.
        idx=rc[4].reshape(-1,3);q=rc[0][idx]
        cut=(q[:,:,1].max(1)<-.040)&(q[:,:,1].min(1)>-.043)&(q[:,:,0].max(1)>-.01)&(np.ptp(q[:,:,2],axis=1)>.016)
        print('floor',cut.sum());rc[4]=idx[~cut].ravel()
        for s in (-1,1):
            a,b=sorted((s*.0107,s*.015))
            extra.append(surface(box(-.17,0,-.042,-.036,a,b,GREY),2))
        for a,b in [(-.17,-.102),(-.009,0)]:extra.append(surface(box(a,b,-.042,-.036,-.011,.011,GREY),2))
        extra.append(surface(box(-.103,-.008,-.031,-.030,-.014,.014,BLACK),5))
        flap=loft([(-.102,-.034,-.037,.007,4),(-.089,-.035,-.039,.009,4),(-.034,-.037,-.040,.009,4),(-.013,-.034,-.037,.007,4)],SILV,m=36)
        nodes['carrier']=((-.099,-.036,0),[(surface(flap,3),0)])
        for x in (-.155,-.117):
            extra.append(pin(x,-.026,-.0183,.0026,.0366,2))
    else:
        extra.append(nodes.pop('guard')[1][0][0])
        x,y,_=nodes['barrels'][0];z=.0289 if aya else .019
        for s in (-1,1):
            for r,d,k in [(.006,0,2),(.0049,.00045,3),(.002,.00075,2)]:
                extra.append(pin(x,y+.002,s*(z+d)-.0005,r,.001,k))
            extra.append(pin(-.0006,0 if aya else s*.0131,s*.0158 if aya else 0,.0032,.0005,2,0))
        # Sliding tang safety, with fine transverse grip ridges.
        extra.append(surface(loft([(-.116,.0005,-.009,.002),(-.111,.002,-.008,.004),(-.099,.003,-.005,.004),(-.095,.002,-.005,.003)],GREY,m=24),2))
        for i in range(8):
            extra.append(pin(-.111+.00155*i,.002+.00012*i,-.0035,.00036,.007,2))
    nodes['receiver']=((0,0,0),[(join(rc,*extra),0)])
    saved=lib['B'];paint.ids=[];lib['J']=copy.deepcopy(J);lib['B']=paint(name)
    export(name,nodes,[(name,(1,1,1,1))])
    lib['B']=saved;lib['J']=J

lib['write']=model
for build in (r1100,matador,citori):build()
# Align rack and sling references with the new butt pads.
path=Path(G)/'guns.json'
data=json.loads(path.read_text())
for key,x in [('r1100',-.50165),('citori',-.4318)]:
    data[key]['pts']['butt'][0]=x
path.write_text(json.dumps(data,separators=(',',':')))
