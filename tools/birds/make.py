#!/usr/bin/env python3
# Builds the stand-in waterfowl, grouse and dove models: body, folded and open wings, skeleton, painted plumage, and insides fitted from the ptarmigan.
# python3 tools/birds/make.py [id ...]   Needs numpy and pillow. Models that come from Astra replace the .glb files under the same names.
import numpy as np,json,struct,gzip,io,sys,os
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));AN=ROOT+'/assets/animals/';AT=ROOT+'/assets/anat/'
A=np.array;rng=np.random.default_rng(7)
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def cat(T,s):
    # smooth curve through the rows of T at s
    T=A(T,float);n=len(T)-1;s=np.clip(s,0,n);i=np.minimum(s.astype(int),n-1);f=(s-i)[...,None]
    m=np.zeros_like(T);m[1:-1]=(T[2:]-T[:-2])/2;m[0]=T[1]-T[0];m[-1]=T[-1]-T[-2]
    a,b,ma,mb=T[i],T[i+1],m[i],m[i+1];return (2*f**3-3*f**2+1)*a+(f**3-2*f**2+f)*ma+(-2*f**3+3*f**2)*b+(f**3-f**2)*mb
# side view: back line, belly line, half width, from the tail to the forehead
DUCK=[[.205,.198,.205,.166,.020],[.15,.209,.158,.132,.043],[.08,.217,.09,.100,.062],[.0,.221,.01,.083,.071],[-.07,.219,-.07,.085,.071],[-.115,.224,-.145,.110,.062],[-.131,.248,-.184,.165,.046],[-.142,.277,-.190,.224,.031],[-.151,.307,-.194,.266,.0245],[-.159,.338,-.203,.295,.0230],[-.177,.361,-.212,.304,.0250],[-.204,.367,-.221,.307,.0250],[-.229,.351,-.232,.309,.0195],[-.243,.335,-.241,.313,.0125]]
FOWL=[[.150,.185,.150,.160,.020],[.12,.198,.125,.122,.040],[.06,.208,.07,.088,.060],[.0,.212,.005,.074,.066],[-.06,.212,-.065,.082,.064],[-.095,.222,-.118,.118,.053],[-.110,.245,-.142,.168,.040],[-.120,.268,-.150,.212,.0285],[-.127,.290,-.153,.245,.0225],[-.133,.312,-.160,.270,.0205],[-.146,.329,-.168,.280,.0210],[-.166,.333,-.176,.284,.0205],[-.184,.320,-.186,.288,.0155],[-.195,.307,-.194,.292,.0090]]
HX=lambda h:A([int(h[i:i+2],16) for i in(0,2,4)])/255.
# k size, bl/bd/bw body length, depth, width, nk extra neck, nt neck thickness, hd head size, leg leg length, sp half span, ch wing chord, tl tail length, tw tail half width
SP={
 'mallard':dict(f='Mallard',lb=2.7,k=1,sp=.43,ch=.125,tl=.085,tw=.055),
 'blackduck':dict(f='AmericanBlackDuck',lb=2.7,k=1,sp=.43,ch=.125,tl=.085,tw=.055),
 'yellowbill':dict(f='YellowBilledDuck',lb=2.1,k=.96,sp=.42,ch=.12,tl=.08,tw=.052),
 'woodduck':dict(f='WoodDuck',lb=1.5,k=.84,nk=-.006,hd=1.10,sp=.345,ch=.115,tl=.115,tw=.055,bill=.78,crest=1),
 'pintail':dict(f='NorthernPintail',lb=2.2,k=.98,bd=.92,bw=.90,nk=.052,nt=.84,hd=.92,sp=.42,ch=.115,tl=.10,tw=.045,pin=.20),
 'teal':dict(f='GreenWingedTeal',lb=.75,k=.66,nk=-.008,hd=1.14,sp=.28,ch=.085,tl=.055,tw=.038,bill=.92),
 'canada':dict(f='CanadaGoose',lb=9.2,k=1.56,nk=.155,nt=.80,hd=.86,leg=1.16,sp=.80,ch=.215,tl=.135,tw=.085,bill=.80,goose=1),
 'snow':dict(f='SnowGoose',lb=5.6,k=1.33,nk=.075,nt=.86,hd=.94,leg=1.16,sp=.70,ch=.18,tl=.12,tw=.075,bill=.86,goose=1),
 'egyptian':dict(f='EgyptianGoose',lb=4.6,k=1.26,bd=.95,nk=.085,nt=.84,hd=.90,leg=1.75,sp=.68,ch=.185,tl=.125,tw=.075,bill=.80,goose=1),
 'grouse':dict(f='RuffedGrouse',lb=1.3,k=.98,land=1,nk=-.034,nt=1.18,hd=1.06,leg=.95,sp=.27,ch=.135,tl=.150,tw=.095,crest=.7),
 'dove':dict(f='MourningDove',lb=.28,k=.60,land=1,bd=.86,bw=.86,hd=.90,nk=-.030,nt=1.0,leg=.62,sp=.215,ch=.078,tl=.155,tw=.036,slim=1)}
def profile(o):
    T=A(FOWL if o.get('land') else DUCK);k=o['k'];bl,bd,bw=o.get('bl',1),o.get('bd',1),o.get('bw',1);nk=o.get('nk',0);nt=o.get('nt',1);hd=o.get('hd',1);leg=o.get('leg',1)
    c=(T[3,1]+T[3,3])/2;B=T.copy();B[:6,1]=c+(T[:6,1]-c)*bd;B[:6,3]=c+(T[:6,3]-c)*bd;B[:6,4]*=bw;B[:,[0,2]]*=bl
    for i in range(6,14): # neck thickness and head size about their own middles
        m=(B[i,:2]+B[i,2:4])/2;q=lerp(1,nt,min(1,(i-5)/2)) if i<10 else hd;B[i,:2]=m+(B[i,:2]-m)*q;B[i,2:4]=m+(B[i,2:4]-m)*q;B[i,4]*=q
    hc=(T[10,:2]+T[10,2:4])/2
    if hd!=1:
        for i in range(10,14):
            m=(T[i,:2]+T[i,2:4])/2;d=(m-hc)*(hd-1);B[i,:2]+=d;B[i,2:4]+=d
    d=A([-.42,.90])
    for i in range(7,14):
        q=min(1,(i-6)/3.);B[i,:2]+=d*nk*q;B[i,2:4]+=d*nk*q
    B[:,:5]*=k;up=(leg-1)*T[3,3]*k;B[:,[1,3]]+=up;return B
def lerp(a,b,t):return a+(b-a)*t
SI=['Root','Pelvis','Spine','Mid','Chest','Neck','Neck2','Head','Tail','Wing.L','Forearm.L','Hand.L','Fold.L','Thigh.L','Shank.L','Foot.L','Wing.R','Forearm.R','Hand.R','Fold.R','Thigh.R','Shank.R','Foot.R']
PAR={'Pelvis':'Root','Spine':'Pelvis','Mid':'Spine','Chest':'Mid','Neck':'Chest','Neck2':'Neck','Head':'Neck2','Tail':'Pelvis','Wing':'Chest','Forearm':'Wing','Hand':'Forearm','Fold':'Chest','Thigh':'Pelvis','Shank':'Thigh','Foot':'Shank'}
ID={n:i for i,n in enumerate(SI)}
JS=dict(Tail=.5,Pelvis=2.1,Spine=2.7,Mid=3.3,Chest=4.1,Neck=6.1,Neck2=7.9,Head=9.7)
def joints(o,T):
    k=o['k'];J={'Root':A([0,0,0.])}
    for n,s in JS.items():
        q=cat(T,A([s]))[0];c=(q[:2]+q[2:4])/2
        if n in('Pelvis','Spine','Mid','Chest'):c[1]=lerp(q[3],q[1],.62)
        J[n]=A([c[0],c[1],0])
    sh=cat(T,A([4.45]))[0];wy=lerp(sh[3],sh[1],.80)
    hip=cat(T,A([2.95]))[0];ty=lerp(hip[3],hip[1],.30)
    for s,sg in(('L',1),('R',-1)):
        S=o['sp'];J['Wing.'+s]=A([sh[0]-.004*k,wy,sg*sh[4]*.72]);J['Forearm.'+s]=J['Wing.'+s]+A([.012*k,0,sg*S*.24]);J['Hand.'+s]=J['Wing.'+s]+A([-.006*k,0,sg*S*.50]);J['Fold.'+s]=J['Wing.'+s].copy()
        fx=.012*k;J['Thigh.'+s]=A([fx+.012*k,ty,sg*hip[4]*.55]);J['Foot.'+s]=A([fx-.004*k,.016*k,sg*hip[4]*.66]);J['Shank.'+s]=A([fx+.040*k,lerp(.016*k,ty,.52),sg*hip[4]*.62])
    return J
