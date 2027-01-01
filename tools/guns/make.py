# Stand-in shotguns, used until real models arrive: Remington 1100 (from the 870), AYA Matador 10 gauge, Browning Citori 20 gauge.
# They borrow the 870's painted surfaces, so nothing new has to be drawn. Run: python3 tools/guns/make.py
import json,struct,gzip,copy,sys,os
import numpy as np
sys.path.insert(0,os.path.dirname(__file__))
from gl import rd,acc
G=os.path.join(os.path.dirname(__file__),'../../assets/guns/')
J,B=rd(G+'r870.glb')
def part(n):
    m=next(m for m in J['meshes'] if m['name']==n)['primitives'][0];a=m['attributes']
    return [acc(J,B,a[k]).copy() for k in('POSITION','NORMAL','TEXCOORD_0','TANGENT')]+[acc(J,B,m['indices']).ravel().astype(np.uint32)]
# patches of the 870's picture: u0,v0,u1,v1
BLUE=(.02,.02,.66,.155);STEEL=(.27,.20,.43,.205);GREY=(.20,.40,.40,.51);SILV=(.50,.47,.70,.525);WOOD=(.03,.235,.36,.31);WOOD2=(.02,.54,.22,.57);RUB=(.71,.02,.735,.12);BLACK=(.376,.25,.386,.262)
def finish(P,N,U,I):
    P,N,U=(np.asarray(a,np.float32) for a in(P,N,U));I=np.asarray(I,np.uint32).reshape(-1,3)
    g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);keep=np.linalg.norm(g,axis=1)>1e-13;I=I[keep];g=g[keep]
    bad=(g*(N[I[:,0]]+N[I[:,1]]+N[I[:,2]])).sum(1)<0;I[bad]=I[bad][:,::-1]
    t=np.tile([1,0,0],(len(P),1)).astype(np.float32);t-=N*(t*N).sum(1,keepdims=True);l=np.linalg.norm(t,axis=1,keepdims=True);t=np.where(l<.05,[0,0,1],t/np.maximum(l,1e-6))
    return [P,N,U,np.hstack([t,np.ones((len(P),1))]).astype(np.float32),I.ravel()]
def join(*L):
    o=0;r=[[],[],[],[],[]]
    for g in L:
        for k in range(4):r[k].append(g[k])
        r[4].append(g[4]+o);o+=len(g[0])
    return [np.concatenate(x) for x in r]
def move(g,d):return [g[0]+np.array(d,np.float32),*g[1:]]
def grid(Q,uv,inside=0):
    # Q: rows along the length, columns around (closed). Normals from the grid itself
    Q=np.asarray(Q,float);n,m,_=Q.shape;du=np.gradient(Q,axis=0);dv=np.roll(Q,-1,1)-np.roll(Q,1,1);N=np.cross(du,dv);c=Q.mean(1,keepdims=True);s=np.sign((N*(Q-c)).sum(2,keepdims=True).sum(1,keepdims=True));N*=np.where(s==0,1,s)*(-1 if inside else 1);N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-12)
    Q=np.concatenate([Q,Q[:,:1]],1);N=np.concatenate([N,N[:,:1]],1);x=Q[:,0,0];ax=(x-x.min())/max(1e-6,np.ptp(x));U=np.zeros((n,m+1,2));U[...,0]=uv[0]+(uv[2]-uv[0])*ax[:,None];V=1-np.abs(np.linspace(0,2,m+1)-1);U[...,1]=uv[1]+(uv[3]-uv[1])*V[None]
    i,j=np.meshgrid(np.arange(n-1),np.arange(m),indexing='ij');a=(i*(m+1)+j).ravel();b=a+m+1;return finish(Q.reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2),np.stack([a,b,a+1,a+1,b,b+1],1))
def cap(R,nx,uv):
    R=np.asarray(R,float);c=R.mean(0);P=np.vstack([c,R,R[:1]]);m=len(R);d=np.ptp(R,0).max() or 1;U=np.stack([(uv[0]+uv[2])/2+(P[:,2]-c[2])/d*(uv[2]-uv[0])*.8,(uv[1]+uv[3])/2+(P[:,1]-c[1])/d*(uv[3]-uv[1])*.8],1)
    return finish(P,np.tile([nx,0,0],(m+2,1)),U,[[0,k+1,k+2] for k in range(m)])