class Mesh:
    def __init__(s):s.P=[];s.U=[];s.W=[];s.J=[];s.I=[];s.n=0
    def add(s,P,U,W,I):
        P=A(P,float).reshape(-1,3);s.P.append(P);s.U.append(A(U,float).reshape(-1,2));j=np.zeros((len(P),4),int);w=np.zeros((len(P),4))
        for q,(name,v) in enumerate(W):j[:,q]=ID[name];w[:,q]=v
        s.J.append(j);s.W.append(w/w.sum(1,keepdims=True));s.I.append(A(I,int).reshape(-1,3)+s.n);s.n+=len(P)
    def done(s):
        P=np.concatenate(s.P);I=np.concatenate(s.I);a,b,c=P[I[:,0]],P[I[:,1]],P[I[:,2]];f=np.cross(b-a,c-a);ok=np.linalg.norm(f,axis=1)>1e-13;I=I[ok];f=f[ok]
        # one normal per place, so seams do not show
        key=np.round(P*2e5).astype(np.int64);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();N=np.zeros((inv.max()+1,3))
        for q in range(3):np.add.at(N,inv[I[:,q]],f)
        N=N[inv];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);return P,N,np.concatenate(s.U),np.concatenate(s.J),np.concatenate(s.W),I
def grid(a,b,flip=0):
    I=[]
    for i in range(a-1):
        for j in range(b-1):
            p=i*b+j;t=[(p,p+b,p+1),(p+1,p+b,p+b+1)];I+=[(x,z,y) for x,y,z in t] if flip else t
    return I
# where each piece sits in the picture, in 1024ths: x0,y0,x1,y1
AT_={'body':(0,0,1024,512),'fold':(0,516,508,716),'armT':(516,516,764,716),'armB':(772,516,1020,716),'priT':(4,724,64,1016),'priB':(72,724,132,1016),'tailT':(140,724,340,924),'tailB':(348,724,548,924),'bill':(556,724,716,824),'leg':(724,724,820,824),'foot':(828,724,1020,884)}
def uv(r,u,v):
    x0,y0,x1,y1=AT_[r];return np.stack([(x0+1.5+np.clip(u,0,1)*(x1-x0-3))/1024,(y0+1.5+np.clip(v,0,1)*(y1-y0-3))/1024],-1)
def surf(T,s,th):
    # th: 0 along the back, 1 along the belly. Returns the point on the left side
    q=cat(T,s);D=q[...,:2];V=q[...,2:4];w=q[...,4];c=np.cos(th*np.pi);e=np.sin(th*np.pi);mid=(D+V)/2;h=(D-V)/2
    full=1+.10*np.sin(th*np.pi)**2*ss(5.6,3,s)*(c<0);xy=mid+h*c[...,None];return np.stack([xy[...,0],xy[...,1],w*np.abs(e)**.92*full],-1)
def wbody(s):
    W=[];names=['Tail','Pelvis','Spine','Mid','Chest','Neck','Neck2','Head'];js=[.9,2.1,2.7,3.3,4.1,6.1,7.9,9.5];soft=[.8,.5,.4,.4,.5,1.0,.9,.7]
    up=[np.ones_like(s)]+[ss(js[i]-soft[i],js[i]+soft[i],s) for i in range(1,8)];w=np.stack([up[i]*(1-up[i+1]) if i<7 else up[i] for i in range(8)],-1)
    for i in range(1,8):w[...,i-1]=up[i-1]*(1-up[i]) if i<8 else 0
    return names,w
def build(o,lod):
    T=profile(o);J=joints(o,T);k=o['k'];M=Mesh();W=Mesh();E=Mesh();n,m={'high':(150,25),'distance':(72,15),'far':(34,8)}[lod]
    # body, both sides share one picture
    s=np.linspace(0,13,n);th=np.linspace(0,1,m);S,H=np.meshgrid(s,th,indexing='ij')
    for sg in(1,-1):
        P=surf(T,S,H);P[...,2]*=sg;nm,w=wbody(S.ravel());top=np.argsort(-w,1)[:,:3];jj=np.zeros((w.shape[0],4),int);ww=np.zeros((w.shape[0],4))
        for q in range(3):jj[:,q]=[ID[nm[i]] for i in top[:,q]];ww[:,q]=np.take_along_axis(w,top[:,q:q+1],1)[:,0]
        M.add(P,uv('body',S/13,H),[('Root',np.ones(w.shape[0]))],grid(n,m,sg<0));M.J[-1]=jj;M.W[-1]=ww/ww.sum(1,keepdims=True)
    # close the ends
    for si,fl in((0,0),(13,1)):
        a=np.linspace(0,1,9);r=surf(T,np.full(9,float(si)),a);l=r.copy();l[:,2]*=-1;ring=np.concatenate([r,l[::-1]]);c=ring.mean(0)
        P=np.concatenate([[c],ring]);I=[(0,i+1,(i+1)%18+1) for i in range(18)];I=[(x,z,y) for x,y,z in I] if fl==0 else I
        M.add(P,uv('body',np.full(19,si/13),np.r_[.5,a,a[::-1]]),[('Tail' if si==0 else 'Head',1)],I)
    # folded wings lie along the sides
    na,nb={'high':(40,13),'distance':(20,8),'far':(10,5)}[lod];a,b=np.meshgrid(np.linspace(0,1,na),np.linspace(0,1,nb),indexing='ij');sf=np.where(a<.62,4.95-(4.95-2.0)*a/.62,2.0-(2.0-.15)*(a-.62)/.38)
    lo=.60*np.interp(a,[0,.08,.3,.6,.85,1],[.72,.95,1,.92,.62,.33]);hi=np.interp(a,[0,.1,.4,.7,1],[.34,.17,.10,.11,.15]);hh=lerp(hi,lo,b);P=surf(T,sf,hh);P2=surf(T,sf+.02,hh);P3=surf(T,sf,hh+.01);N=np.cross(P2-P,P3-P);N/=np.maximum(np.linalg.norm(N,axis=-1,keepdims=True),1e-12);N*=np.sign(N[...,2:3]+1e-9)
    t=.0125*k*np.sin(np.clip(b,0,1)*np.pi)**.5*np.sin(np.clip(a*.95+.05,0,1)*np.pi)**.35-.0025*k;t+=.004*k*ss(.75,1,a);P=P+N*t[...,None];P[...,1]+=ss(.72,1,a)*.008*k;P[...,0]+=ss(.8,1,a)*o['k']*(.018 if not o.get('land') else 0)
    for sg,sd in((1,'L'),(-1,'R')):
        Q=P.copy();Q[...,2]*=sg;M.add(Q,uv('fold',a,b),[('Fold.'+sd,1)],grid(na,nb,sg>0))
    # tail: a fan, with the pintail's long middle feathers
    nr,nt={'high':(7,15),'distance':(5,9),'far':(3,5)}[lod];r,c=np.meshgrid(np.linspace(0,1,nr),np.linspace(-1,1,nt),indexing='ij');q=cat(T,A([1.25]))[0];x0,y0=q[0],lerp(q[1],q[3],.30);tl,tw=o['tl']+cat(T,A([.3]))[0][0]-q[0],o['tw'];round_=1-(.10 if o.get('land') and not o.get('slim') else .30 if not o.get('slim') else .62)*np.abs(c)**1.5;L=tl*round_
    for top in(1,0):
        P=np.stack([x0+r*L*(1-.25*c*c*(0 if o.get('slim') else 1)),y0-r*tl*(.10 if not o.get('land') else .22)+(.0022*k if top else -.0022*k)*(1-r*.7)-np.abs(c)*.006*k*r,c*lerp(q[4]*.62,tw,r**.8)],-1);M.add(P,uv('tailT' if top else 'tailB',c*.5+.5,r),[('Tail',1)],grid(nr,nt,1-top))
    if o.get('pin'):
        for z in(-.004,.004):
            r=np.linspace(0,1,8);wd=.0055*(1-r**2*.85);P=[[x0+.02+u*o['pin'],y0-u*o['pin']*.10+h,z+d*w_] for u,w_ in zip(r,wd) for d,h in((-1,0),(0,.0025),(1,0))];M.add(P,uv('tailT',np.tile([.47,.5,.53],8),np.repeat(.5+r*.5,3)),[('Tail',1)],grid(8,3,0));M.add(A(P)-[0,.0015,0],uv('tailB',np.tile([.47,.5,.53],8),np.repeat(.5+r*.5,3)),[('Tail',1)],grid(8,3,1))
    # bill
    h=cat(T,A([12.7]))[0];c0=(h[:2]+h[2:4])/2;bs=k*o.get('bill',1)*o.get('hd',1)
    if o.get('land'):
        L=(.020 if not o.get('slim') else .030)*bs;rows=[[0,0,.0085,.0075],[.4,.001,.0065,.0055],[.75,-.0015,.004,.0032],[1,-.0055,.0008,.0008]]
        if o.get('slim'):rows=[[0,0,.0062,.0060],[.35,-.0005,.0036,.0036],[.8,-.001,.0032,.0028],[1,-.004,.0007,.0007]]
        rows=[[u*L,y*bs,w*bs,hh*bs] for u,y,w,hh in rows]
    elif o.get('goose'):rows=[[u*.050*bs,y*bs,w*bs,hh*bs] for u,y,w,hh in[[0,.001,.0125,.0150],[.35,-.003,.0115,.0105],[.75,-.0085,.0095,.0065],[.93,-.0115,.0065,.0045],[1,-.0135,.0012,.0016]]]
    else:rows=[[u*.056*bs,y*bs,w*bs,hh*bs] for u,y,w,hh in[[0,.002,.0122,.0150],[.25,-.0025,.0112,.0112],[.55,-.0085,.0124,.0072],[.82,-.0120,.0134,.0052],[.95,-.0135,.0095,.0034],[1,-.0142,.0020,.0012]]]
    nb={'high':13,'distance':7,'far':4}[lod];nc={'high':16,'distance':10,'far':6}[lod];q=cat(rows,np.linspace(0,len(rows)-1,nb));an=np.linspace(0,2*np.pi,nc+1);P=np.stack([np.repeat(c0[0]+.006*k-q[:,0],nc+1),(c0[1]+q[:,1:2]+q[:,3:4]*np.cos(an)).ravel(),(q[:,2:3]*np.sin(an)).ravel()],-1)
    M.add(P,uv('bill',np.repeat(np.linspace(0,1,nb),nc+1),np.tile(np.abs(an/np.pi-1),nb)),[('Head',1)],grid(nb,nc+1,0))
    # legs and feet
    ns={'high':10,'distance':7,'far':4}[lod]
    for sg,sd in((1,'L'),(-1,'R')):
        t,sh,f=J['Thigh.'+sd],J['Shank.'+sd],J['Foot.'+sd];lw=.0052*k*(1.12 if o.get('goose') else .78 if o.get('slim') else 1)
        rows=[(t+[0,.01*k,0],.020*k,'T'),(lerp(t,sh,.45),.017*k,'T'),(lerp(t,sh,.85),.0095*k,'T'),(sh,lw*1.25,'B'),(lerp(sh,f,.3),lw,'S'),(lerp(sh,f,.8),lw,'S'),(f,lw*1.15,'F'),(f-[0,.008*k,0],lw*1.0,'F')]
        an=np.linspace(0,2*np.pi,ns+1);P=[];wt=[]
        for c,r,g in rows:
            for x in an:P.append(c+[np.cos(x)*r,0,np.sin(x)*r]);wt.append({'T':(1,0,0),'B':(.5,.5,0),'S':(0,1,0),'F':(0,.3,.7)}[g])
        wt=A(wt,float);vv=np.repeat([0,.10,.26,.34,.5,.75,.92,1],ns+1);M.add(P,uv('leg',np.tile(an/(2*np.pi),8),vv),[('Thigh.'+sd,wt[:,0]),('Shank.'+sd,wt[:,1]),('Foot.'+sd,wt[:,2])],grid(8,ns+1,0))
        # three toes forward with a web between them on water birds
        R=.050*k*(.88 if o.get('goose') else .74 if o.get('land') else 1)*(.72 if o.get('slim') else 1);web=not o.get('land');ta=[-.52,0,.52];hgt=.0052*k
        if web:
            a=np.linspace(-.52,.52,9);rr=R*(1-.16*np.abs(np.sin(a/.52*np.pi)));up=[f+[.006*k,-f[1]+hgt*1.5,0]]+[A([f[0]-np.cos(x)*r_,hgt*.55,f[2]+np.sin(x)*r_]) for x,r_ in zip(a,rr)];dn=[p-[0,hgt*.5,0] for p in up];U=uv('foot',np.r_[.5,.5+np.sin(a)*rr/R*.9],np.r_[0,np.cos(a)*rr/R]);I=[(0,i+1,i+2) for i in range(8)];M.add(up,U,[('Foot.'+sd,1)],I);M.add(dn,U,[('Foot.'+sd,1)],[(x,z,y) for x,y,z in I])
        for x in ta+[np.pi]:
            L=R*(1 if x!=np.pi else .35);d=A([-np.cos(x),0,np.sin(x)]);sdv=A([d[2],0,-d[0]]);P=[];r0=.0040*k*(.8 if o.get('slim') else 1)
            for u,wd in((0,1),(.5,.85),(.9,.6),(1.05,.12)):
                for z,y in((-1,.15),(0,1),(1,.15),(0,0)):P.append(A([f[0],0,f[2]])+d*L*u+sdv*r0*wd*z+[0,y*hgt*1.7*wd+.0004,0])
            I=[]
            for i in range(3):
                for j in range(4):p=i*4+j;q_=i*4+(j+1)%4;I+=[(p,q_,p+4),(q_,q_+4,p+4)]
            M.add(P,uv('foot',np.tile([.48,.5,.52,.5],4),np.repeat([0,.45,.8,.95],4)),[('Foot.'+sd,1)],I)
    # crest feathers at the back of the head
    if o.get('crest'):
        cr=o['crest'];q=cat(T,A([9.9]))[0];P=[];c=q[:2]
        for u in np.linspace(0,1,6):
            w=.021*k*(1-u**1.6)*(1 if cr>=1 else .55);y=c[1]-.006*k-u*.030*k*cr*(1 if cr>=1 else -.35);x=c[0]-.016*k+u*.050*k*cr
            P+=[[x,y+w*.55,0],[x,y,w*.60],[x,y-w*.9,0],[x,y,-w*.60]]
        I=[]
        for i in range(5):
            for j in range(4):p=i*4+j;q_=i*4+(j+1)%4;I+=[(p,p+4,q_),(q_,p+4,q_+4)]
        M.add(P,uv('body',np.repeat(np.linspace(10.6,9.6,6)/13,4),np.tile([.05,.40,.62,.40],6)),[('Head',1)],I)
    # eyes
    er=.0047*k*o.get('hd',1)*(1.1 if o.get('land') else 1)*(.72 if o.get('goose') else 1);ec=surf(T,A([11.25 if not o.get('land') else 11.1]),A([.36]))[0];eu,ev={'high':(9,12),'distance':(6,8),'far':(4,5)}[lod]
    for sg in(1,-1):
        a,b=np.meshgrid(np.linspace(0,np.pi,eu),np.linspace(0,2*np.pi,ev),indexing='ij');P=np.stack([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)],-1)*er+ec*[1,1,sg]-[0,0,sg*er*.42];E.add(P,np.zeros((eu*ev,2)),[('Head',1)],grid(eu,ev,1))
    # open wings: an arm with secondaries, and ten primaries on the hand
    S,ch=o['sp'],o['ch'];ni,nj={'high':(15,9),'distance':(10,6),'far':(6,4)}[lod]
    for sg,sd in((1,'L'),(-1,'R')):
        w0=J['Wing.'+sd];x,y,z0=w0;u,c=np.meshgrid(np.linspace(-.05,.56,ni),np.linspace(0,1,nj),indexing='ij')
        lead=np.interp(u,[-.05,0,.24,.50,.56],[-.10,-.16,-.06,-.22,-.215])*ch;chord=ch*np.interp(u,[-.05,0,.2,.45,.56],[1.02,1.08,1.05,.96,.86]);camb=ch*.085*np.sin(np.clip(c,0,1)**.7*np.pi);zz=u*S
        for top in(1,0):
            P=np.stack([x+lead+c*chord,y+camb*(1 if top else .25)+.002*k*(top-.5)*(1-c)+u*S*.02,z0+sg*zz],-1);a=(u+.05)/.61
            wr=ss(-.02,.05,u);wf=ss(.17,.31,u);wh=ss(.44,.56,u);wr,wf,wh=wr.ravel(),wf.ravel(),wh.ravel();W.add(P,uv('armT' if top else 'armB',a,c),[('Chest',(1-wr)),('Wing.'+sd,wr*(1-wf)),('Forearm.'+sd,wf*(1-wh)),('Hand.'+sd,wh)],grid(ni,nj,(sg>0)^bool(top)))
        pn=10 if lod!='far' else 6;nq={'high':7,'distance':5,'far':3}[lod]
        for i in range(pn):
            g=i/(pn-1) # 0 next to the arm, 1 the leading primary
            base=A([x+lerp(.34,-.135,g)*ch,y+.01*ch,z0+sg*S*lerp(.50,.535,g)]);an=lerp(1.34,.20,g**.80);L=lerp(ch*.72,S*.478,ss(0,.8,g));d=A([np.sin(an),0,sg*np.cos(an)]);pv=A([-d[2]*sg,0,d[0]*sg])*1.0;wd=ch*lerp(.36,.19,g)*(1.15 if o.get('goose') else 1)*(10/pn)
            for top in(1,0):
                P=[];U=[]
                for q in np.linspace(0,1,nq):
                    ww=wd*(1 if q<.55 else np.sqrt(max(0,1-((q-.55)/.45)**2))*.95+.05)*(.55+.45*min(1,q*4))*(1-(.25 if o.get('goose') and g>.5 else .1)*q)
                    for e_ in(-1,0,1):
                        p=base+d*L*q+pv*ww*e_*.5;p=p+[0,(.0015*k*(1 if top else -1))+(.0035*k*(g-.5)*-1)-e_*.0012*k*0+.012*S*q*q,0];P.append(p);U.append((.5+e_*.5*(1 if 1 else 0),q))
                U=A(U);W.add(P,uv('priT' if top else 'priB',U[:,0],U[:,1]),[('Hand.'+sd,1)],grid(nq,3,(sg>0)^(not top)))
    return T,J,M,W,E