def ring(x,yt,yb,w,e=2.6,m=40,z=0):
    t=np.linspace(0,2*np.pi,m,endpoint=False)+np.pi/2;c,s=np.cos(t),np.sin(t);f=lambda v:np.sign(v)*np.abs(v)**(2/e);return np.stack([np.full(m,x),(yt+yb)/2+(yt-yb)/2*f(s),z+w*f(c)],1)
def loft(S,uv,ends=3,sub=6,**k):
    # S: (x, top, bottom, half width, squareness). Eased between the stations with a monotone cubic
    S=np.array(sorted([(*s,2.6)[:5] for s in S]),float);x=S[:,0];xs=np.unique(np.concatenate([np.linspace(a,b,sub+1) for a,b in zip(x,x[1:])]))
    def pch(y):
        h=np.diff(x);d=np.diff(y)/h;m=np.zeros(len(x));m[0],m[-1]=d[0],d[-1]
        for i in range(1,len(x)-1):
            if d[i-1]*d[i]>0:m[i]=2*d[i-1]*d[i]/(d[i-1]+d[i])
        i=np.clip(np.searchsorted(x,xs,side='right')-1,0,len(x)-2);t=(xs-x[i])/h[i];return (2*t**3-3*t**2+1)*y[i]+(t**3-2*t**2+t)*h[i]*m[i]+(-2*t**3+3*t**2)*y[i+1]+(t**3-t**2)*h[i]*m[i+1]
    C=[pch(S[:,i]) for i in range(1,5)];Q=[ring(a,*q,**k) for a,*q in zip(xs,*C)];L=[grid(Q,uv)]
    if ends&1:L.append(cap(Q[0],-1,uv))
    if ends&2:L.append(cap(Q[-1],1,uv))
    return join(*L)
def tube(x0,x1,r0,r1,rb,y0,y1,z0,z1,uv=BLUE,m=36,chamber=.0):
    t=np.linspace(0,2*np.pi,m,endpoint=False)
    def at(x,r):f=(x-x0)/(x1-x0);return np.stack([np.full(m,x),y0+(y1-y0)*f+r*np.sin(t),z0+(z1-z0)*f+r*np.cos(t)],1)
    # a fast taper out of the chamber, then a long slim one, and a hair of a roll at the muzzle
    prof=[(x0,r0),(x0+.05,r0*.985),(x0+.11,r0-(r0-r1)*.62),(x0+.22,r0-(r0-r1)*.84),((x0+x1)/2,r0-(r0-r1)*.95),(x1-.0012,r1),(x1,r1-.0006)]
    L=[grid([at(x,r) for x,r in prof],uv),grid([at(x1,r1-.0006),at(x1+1e-5,rb)],SILV),grid([at(x1-.06,rb),at(x1,rb)],BLACK,1),cap(at(x1-.06,rb),1,BLACK),grid([at(x0-1e-5,rb+.0012),at(x0,r0)],GREY),grid([at(x0,rb+.0012),at(x0+.06,rb)],STEEL,1),cap(at(x0+.06,rb),-1,BLACK)]
    # the two flat rings face along the barrel
    for k,nx in((1,1),(4,-1)):L[k][1][:]=[nx,0,0]
    L[1]=finish(*L[1][:3],L[1][4]);L[4]=finish(*L[4][:3],L[4][4]);return join(*L)
def box(x0,x1,y0,y1,z0,z1,uv):
    P=[];N=[];U=[];I=[];lo=(x0,y0,z0);hi=(x1,y1,z1)
    for a in range(3):
        for s in(0,1):
            b,c=[k for k in range(3) if k!=a];o=len(P)
            for u,v in((0,0),(1,0),(1,1),(0,1)):
                p=[0,0,0];p[a]=(lo,hi)[s][a];p[b]=(lo,hi)[u][b];p[c]=(lo,hi)[v][c];P.append(p);n=[0,0,0];n[a]=2*s-1;N.append(n);U.append((uv[0]+(uv[2]-uv[0])*(p[0]-x0)/(x1-x0),uv[1]+(uv[3]-uv[1])*v))
            I+=[[o,o+1,o+2],[o,o+2,o+3]]
    return finish(P,N,U,I)