# ---------- plumage
def noise(x,y,seed=0):
    i,j=np.floor(x).astype(np.int64),np.floor(y).astype(np.int64);f,g=x-i,y-j;f=f*f*(3-2*f);g=g*g*(3-2*g)
    h=lambda a,b:((np.sin((a*127.1+b*311.7+seed*74.7)%6283.1853)*43758.5453)%1);return lerp(lerp(h(i,j),h(i+1,j),f),lerp(h(i,j+1),h(i+1,j+1),f),g)
def feather(p,q,L,W,ratio=.5,seed=0):
    # p runs toward the tail, q across. Returns along the feather, across it, its own random number, and how near its rim
    rs=L*ratio;r0=np.floor(p/rs);a=np.ones_like(p);c=np.zeros_like(p);h=np.zeros_like(p);e=np.zeros_like(p);free=np.ones(p.shape,bool);n=int(np.ceil(1/ratio))
    for kk in range(n,-1,-1):
        r=r0-kk;al=(p-r*rs)/L;of=(r%2)*.5;cj=np.floor(q/W+of);ac=(q/W+of-cj-.5)*2;rim=np.where(al<.5,np.abs(ac),np.sqrt(np.clip(((al-.5)/.5),0,9)**2+ac**2));on=free&(al>=0)&(al<=1)&((rim<1.0)|(kk==0))
        a=np.where(on,al,a);c=np.where(on,ac,c);e=np.where(on,np.clip(rim,0,1),e);h=np.where(on,((np.sin(r*12.9898+cj*78.233+seed)*43758.5453)%1),h);free&=~on
    return a,c,h,e
class Paint:
    def __init__(s,o,T):
        s.o=o;s.T=T;s.C=np.zeros((1024,1024,3))+.3;s.H=np.zeros((1024,1024))
    def area(s,r):
        x0,y0,x1,y1=AT_[r];v,u=np.mgrid[y0:y1,x0:x1];return slice(y0,y1),slice(x0,x1),(u+.5-x0)/(x1-x0),(v+.5-y0)/(y1-y0)
mix=lambda a,b,t:a+(b-a)*(t[...,None] if np.ndim(t)==2 else t)
def col(h,sh):return np.broadcast_to(HX(h),sh+(3,)).copy()
def brown(sh,a,c,hsh,e,dark,edge,var=.25,bar=.0):
    # a brown bird's feather: dark middle, pale rim
    m=ss(.62,.92,e);C=mix(col(dark,sh),col(edge,sh),m);C=C*(1-var/2+var*hsh)[...,None]
    if bar:C=mix(C,col(edge,sh),ss(.25,.5,np.sin((a*2.4+np.abs(c)*.9)*6.283))*bar*(1-m))
    return C
def paint(name,o,T):
    P=Paint(o,T);k=o['k'];sl,xs,U,V=P.area('body');S=U*13;sh=S.shape
    s1=np.linspace(0,13,400);q=cat(T,s1);mid=(q[:,:2]+q[:,2:4])/2;arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(mid,axis=0),axis=1))];hc=np.pi*np.sqrt((np.linalg.norm(q[:,:2]-q[:,2:4],axis=1)/2)**2/2+q[:,4]**2/2)
    al=-np.interp(S,s1,arc);ac=V*np.interp(S,s1,hc);ac0=V*hc.max()*.8
    bodyF=feather(al+3,ac0,.030*k,.022*k,.45);smallF=feather(al+3,ac0,.014*k,.012*k,.45,3);a,c,h,e=bodyF;a2,c2,h2,e2=smallF
    hd=ss(6.2,7.6,S);a_,c_,h_,e_=[lerp(x,y,hd) for x,y in zip(bodyF,smallF)]
    n1=noise(al*240/k+50,ac*240/k);n2=noise(al*60/k+50,ac*60/k,4);ver=np.sin(al/k*2600+2.2*np.sin(ac/k*900)+4*n1)*.5+.5 # fine wavy lines
    spk=noise(al*520/k+50,ac*520/k,9)
    def R(a,b,soft=.25):return ss(a-soft,a+soft,S)*(1-ss(b-soft,b+soft,S))
    th=V;C=None;I=np.zeros(sh) # I marks glossy color
    def put(c,m):
        nonlocal C
        C=mix(C,c if np.ndim(c)>1 else col(c,sh),m)
    shade=(.90+.16*h_)[...,None]
    hen=lambda dk,ed,v=.25,b=.0:brown(sh,a_,c_,h_,e_,dk,ed,v,b)
    eye=lambda w=.05:np.exp(-((th-.37)/w)**2)
    if name=='mallard':
        C=mix(col('a9a7a0',sh),col('d3d1c9',sh),ver*.8);put(mix(col('6b6257',sh),col('8d877c',sh),ver),ss(.34,.10,th)*R(1,5.5,.6));put(col('efece4',sh),0*S)
        put(hen('5a2a1a','6e3a26',.2),ss(4.45,5.05,S-.55*np.abs(th-.6)));put('11130f',ss(1.5,1.1,S+(.5-th)*.5));put('e9e7df',ss(.95,.55,S)*ss(.25,.5,th)*0);put('eeece6',R(6.95,7.32,.07)*ss(.02,.07,th))
        g=mix(col('0d3b28',sh),col('1d6b45',sh),n2);g=mix(g,col('1b2f55',sh),.28*noise(al*25/k,ac*25/k,2));put(g,ss(7.27,7.40,S));I=ss(7.3,7.45,S)
    elif name in('blackduck','yellowbill'):
        dk,ed=('2a211a','6b5540') if name=='blackduck' else ('33302c','b9b2a5');C=hen(dk,ed,.25);hdc=mix(col('a98f6b' if name=='blackduck' else '6e695f',sh),col('4a3a28' if name=='blackduck' else '2b2926',sh),ss(.45,.60,np.sin(al/k*1500+3*n1)*.5+.5)*.75);put(hdc,ss(6.6,7.6,S));put('2b2018' if name=='blackduck' else '24211f',ss(10,10.6,S)*ss(.20,.10,th));put('2b2018',ss(9.3,10,S)*eye(.035)*.8*(name=='blackduck'))
    elif name=='woodduck':
        C=mix(col('b99a5e',sh),col('8a6f3e',sh),ver*.7);put('efede6',ss(.62,.72,th)*R(1.6,4.9));put(mix(col('1b3a3a',sh),col('2b2350',sh),n2),ss(.34,.20,th)*ss(5.6,5.0,S));put('15201f',ss(1.5,1.1,S));put('7a2348',R(1.1,1.7,.1)*ss(.35,.5,th));ch=col('5f2030',sh);ch=mix(ch,col('efe9df',sh),((np.abs(c)<.28)&(a>.55)).astype(float)*.95*ss(4.2,5,S));put(ch,ss(4.45,4.75,S-.3*np.abs(th-.5)))
        put('f2f0ea',R(4.35,4.62,.06)*ss(.30,.38,th)*ss(.86,.78,th));put('0d0f0e',R(4.12,4.36,.05)*ss(.30,.38,th)*ss(.86,.78,th));g=mix(col('0f3d33',sh),col('3a1d55',sh),n2);put(g,ss(6.7,7.1,S));put('0b0e12',ss(8.1,8.7,S)*ss(.40,.48,th));I=ss(6.8,7.3,S)*ss(.55,.40,th)
        put('f6f4ef',ss(8.0,8.3,S)*ss(.68,.76,th));put('f6f4ef',R(8.35,8.75,.10)*ss(.42,.5,th));put('f6f4ef',R(10.05,10.45,.10)*ss(.44,.52,th));put('f6f4ef',ss(9.0,9.6,S)*np.exp(-((th-.235-.012*(S-11))/.018)**2));put('f6f4ef',R(8.2,11,.5)*np.exp(-((th-.46+.03*(S-9))/.017)**2)*ss(11.0,10.2,S));put('a5302c',np.exp(-(((S-11.25)/.38)**2+((th-.36)/.055)**2)**2))
    elif name=='pintail':
        C=mix(col('9a9a97',sh),col('d6d5d0',sh),ver*.85);put('f1efe9',ss(3.9,4.5,S)*ss(.33,.42,th));put('f1efe9',ss(.72,.82,th)*ss(1.6,2.0,S));put('12110f',ss(1.35,1.0,S)*ss(.2,.3,th));put('e9dcb9',R(1.25,1.8,.12)*ss(.35,.5,th));b=mix(col('3c2417',sh),col('56382a',sh),n2);put('f1efe9',ss(4.8,5.4,S)*ss(.22,.30,th));put(mix(col('4a4641',sh),col('7f7c76',sh),ver),ss(4.8,5.4,S)*ss(.27,.20,th));put(b,ss(7.9,8.25,S+1.1*(ss(.30,.14,th)*-0+.0)));put(b,ss(6.4,7.9,S)*ss(.20,.12,th));put('f1efe9',R(6,9.35,.35)*np.exp(-((th-.30-.05*(8-S)/2)/.030)**2))
    elif name=='teal':
        C=mix(col('9a9893',sh),col('d2d0ca',sh),ver*.85);put(mix(col('746b60',sh),col('9a9388',sh),ver),ss(.34,.15,th));put('efece3',ss(.74,.84,th)*ss(1.5,2.2,S)*ss(5,4,S));br=col('cdb59b',sh);br=mix(br,col('2a211b',sh),((e2<.38)&(h2>.35)).astype(float)*.9);put(br,ss(4.5,5,S)*ss(.25,.35,th));put('f3f1ec',R(4.15,4.42,.07)*ss(.30,.36,th)*ss(.80,.70,th));put('e2cd96',R(.9,1.45,.1)*R(0,9)*ss(.35,.45,th)*ss(.72,.62,th));put('151310',ss(1.0,.7,S));put('7b3520',ss(6.7,7.1,S));put(mix(col('0f4a35',sh),col('1f7a50',sh),n2),ss(8.1,8.6,S)*ss(11.75,11.45,S)*ss(.335-.0,.30,np.abs(th-.33-.045*(11-S)*.5)*1.55+.14));I=ss(8.2,8.8,S)*R(8.3,11.6)*ss(.3,.2,np.abs(th-.33-.045*(11-S)*.5)*1.55+.14);put('17130f',ss(11.9,12.5,S)*.5)
    elif name=='canada':
        C=hen('5b4a3a','a08c74',.18);put(hen('a89a86','cfc4b2',.12),ss(.42,.62,th)*ss(1.4,2.2,S));put(hen('b9ad9b','d8cfc0',.10),ss(4.6,5.4,S)*ss(.28,.45,th));put('f1eee7',ss(1.9,1.3,S)*ss(.30,.45,th));put('15120f',ss(1.0,.6,S)*ss(.30,.15,th));put('12100f',ss(6.35,6.6,S+.25*(th-.5)));put('f3f0ea',ss(9.25,9.5,S+.9*(th-.62))*ss(10.95,10.65,S+.2*(th-.6))*ss(.40,.46,th))
    elif name=='snow':
        C=col('f1efea',sh)*(.95+.06*h_)[...,None];put('d8b48a',ss(10.6,12.4,S)*.35)
    elif name=='egyptian':
        C=mix(col('b79a77',sh),col('e0cdb0',sh),ver*.6);put(mix(col('7c5a3e',sh),col('9a7654',sh),ver),ss(.36,.18,th));put('d9ccb6',ss(.60,.78,th));put('5a2a1c',np.exp(-(((S-4.9)/.35)**2+((th-.80)/.10)**2)**2)*1);put('c98d4a',ss(1.3,.8,S)*ss(.3,.5,th));put('1a1613',ss(1.1,.7,S)*ss(.3,.2,th));put(mix(col('cdb9a0',sh),col('b59a7c',sh),n1),ss(6.2,7.2,S));put('6b3a24',R(6.9,7.35,.12)*.8);put('5f3222',np.exp(-(((S-11.15)/.62)**2+((th-.37)/.10)**2)**2));put('efe7da',ss(11.6,12.3,S)*.0)
    elif name=='grouse':
        C=hen('5b3f28','b08c62',.3,.45);f=ss(.45,.65,th);b=mix(col('e5d9c2',sh),col('5a4029',sh),ss(.35,.6,a)*ss(.95,.8,a)*.9);put(b,f*ss(1.2,1.8,S)*ss(7,6,S));put(hen('4b3422','b79468',.3,.3),ss(6.6,7.4,S));put('14110f',R(6.5,7.35,.12)*ss(.20,.27,th)*ss(.62,.50,th));put('e2d3b8',ss(8.4,9.2,S)*ss(.66,.76,th));put('dcc9a6',ss(9.6,10.4,S)*np.exp(-((th-.27)/.03)**2)*.8)
    elif name=='dove':
        C=mix(col('8d7c6a',sh),col('a08c77',sh),n2);put('c9a48c',ss(.42,.66,th)*ss(5.4,6.4,S)*0+ss(.40,.62,th)*ss(1.4,2.4,S));put('c99e86',ss(4.8,6.4,S)*ss(.25,.42,th));put('7f8690',ss(9.6,10.6,S)*ss(.30,.18,th));put('bf9a7e',ss(8.6,9.6,S)*ss(.26,.36,th));put('1b1715',np.exp(-(((S-9.7)/.22)**2+((th-.52)/.045)**2)**2));put('b98a93',R(7.3,8.8)*np.exp(-((th-.45)/.10)**2)*.6)
    C=C*shade;C=C*(1-.18*ss(.86,1,e_)*(1-hd*.6)*(0.55 if name in('snow',) else 1))[...,None];C=C*(.94+.12*spk)[...,None]
    P.C[sl,xs]=C;P.H[sl,xs]=(1-a_)*1.0+.18*spk*(1-.0*hd)+.10*np.sin(c_*26)*(1-hd)
    # ---- wings. rows of feathers: coverts, then the long ones
    W={ # covert dark, covert edge, secondaries, speculum, primaries top, under lining, under flight, speculum bars
     'mallard':('7d766c','958e83','6f685f','23408f','4d463f','e4e2dc','a9a6a0','e9e7e1'),'blackduck':('2f251d','64503d','2f251d','3b2f78','2f2820','ebe9e3','96918a',None),'yellowbill':('36322e','a9a294','36322e','1f7a55','38342f','e6e4dd','9a968e','f0eee8'),'woodduck':('223338','3a4a55','23303c','2a4fa0','3a3a40','b9b5ae','77746f',None),'pintail':('84827d','a3a19b','6f6a62','3f6b3c','5a544c','cbc8c1','9c9992','d6a56a'),'teal':('7c756c','958e84','5d564d','1e8a55','544d45','dedbd4','96928b','e6cf9c'),
     'canada':('5b4a3a','9d8a72','4a3c30',None,'2b231d','877c70','6f665c',None),'snow':('efede8','f8f7f4','f1efea',None,'14120f','f4f2ee','dedcd8',None),'egyptian':('f0ede6','fbfaf6','7a4a2c','1e6b4a','15120f','f2efe9','4a4540',None),'grouse':('6a4c31','b5926a','5b432e',None,'4b3a2b','a8967e','857765',None),'dove':('8d7c6a','a08d79','7d7168',None,'4e4744','9097a0','6f747b',None)}[name]
    spc=W[3]
    def fold():
        sl,xs,U,V=P.area('fold');sh=U.shape;L=.29*k;ay=.10*k;a,c,h,e=feather(U*L+1,V*ay,.026*k,.018*k,.45,5);al,cl,hl,el=feather(U*L*.55+1,V*ay*1.6+U*.01,.12*k,.019*k,.35,8)
        long=ss(.30,.38,U+.10*(V-.5));t=V;C=brown(sh,a,c,h,e,W[0],W[1],.2);F=mix(col(W[2],sh),col(W[1],sh),ss(.70,.95,el)*.55)*(.85+.3*hl)[...,None];C=mix(C,F,long);tip=ss(.66,.74,U-.10*(1-t));C=mix(C,mix(col(W[4],sh),col(W[1],sh),ss(.75,.98,el)*.35),tip)
        if spc:
            m=ss(.42,.45,U)*ss(.64,.61,U)*ss(.60,.66,V)*ss(.93,.89,V);C=mix(C,mix(col(spc,sh),col('0c1020',sh),.35*(hl>.5)),m)
            if W[7]:
                for ed in(.405,.655):C=mix(C,col(W[7],sh),ss(.016,.008,np.abs(U-ed))*ss(.58,.64,V)*ss(.95,.90,V))
        if name=='egyptian':C=mix(C,col('6f4a30',sh),ss(.40,.20,V)*ss(.12,.3,U));
        if name=='dove':
            sp_=((h>.72)&(e<.62)&(U>.18)&(U<.72)&(V<.75)).astype(float);C=mix(C,col('17130f',sh),sp_*.9)
        if name=='grouse':C=mix(C,col('d8c6a4',sh),((np.abs(c)<.14)&(a>.4)).astype(float)*.5*(1-tip))
        if name in('mallard','teal','pintail'):C=mix(C,mix(col('8f8a81',sh),col('c5c2ba',sh),np.sin(U*L/k*2600)*.5+.5),ss(.35,.20,V)*ss(.75,.6,U)*.8)
        C=C*(.92+.14*noise(U*300,V*120,3))[...,None]*(1-.28*ss(.90,1,V)-.10*ss(.06,0,V))[...,None];P.C[sl,xs]=C;P.H[sl,xs]=lerp((1-a)*1.0,(1-el)*.5+.3*np.abs(cl),long)+.1*noise(U*420,V*160,6)
    def arm(top):
        sl,xs,U,V=P.area('armT' if top else 'armB');sh=U.shape;L=o['sp']*.61;ch=o['ch'];a,c,h,e=feather(V*ch+1,U*L,.022*k,.017*k,.5,11);al,cl,hl,el=feather(V*0+.5,U*L,1,.016*k,1,12);cov=ss(.50,.44,V)
        ln=col(W[0] if top else W[5],sh);C=brown(sh,a,c,h,e,W[0] if top else W[5],W[1] if top else W[5],.18 if top else .08);F=col(W[2] if top else W[6],sh)*(.88+.24*hl)[...,None];F=F*(1-.35*ss(.10,.0,np.abs(cl))*.6-.20*ss(.86,1,np.abs(cl)))[...,None]
        if top and spc:
            m=ss(.16,.20,U)*ss(.70,.66,U);F=mix(F,col(spc,sh)*(.8+.4*hl)[...,None],m*ss(.50,.56,V)*ss(.90,.86,V))
            if W[7]:F=mix(F,col(W[7],sh),m*np.maximum(ss(.93,.95,V),ss(.53,.51,V)))
        if name=='egyptian' and top:F=mix(F,col('15120f',sh),ss(.68,.72,U))
        C=mix(F,C,cov);C=mix(C,ln*.8,ss(.05,0,V)*.5);P.C[sl,xs]=C*(.94+.12*noise(U*200,V*200,2))[...,None];P.H[sl,xs]=lerp((1-np.abs(cl))*.5,(1-a),cov)
    def pri(top):
        sl,xs,U,V=P.area('priT' if top else 'priB');sh=U.shape;C=col(W[4] if top else W[6],sh);x=(U-.5)*2;C=C*(1.05-.22*ss(-.2,1,x))[...,None]
        if not top and name=='snow':C=mix(col(W[6],sh),col('1a1816',sh),ss(.15,.4,V))
        if not top and name=='egyptian':C=mix(C,col('1a1816',sh),ss(0,.3,V))
        if name=='grouse':C=mix(C,col('cdb894',sh),ss(.2,.6,np.sin(V*50))*ss(0,-.5,x)*.7)
        if name=='mallard' or name=='teal':C=C*(1.08-.2*V)[...,None]
        C=mix(C,col('d8d0c0' if not top or name not in('snow','canada','egyptian') else '4a4540',sh),ss(.10,.03,np.abs(x))*.5*(1-V*.6));C=C*(.95+.1*np.sin((np.abs(x)*9-V*90)))[...,None];P.C[sl,xs]=C;P.H[sl,xs]=ss(.12,0,np.abs(x))+.12*np.sin(np.abs(x)*20-V*160)
    def tail(top):
        sl,xs,U,V=P.area('tailT' if top else 'tailB');sh=U.shape;c=(U-.5)*2;f=np.abs(((U*13)%1)-.5)*2
        b={'mallard':'e6e3dc','blackduck':'352a20','yellowbill':'3a352f','woodduck':'17241f','pintail':'a9a7a2','teal':'857d72','canada':'14110f','snow':'f4f2ee','egyptian':'15120f','grouse':'8a6a48','dove':'8a7a6a'}[name];C=col(b,sh)
        if name=='mallard':C=mix(C,col('8d867b',sh),ss(.5,.1,np.abs(c))*.7);C=mix(C,col('0f110f',sh),ss(.55,.45,V)*ss(.55,.40,np.abs(c)))
        if name=='canada':C=mix(C,col('f1eee7',sh),ss(.34,.30,V)*.0+0*V)
        if name=='grouse':
            C=mix(C,col('3f2c1c',sh),ss(.2,.6,np.sin(V*34+np.sin(U*60)*.5))*.7);C=mix(C,col('14100d',sh),ss(.80,.83,V)*ss(.92,.89,V));C=mix(C,col('b9a68a',sh),ss(.92,.94,V))
        if name=='dove':m=ss(.25,.45,np.abs(c));C=mix(C,col('1c1815',sh),m*ss(.52,.57,V)*ss(.70,.65,V));C=mix(C,col('efeae2',sh),m*ss(.68,.74,V))
        if name=='pintail':C=mix(C,col('15130f',sh),ss(.14,.08,np.abs(c)))
        if not top and name not in('snow','dove','grouse','mallard'):C=C*1.15
        P.C[sl,xs]=np.clip(C*(.80+.25*(1-f**4))[...,None],0,1);P.H[sl,xs]=(1-f**3)*.6
    fold();arm(1);arm(0);pri(1);pri(0);tail(1);tail(0)
    bl={'mallard':('c9b63a','1a1712'),'blackduck':('8f9440','2a2a1c'),'yellowbill':('e8c21c','141210'),'woodduck':('c9413a','efe6da'),'pintail':('7f95a8','14130f'),'teal':('23221f','14130f'),'canada':('141210','0c0b0a'),'snow':('d9808a','c9a9a0'),'egyptian':('d98f94','5a3a34'),'grouse':('4a3c2e','2a231c'),'dove':('26221f','1a1715')}[name]
    sl,xs,U,V=P.area('bill');sh=U.shape;C=col(bl[0],sh);C=mix(C,col(bl[1],sh),ss(.90,.95,U)*(name!='woodduck'))
    if name=='pintail' or name=='yellowbill':C=mix(C,col(bl[1],sh),ss(.25,.12,np.abs(1-V))*ss(.95,.8,U))
    if name=='woodduck':C=mix(C,col('1a1512',sh),ss(.72,.80,U));C=mix(C,col('e8c33a',sh),ss(.10,.04,U));C=mix(C,col('efe6da',sh),ss(.5,.35,1-V)*0)
    if name=='snow':C=mix(C,col('1a1512',sh),ss(.05,.02,np.abs(V-.42))*ss(.1,.3,U))
    C=mix(C,C*.45,np.exp(-(((U-.28)/.05)**2+((V-.72)/.07)**2)));P.C[sl,xs]=C*(.95+.08*noise(U*20,V*20))[...,None]
    lg={'mallard':'d9692a','blackduck':'b5482c','yellowbill':'5a4a3a','woodduck':'b79a3a','pintail':'6f7478','teal':'6a6e70','canada':'1a1715','snow':'c8606c','egyptian':'d88a8c','grouse':'8a7458','dove':'b0484a'}[name]
    thigh={'mallard':'c5c2ba','snow':'f1efea','canada':'cfc4b2','blackduck':'4a3a2a','yellowbill':'5b554c','woodduck':'c9b48a','pintail':'dcdad4','teal':'cfcdc6','egyptian':'d9ccb6','grouse':'c9b593','dove':'bf9f8a'}[name]
    for r in('leg','foot'):
        sl,xs,U,V=P.area(r);sh=U.shape;C=col(lg,sh)*(.86+.22*(np.sin(V*(70 if r=='leg' else 110))>.0)*(.6+.4*np.sin(U*60)))[...,None]
        if r=='leg':C=mix(col(thigh,sh),C,ss(.26 if name!='grouse' else .5,.33 if name!='grouse' else .6,V))
        else:C=C*(1-.18*ss(.06,.0,np.abs(((np.arctan2(U-.5,V+1e-3)/.52)+1.5)%1-.5)))[...,None]
        P.C[sl,xs]=C;P.H[sl,xs]=np.sin(V*120)*.3
    return P