def strap(path,hw,ht,uv,m=12):
    # a rounded band bent along a path in the x-y plane: trigger guard, lever
    P=np.array(path,float);s=np.linspace(0,1,len(P));S=np.linspace(0,1,36);P=np.stack([np.interp(S,s,P[:,0]),np.interp(S,s,P[:,1])],1);hw=np.interp(S,np.linspace(0,1,len(np.atleast_1d(hw))),np.atleast_1d(hw))
    for _ in range(3):P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);n=np.stack([-d[:,1],d[:,0]],1);t=np.linspace(0,2*np.pi,m,endpoint=False);f=lambda v:np.sign(v)*np.abs(v)**.7
    Q=np.array([[(p[0]+q[0]*ht*f(np.sin(a)),p[1]+q[1]*ht*f(np.sin(a)),w*f(np.cos(a))) for a in t] for p,q,w in zip(P,n,hw)]);Q2=grid(Q,uv);c=Q.mean(1);O=Q2[0].reshape(len(P),m+1,3)-c[:,None];N=Q2[1].reshape(len(P),m+1,3);sg=np.sign((O*N).sum((1,2)));N*=np.where(sg==0,1,sg)[:,None,None];return finish(Q2[0],N.reshape(-1,3),Q2[2],Q2[4])
def write(name,nodes,mats):
    # nodes: name -> (origin, [(geometry, material)])
    bins=[];V=[];A=[];M=[];ND=[];off=0
    def put(a,t,target=None):
        nonlocal off
        d=a.tobytes();d+=b'\0'*(-len(d)%4);V.append({'buffer':0,'byteOffset':off,'byteLength':a.nbytes,**({'target':target} if target else{})});bins.append(d);off+=len(d)
        if t is None:return len(V)-1
        o={'bufferView':len(V)-1,'componentType':5126 if a.dtype==np.float32 else 5125 if a.dtype==np.uint32 else 5123,'count':a.size if t=='SCALAR' else len(a),'type':t}
        if t=='VEC3':o['min']=a.min(0).tolist();o['max']=a.max(0).tolist()
        A.append(o);return len(A)-1
    for n,(o,gs) in nodes.items():
        kids=[]
        for k,(g,mt) in enumerate(gs):
            g=[np.asarray(g[0],np.float32)-np.array(o,np.float32),*g[1:]];ix=g[4].astype(np.uint16 if len(g[0])<65536 else np.uint32)
            pr={'attributes':{'POSITION':put(g[0],'VEC3',34962),'NORMAL':put(g[1].astype(np.float32),'VEC3',34962),'TEXCOORD_0':put(g[2].astype(np.float32),'VEC2',34962),'TANGENT':put(g[3].astype(np.float32),'VEC4',34962)},'indices':put(ix,'SCALAR',34963),'material':mt};M.append({'name':n+('_%d'%k if k else ''),'primitives':[pr]});kids.append(len(M)-1)
        ND.append({'name':n,'translation':[float(x) for x in o],'mesh':kids[0]})
    im=[]
    for i in J['images']:
        v=J['bufferViews'][i['bufferView']];im.append({'bufferView':put(np.frombuffer(B,np.uint8,v['byteLength'],v.get('byteOffset',0)),None),'mimeType':'image/webp'})
    base=J['materials'][0];mt=[]
    for n,f in mats:
        q=copy.deepcopy(base);q['name']=n;q['pbrMetallicRoughness']['baseColorFactor']=[*f[:3],1];q['pbrMetallicRoughness']['roughnessFactor']=f[3];mt.append(q)
    kid={c for x in ND for c in x.get('children',[])}
    j={'asset':{'version':'2.0','generator':'tools/guns/make.py'},'scene':0,'scenes':[{'nodes':[i for i in range(len(ND)) if i not in kid]}],'nodes':ND,'meshes':M,'accessors':A,'bufferViews':V,'materials':mt,'images':im,'textures':J['textures'],'samplers':J.get('samplers',[]),'extensionsUsed':['EXT_texture_webp'],'buffers':[{'byteLength':off}]}
    if not j['samplers']:del j['samplers']
    s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4);b=b''.join(bins);d=b'glTF'+struct.pack('<II',2,28+len(s)+len(b))+struct.pack('<I',len(s))+b'JSON'+s+struct.pack('<I',len(b))+b'BIN\0'+b
    open(G+name+'.glb','wb').write(gzip.compress(d,9,mtime=0));print(name,len(d)//1024,'KB',sum(len(g[4])//3 for _,gs in nodes.values() for g,_ in gs),'triangles')
def rib(x0,x1,y0,y1,top0,top1,w,posts,uv=GREY):
    # a raised rib: a thin flat strip on little posts. y = its underside, top = how thick
    n=40;L=[];X=np.linspace(x0,x1,n);f=(X-x0)/(x1-x0);yb=y0+(y1-y0)*f;Q=[ring(x,y+top0,y,w*(1-.12*k),7,16) for x,y,k in zip(X,yb,f)];L+=[grid(Q,uv),cap(Q[0],-1,uv),cap(Q[-1],1,uv)]
    for i in range(posts):
        k=(i+.5)/posts;x=x0+(x1-x0)*k;y=y0+(y1-y0)*k;L.append(box(x-.006,x+.006,y-top1,y+.0004,-w*.45,w*.45,BLUE))
    return join(*L)
def bead(x,y,r,uv):
    t=np.linspace(0,np.pi,9);Q=[[(x-np.cos(a)*r,y+np.sin(a)*r*np.sin(b),np.sin(a)*r*np.cos(b)) for b in np.linspace(0,2*np.pi,14,endpoint=False)] for a in t];return grid(Q,uv)
META=json.load(open(G+'guns.json'))
def meta(i,**p):META[i]={'id':i,'pts':{k:([round(float(x),4) for x in v]) for k,v in p.items()}}
MAT=[('steel',(1,1,1,1)),('wood',(.82,.74,.68,.72)),('bright',(1.55,1.5,1.42,.9)),('bead',(3.2,3.2,3.1,.8))]

# ---- Remington 1100: the 870's receiver and stock, a 28 inch ribbed barrel, a fixed fore-end, and a handle on the bolt
def r1100():
    n={};D=.7112-.6604
    bar=part('barrel');q=bar[0];q[:,0]+=np.clip((q[:,0]-.36)/.2,0,1)*D
    L=.7112;rb=rib(.004,L-.004,.0158,.0128,.0021,.0035,.0040,13);n['barrel']=((0,0,0),[(join(bar,rb),0)])
    n['receiver']=((0,0,0),[(part('receiver'),0)]);n['stock']=((0,0,0),[(part('stock'),1)])
    fe=part('pump');x=fe[0][:,0];
    # the pump's action bars stay hidden inside; the wood is drawn back to meet the receiver and filled out
    lo,hi=x.min(),x.max();wd=loft([(.003,-.0035,-.0475,.0185,3),(.02,-.003,-.0495,.0208,2.8),(.07,-.003,-.0515,.0222,2.7),(.16,-.003,-.0515,.0222,2.7),(.24,-.0035,-.050,.0212,2.7),(.272,-.006,-.047,.0190,2.5),(.280,-.011,-.042,.0150,2.3)],WOOD)
    n['forend']=((0,0,0),[(wd,1)]);n['tube']=((0,0,0),[(part('tube'),0)])
    b=part('bolt');hd=join(box(-.066,-.055,-.0015,.0045,.014,.026,SILV),loft([(-.0675,.0065,-.0035,.0035),(-.0605,.0072,-.0042,.0045),(-.0535,.0065,-.0035,.0035)],SILV,z=.0275));n['bolt']=((0,0,0),[(join(b,hd),2)])
    n['trigger']=((-.147,-.0425,0),[(move(part('trigger'),(-.147,-.0425,0)),0)])
    yt=.0128+.0021;n['sight_front']=((0,0,0),[(bead(L-.008,yt+.0005,.0017,SILV),3)])
    write('r1100',n,MAT);p=META['r870']['pts'];meta('r1100',**{**p,'muzzle':[L,0,0],'eject':p['eject'],'gripL':[.165,-.0345,0],'front':[L-.008,yt+.0016,0],'rear':[-.1,.0222,0]})
S=.075 # the 870's stock moved up to a shorter action
def furn():return move(part('stock'),(S,0,0))
def trig(x,y=-.0425):return move(part('trigger'),(x,y,0))
def guard(y):return strap([(-.022,y+.004),(-.026,y-.014),(-.034,y-.030),(-.060,y-.0345),(-.086,y-.030),(-.096,y-.012),(-.104,y+.001),(-.140,-.049),(-.150,-.054)],[.0055,.0058,.006,.006,.006,.0055,.005,.0045],.0013,GREY)
def lever(T):
    # follows the slope of the action: T = (x, height of the steel) from the back forward
    x,y=zip(*T);h=lambda v:float(np.interp(v,x,y));a=x[0];st=[(0,.0038),(.010,.0066),(.020,.0044),(.038,.0042),(.050,.0062),(.058,.0040)]
    return loft([(a+d,h(a+d)+.0036,h(a+d)-.003,w) for d,w in st],GREY,m=20)
# ---- AYA Matador: 32 inch barrels side by side, beavertail fore-end, two triggers
def matador():
    L=.8128;n={};H=(.030,-.034,0);rb,ro,rm=.00985,.0152,.0115;d0,d1=.0158,.0121
    bl=[tube(0,L,ro,rm,rb,0,0,s*d0,s*d1) for s in(-1,1)]
    n_=24;X=np.linspace(0,L-.0005,n_);f=X/L;R=np.interp(X,[0,.05,.11,.22,.4,L],[ro,ro*.985,ro-(ro-rm)*.62,ro-(ro-rm)*.84,ro-(ro-rm)*.95,rm]);z=d0+(d1-d0)*f
    # the top rib lies in the valley between the tubes, the bottom one closes the other side
    top=[ring(x,r*.80+.0012,r*.30,.0052,6,16) for x,r in zip(X,R)];bot=[ring(x,-r*.30,-r*.80,.0060,3,16) for x,r in zip(X,R)];uv=GREY
    bl+=[grid(top,uv),cap(top[-1],1,uv),cap(top[0],-1,uv),grid(bot,BLUE),cap(bot[-1],1,BLUE),loft([(.0004,.0122,-.0125,.0095,6),(.055,.0110,-.0120,.0085,6)],STEEL),box(.006,.045,-.030,-.010,-.006,.006,STEEL)]
    n['barrels']=(H,[(join(*bl),0)])
    fe=loft([(.046,-.002,-.0335,.0285,3.0),(.07,-.0015,-.0365,.0305,2.8),(.13,-.0015,-.0385,.0315,2.7),(.21,-.002,-.0370,.0300,2.7),(.262,-.004,-.0325,.0265,2.6),(.285,-.008,-.0265,.0205,2.4),(.292,-.012,-.0215,.0140,2.2)],WOOD);n['forend']=(H,[(fe,1)])
    rc=join(loft([(-.096,-.0005,-.0455,.0165,2.6),(-.080,.0045,-.0455,.0190,2.8),(-.060,.0095,-.0440,.0225,3.0),(-.035,.0140,-.0420,.0262,3.2),(-.016,.0160,-.0405,.0292,3.4),(-.006,.0166,-.0395,.0305,3.6),(-.0004,.0155,-.0390,.0305,3.8)],GREY),loft([(-.003,-.0165,-.0390,.0300,5),(.020,-.0165,-.0385,.0296,5),(.038,-.0168,-.0365,.0285,4.5),(.0455,-.018,-.0330,.0270,3.5)],GREY));n['receiver']=((0,0,0),[(join(rc),2)])
    gd=guard(-.0455);gb=join(gd);n['guard']=((0,0,0),[(gb,0)])
    n['lever']=((-.030,.0125,0),[(lever([(-.088,.0035),(-.080,.0050),(-.060,.0098),(-.035,.0142),(-.016,.0160)]),0)]);n['trigger']=((-.072,-.0425,0),[(trig(-.072),0)]);n['trigger2']=((-.050,-.0425,0),[(trig(-.050),0)]);n['stock']=((0,0,0),[(furn(),1)])
    yt=rm*.80+.0012;n['sight_front']=(H,[(bead(L-.007,yt+.0006,.0019,SILV),3)])
    write('matador',n,MAT);meta('matador',muzzle=[L,0,0],hinge=H,piv_trigger=[-.072,-.0425,0],trigger=[-.075,-.0585,0],butt=[-.467,-.104,0],eject=[.004,.012,0],chamber=[.01,0,0],gripR=[-.141,-.055,0],gripL=[.150,-.0250,0],cheek=[-.225,-.03,0],rear=[-.03,.0192,0],front=[L-.007,yt+.0018,0],scope=[-.03,.030,0])
# ---- Browning Citori: 28 inch barrels one over the other, ventilated rib, bright action
def citori():
    L=.7112;n={};H=(.034,-.030,0);rb,ro,rm=.0079,.0125,.0098;d0,d1=.0131,.0106
    bl=[tube(0,L,ro,rm,rb,s*d0,s*d1,0,0) for s in(1,-1)]
    X=np.linspace(0,L-.0005,20);R=np.interp(X,[0,.05,.11,.22,.36,L],[ro,ro*.985,ro-(ro-rm)*.62,ro-(ro-rm)*.84,ro-(ro-rm)*.95,rm]);sd=[ring(x,.0052,-.0052,r*.62,5,16) for x,r in zip(X,R)];bl+=[grid(sd,BLUE),cap(sd[-1],1,BLUE),loft([(.0004,.0235,-.0250,.0128,5),(.050,.0222,-.0238,.0122,5)],STEEL)]
    y0=d0+ro+.0010;y1=d1+rm+.0032;bl+=[rib(.0005,L-.002,y0,y1,.0019,.0060,.0034,12)]
    n['barrels']=(H,[(join(*bl),0)])
    fe=loft([(.052,-.004,-.0420,.0170,3.0),(.075,-.003,-.0450,.0190,2.8),(.14,-.003,-.0470,.0202,2.7),(.215,-.004,-.0455,.0192,2.6),(.255,-.007,-.0410,.0160,2.4),(.268,-.013,-.0350,.0110,2.2)],WOOD);n['forend']=(H,[(fe,1)])
    rc=join(loft([(-.096,-.0005,-.0465,.0165,2.6),(-.080,.0070,-.0470,.0178,2.8),(-.060,.0155,-.0475,.0186,3.2),(-.035,.0230,-.0478,.0190,3.8),(-.014,.0272,-.0478,.0192,4.4),(-.0004,.0285,-.0475,.0192,5)],SILV),loft([(-.003,-.0265,-.0475,.0190,6),(.030,-.0265,-.0470,.0190,6),(.050,-.0270,-.0440,.0182,4.5)],SILV),box(-.001,.046,-.030,-.002,.0140,.0188,SILV),box(-.001,.046,-.030,-.002,-.0188,-.0140,SILV));n['receiver']=((0,0,0),[(rc,2)])
    n['guard']=((0,0,0),[(guard(-.0468),0)]);n['lever']=((-.040,.0235,0),[(lever([(-.090,.0042),(-.080,.0074),(-.060,.0158),(-.035,.0232),(-.014,.0272)]),0)]);n['trigger']=((-.072,-.0425,0),[(trig(-.072),2)]);n['stock']=((0,0,0),[(furn(),1)])
    yt=y1+.0019;n['sight_front']=(H,[(bead(L-.007,yt+.0005,.0017,SILV),3)])
    write('citori',n,MAT);meta('citori',muzzle=[L,0,0],hinge=H,piv_trigger=[-.072,-.0425,0],trigger=[-.075,-.0585,0],butt=[-.467,-.104,0],eject=[.004,.020,0],chamber=[.01,0,0],gripR=[-.141,-.055,0],gripL=[.145,-.0325,0],cheek=[-.225,-.03,0],rear=[-.02,y0+.0030,0],front=[L-.007,yt+.0016,0],scope=[-.03,.042,0])
r1100();matador();citori()
k=json.dumps(META,separators=(',',':'));open(G+'guns.json','w').write(k)