def tobytes(img,q):
    b=io.BytesIO();img.save(b,'JPEG',quality=q,optimize=True,subsampling=0);return b.getvalue()
def pictures(P,lod):
    n={'high':1024,'distance':512,'far':256}[lod];im=Image.fromarray((np.clip(P.C,0,1)*255).astype(np.uint8)).resize((n,n),Image.LANCZOS);o=[tobytes(im,{'high':88,'distance':84,'far':80}[lod])]
    if lod!='far':
        H=P.H;gx=np.gradient(H,axis=1)*1.5;gy=np.gradient(H,axis=0)*1.5;nn=np.stack([-gx,gy,np.ones_like(H)],-1);nn/=np.linalg.norm(nn,axis=-1,keepdims=True);o.append(tobytes(Image.fromarray(((nn*.5+.5)*255).astype(np.uint8)).resize((n,n),Image.LANCZOS),80))
    return o
def gltf(name,o,lod,P,out):
    T,J,M,W,E=build(o,lod);buf=bytearray();views=[];acc=[]
    def view(b,t=None):
        while len(buf)%4:buf.append(0)
        v={'buffer':0,'byteOffset':len(buf),'byteLength':len(b)};
        if t:v['target']=t
        buf.extend(b);views.append(v);return len(views)-1
    def ac(a,ct,ty,t=None,mm=0,norm=0):
        d={'bufferView':view(a.tobytes(),t),'componentType':ct,'count':len(a) if ty!='SCALAR' else a.size,'type':ty}
        if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        if norm:d['normalized']=True
        acc.append(d);return len(acc)-1
    nodes=[]
    for n in SI:
        b,_,sd=n.partition('.');p=PAR.get(b);p=(p+'.'+sd if p and sd and p+'.'+sd in J else p);nodes.append({'name':n,'translation':[float(x) for x in(J[n]-(J[p] if p else 0))],'children':[]})
        if p:nodes[ID[p]]['children'].append(ID[n])
    for n in nodes:
        if not n['children']:del n['children']
    ib=np.tile(np.eye(4,dtype='<f4').reshape(-1),(len(SI),1))
    for i,n in enumerate(SI):ib[i,12:15]=-J[n]
    meshes=[];roots=[0]
    for nm,mm in(('Guard coat',M),('Wings open',W),('Cornea',E)):
        p,nn,u,j,w,I=mm.done();ww=np.round(w*255).astype(int);ww[:,0]+=255-ww.sum(1);at={'POSITION':ac(p.astype('<f4'),5126,'VEC3',34962,1),'NORMAL':ac(nn.astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':ac(u.astype('<f4'),5126,'VEC2',34962),'JOINTS_0':ac(j.astype('u1'),5121,'VEC4',34962),'WEIGHTS_0':ac(ww.astype('u1'),5121,'VEC4',34962,0,1)}
        meshes.append({'name':nm,'primitives':[{'attributes':at,'indices':ac(I.astype('<u2').reshape(-1),5123,'SCALAR',34963),'material':len(meshes)}]});nodes.append({'name':name+' '+nm,'mesh':len(meshes)-1,'skin':0});roots.append(len(nodes)-1)
        if nm=='Guard coat':count=len(p)
    im=[{'mimeType':'image/jpeg','bufferView':view(b)} for b in pictures(P,lod)];tx=[{'source':i,'sampler':0} for i in range(len(im))]
    mat=lambda n,r,f,tex=1:{'name':n,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':r,'baseColorFactor':[*f,1],**({'baseColorTexture':{'index':0}} if tex else {})},**({'normalTexture':{'index':1,'scale':.55}} if tex and len(im)>1 else {})}
    f=[.80]*3 if name not in('snow',) else [.72]*3;mats=[mat('Guard coat',.72,f),mat('Wings open',.78,f),mat('Cornea',.12,[.035,.018,.010] if name!='woodduck' else [.30,.02,.015],0)];
    js={'asset':{'version':'2.0','generator':'tools/birds/make.py'},'scene':0,'scenes':[{'nodes':roots}],'nodes':nodes,'meshes':meshes,'skins':[{'joints':list(range(len(SI))),'skeleton':0,'inverseBindMatrices':ac(ib.astype('<f4'),5126,'MAT4')}],'materials':mats,'images':im,'textures':tx,'samplers':[{'magFilter':9729,'minFilter':9987}],'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':0}]}
    while len(buf)%4:buf.append(0)
    js['buffers'][0]['byteLength']=len(buf);s=json.dumps(js,separators=(',',':')).encode();s+=b' '*(-len(s)%4);d=struct.pack('<4sII',b'glTF',2,20+len(s)+8+len(buf))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf)
    if out:
        with open(out,'wb') as fh:fh.write(gzip.compress(d,9,mtime=0))
    return J,T,M.done()[0],count
# ---------- insides: the ptarmigan's, bent onto the new skeleton
def unz(p):
    d=open(p,'rb').read();return gzip.decompress(d) if d[:2]==b'\x1f\x8b' else d
def warp(src,dst,name,o,T):
    # src and dst are joint positions. Every stretch of the spine and legs has its own frame, and points follow the stretches they are near
    k=o['k'];chain=['Tail','Pelvis','Spine','Mid','Chest','Neck','Neck2','Head'];q=lambda J,s:J[s]
    sb=abs(src['Chest'][0]-src['Pelvis'][0]);db=abs(dst['Chest'][0]-dst['Pelvis'][0]);SX=db/sb;bd=cat(T,A([3.2]))[0];dep=bd[1]-bd[3];SY=dep*.90/.155;SZ=bd[4]*2*.92/.140;hq=cat(T,A([10.8]))[0];hs=(hq[4]*2)/.0345;nq=cat(T,A([7.9]))[0];ns=nq[4]*2/.046
    per=[(SX,SY,SZ)]*4+[(1,ns,ns)]*2+[(hs,hs,hs)]
    segs=[]
    for i in range(7):segs.append((src[chain[i]],src[chain[i+1]],dst[chain[i]],dst[chain[i+1]],per[i][1],per[i][2],i<4))
    hd=src['Head']-src['Neck2'];segs.append((src['Head'],src['Head']+A([-.03,0,0]),dst['Head'],dst['Head']+A([-.03*hs,0,0]),hs,hs,0))
    def frame(sg,P):
        a,b,c,d,sy,sz,body=sg
        if body:return c*A([1,0,1])+A([0,c[1],0])+(P-a)*A([SX,sy,sz]),np.eye(3)
        u=(b-a);L=np.linalg.norm(u);u=u/L;v=(d-c);M_=np.linalg.norm(v);v=v/M_;n1=np.cross(u,[0,0,1.]);n2=np.cross(v,[0,0,1.]);r=P-a;return c+np.outer(r@u,v)*(M_/L if L>0 else 1)+np.outer(r@n1,n2)*sy+np.outer(r[:,2],[0,0,1.])*sz,np.outer(v,u)+np.outer(n2,n1)+np.diag([0,0,1.])
    def dist(sg,P):
        a,b=sg[0],sg[1];u=b-a;t=np.clip(((P-a)@u)/(u@u),0,1);return np.linalg.norm(P-(a+t[:,None]*u),axis=1)
    def legs(s):
        t=['Thigh.','Shank.','Foot.'];o_=[]
        for i in range(2):o_.append((src[t[i]+s],src[t[i+1]+s],dst[t[i]+s],dst[t[i+1]+s],k*.9,k*.9,0))
        f,g=src['Foot.'+s],dst['Foot.'+s];o_.append((f,f+A([-.03,0,0]),g,g+A([-.03*k,0,0]),g[1]/max(f[1],1e-3),k,0));return o_
    def go(P,grp,N=None):
        out=np.zeros_like(P);Nn=np.zeros_like(P) if N is not None else None
        for g in np.unique(grp):
            m=grp==g;p=P[m]
            if g in(1,2):
                s='L' if g==1 else 'R';a,b=src['Wing.'+s],dst['Wing.'+s];out[m]=b+(p-a)*A([SX,SY*.95,SZ*.9])
                if N is not None:Nn[m]=N[m]
                continue
            sg=segs if g==0 else legs('L' if g==3 else 'R');D=np.stack([dist(x,p) for x in sg],-1);lo=D.min(1,keepdims=True);w=np.exp(-((D-lo)/.011)**2*1.0-(D-lo)/.012);w/=w.sum(1,keepdims=True);acc=np.zeros_like(p);an=np.zeros_like(p)
            for i,x in enumerate(sg):
                r,R_=frame(x,p);acc+=w[:,i:i+1]*r
                if N is not None:an+=w[:,i:i+1]*(N[m]@R_.T)
            out[m]=acc
            if N is not None:Nn[m]=an
        return out if N is None else (out,Nn/np.maximum(np.linalg.norm(Nn,axis=1,keepdims=True),1e-9))
    return go
def insides(name,o,J,T):
    d=unz(AN+'body_ptarmigan.bin');n=struct.unpack('<I',d[:4])[0];h=json.loads(d[4:4+n]);b=4+n;v=h['verts'];P=np.frombuffer(d,'<f4',v*3,b).reshape(-1,3).astype(float);w=np.frombuffer(d,'u1',v*4,b+v*12).reshape(-1,4);j=np.frombuffer(d,'u1',v*4,b+v*16).reshape(-1,4);I=d[b+v*20:b+v*20+h['idx']*2]
    g=unz(AN+'WillowPtarmigan_far.glb');gj=json.loads(g[20:20+struct.unpack('<I',g[12:16])[0]]);src={}
    def walk(i,p):
        x=gj['nodes'][i];q=p+A(x.get('translation',[0,0,0]));src[x['name']]=q
        for c in x.get('children',[]):walk(c,q)
    walk(0,A([0,0,0.]));bones=h['joints'];dom=A(bones)[np.take_along_axis(j,w.argmax(1)[:,None],1)[:,0]]
    grp=lambda dom:np.array([1 if x=='Wing.L' else 2 if x=='Wing.R' else 3 if x in('Thigh.L','Shank.L','Foot.L') else 4 if x in('Thigh.R','Shank.R','Foot.R') else 0 for x in dom])
    go=warp(src,J,name,o,T);Q=go(P,grp(dom));mp=A([ID[x] for x in bones],'u1');hh=dict(h);hh['species']=name;hh['anat']=name;hh['lb']=o['lb'];hh['joints']=SI
    hh['heart']=go(A([h['heart']]),A([0]))[0].tolist();hh['hip']=J['Pelvis'][:2].tolist();hh['elbow']=[float(J['Wing.L'][0]),float(J['Wing.L'][1]*.6)];parts=[]
    for p in h['parts']:
        x=dict(p);x['c']=[round(float(z),4) for z in Q[p['v0']:p['v0']+p['vn']].mean(0)];r=np.ptp(Q[p['v0']:p['v0']+p['vn']],axis=0).prod()/max(1e-12,np.ptp(P[p['v0']:p['v0']+p['vn']],axis=0).prod());x['ml']=round(float(p['ml']*r),2);parts.append(x)
    # what runs along the neck or a leg takes its weights from the skin beside it, so that it stays inside however the bird bends
    HP,_,_,HJ,HW,_=build(o,'high')[2].done();HW=np.round(HW*255).astype(int);HW[:,0]+=255-HW.sum(1);HD=A(SI)[np.take_along_axis(HJ,HW.argmax(1)[:,None],1)[:,0]];LG=['Thigh.L','Thigh.R','Shank.L','Shank.R','Foot.L','Foot.R'];NK=['Neck','Neck2']
    belly=HP[~np.isin(HD,LG)][:,1].min()+.012*o['k']
    def ride(Q,dom,w,j,bone):
        w=w.copy();j=j.copy();nx=J['Neck'];hl=np.isin(HD,LG);front=(dom!='Head')&~np.isin(dom,LG)&~np.char.startswith(dom.astype(str),'Wing')&(np.isin(dom,NK)|(Q[:,1]>nx[1]*1.03)&(Q[:,0]<nx[0]*.8))
        for m_,sel in((front,np.where(~hl)[0]),((np.isin(dom,LG)|(Q[:,1]<belly))&~bone,np.where(hl)[0])):
            ve=np.where(m_)[0]
            for v_ in np.array_split(ve,max(1,len(ve)//64)):
                if len(v_):k_=sel[((Q[v_][:,None]-HP[sel][None])**2).sum(-1).argmin(1)];w[v_]=HW[k_];j[v_]=HJ[k_]
        return w.astype('u1'),j.astype('u1')
    bone=np.concatenate([np.full(p['vn'],p['t']=='legbone') for p in h['parts']]);w0,j0=ride(Q,dom,w,mp[j],bone)
    hh['parts']=parts;s=json.dumps(hh,separators=(',',':')).encode();s+=b' '*(-len(s)%4);open(AN+f'body_{name}.bin','wb').write(gzip.compress(struct.pack('<I',len(s))+s+Q.astype('<f4').tobytes()+w0.tobytes()+j0.tobytes()+I,9,mtime=0))
    # the detailed set
    d=unz(AT+'ptarmigan.bin');n=struct.unpack('<I',d[:4])[0];h=json.loads(d[4:4+n]);b=4+n;out=bytearray();L=[]
    def put(x):
        while len(out)%4:out.append(0)
        r=[len(out),len(x)];out.extend(x);return r
    for l in h['layers']:
        v=l['v'];lo,hi=A(l['lo']),A(l['hi']);P=lo+np.frombuffer(d,'<u2',v*3,b+l['P'][0]).reshape(-1,3)/65535*(hi-lo);N=np.frombuffer(d,'i1',v*3,b+l['N'][0]).reshape(-1,3)/127.;w=np.frombuffer(d,'u1',v*4,b+l['W'][0]).reshape(-1,4);j=np.frombuffer(d,'u1',v*4,b+l['J'][0]).reshape(-1,4)
        dom=A(bones)[np.take_along_axis(j,w.argmax(1)[:,None],1)[:,0]];Q_,N_=go(P,grp(dom),N);lo,hi=Q_.min(0),Q_.max(0)
        w,j=ride(Q_,dom,w,mp[j],np.full(v,l['k']=='skeleton'))
        L.append({'k':l['k'],'v':v,'lo':lo.tolist(),'hi':hi.tolist(),'P':put(np.round((Q_-lo)/(hi-lo)*65535).astype('<u2').tobytes()),'N':put(np.round(N_*127).astype('i1').tobytes()),'W':put(w.tobytes()),'J':put(j.tobytes())})
    s=json.dumps({'base':h['base'],'layers':L}).encode();s+=b' '*(-len(s)%4);open(AT+f'{name}.bin','wb').write(gzip.compress(struct.pack('<I',len(s))+s+bytes(out),9,mtime=0));return Q,hh
if __name__=='__main__':
    for name in(sys.argv[1:] or SP):
        o=SP[name];T=profile(o);P=paint(name,o,T)
        for lod in('high','distance','far'):J,T,V,n=gltf(name,o,lod,P,AN+f"{o['f']}_{lod}.glb")
        Q,h=insides(name,o,J,T);b=cat(T,np.linspace(0,13,60));print(json.dumps({'id':name,'file':o['f'],'shoulder':round(float(cat(T,A([4.]))[0][1]),3),'length':round(float(np.ptp(V[:,0])),3),'width':round(float(b[:,4].max()*2),3),'overall':round(float(V[:,1].max()),3),'belly':round(float(b[:,3].min()),3),'verts':n}))
