// Procedural quadruped motion on the kit's skeletons: planted feet, real footfall patterns, feeding, alert, bedding, wounds and falls.
import {clamp,lerp,smooth,damp,TAU} from '../core/util.js';
// off = footfall phase [LF,RF,LH,RH], duty = share of stride on the ground, len = stride (rest-size metres)
const G={deer:{walk:{off:[.27,.77,0,.5],duty:.62,len:1.02,lift:.10,bob:.010,pitch:.012},trot:{off:[.5,0,0,.5],duty:.42,len:1.9,lift:.17,bob:.035,pitch:.015},run:{off:[.52,.62,.02,.10],duty:.24,len:4.4,lift:.26,bob:.20,pitch:.20,flex:.34},v:[1.7,4.6]},
 moose:{walk:{off:[.27,.77,0,.5],duty:.64,len:1.95,lift:.20,bob:.016,pitch:.010},trot:{off:[.5,0,0,.5],duty:.45,len:3.5,lift:.42,bob:.055,pitch:.012},run:{off:[.50,.66,.02,.16],duty:.28,len:5.2,lift:.44,bob:.16,pitch:.09,flex:.14},v:[2.3,9.5]},
 bear:{walk:{off:[.18,.68,0,.5],duty:.62,len:1.0,lift:.08,bob:.014,pitch:.014},trot:{off:[.46,.96,0,.5],duty:.48,len:1.6,lift:.12,bob:.03,pitch:.02},run:{off:[.48,.60,.02,.14],duty:.28,len:2.9,lift:.18,bob:.10,pitch:.17,flex:.36},v:[1.6,3.9]}};
// Everything else borrows a template at its own leg length, with speeds scaled so the stride rate stays natural for its size
const grow=(t,h,v,o={})=>{const g={v};for(const k of['walk','trot','run']){const a=G[t][k];g[k]={...a,len:a.len*h,lift:a.lift*h,bob:a.bob*h,...(o[k]||{})}}return g};
G.kudu=grow('deer',1.47,[2.0,5.6],{run:{len:5.6,bob:.24,lift:.38,off:[.52,.62,.02,.10],duty:.25,pitch:.15,flex:.24}});
G.duiker=grow('deer',.56,[1.25,3.2],{run:{len:3.0,bob:.13,lift:.15,off:[.52,.62,.02,.10],duty:.24,pitch:.22,flex:.36}});
G.buffalo=grow('moose',.80,[1.9,5.2],{run:{off:[.50,.62,.02,.14],duty:.30,len:4.1,lift:.30,bob:.13,pitch:.09,flex:.14}});
{const w={off:[.25,.75,0,.5],duty:.72,len:2.7,lift:.17,bob:.014,pitch:.006},a={off:[.20,.70,0,.5],duty:.55,len:3.9,lift:.24,bob:.030,pitch:.010};G.elephant={walk:w,trot:a,run:{...a,flex:0},v:[2.1,99]}}
G.fox={walk:{off:[.25,.75,0,.5],duty:.60,len:.55,lift:.045,bob:.005,pitch:.010},trot:{off:[.5,0,0,.5],duty:.44,len:.88,lift:.07,bob:.012,pitch:.012},run:{off:[.50,.62,.02,.12],duty:.25,len:1.9,lift:.10,bob:.06,pitch:.20,flex:.40},v:[.95,3.0]};
{const hop=(len,duty,bob,pitch,flex,lift)=>({off:[.50,.56,0,.03],duty,len,lift,bob,pitch,flex,hop:1});G.snowshoe={walk:hop(.34,.50,.012,.11,.12,.03),trot:hop(.85,.34,.040,.17,.20,.05),run:hop(1.9,.24,.085,.20,.28,.07),v:[.75,3.2]};G.scrub={...G.snowshoe,run:hop(2.2,.24,.095,.20,.28,.08)}}
// k size of small offsets, amp longest reach of a step, lie height of the chest when bedded, low body centre, die = how slowly it falls, ear = how far ears fold
const Z={deer:{k:1,amp:.36,lie:.205,yc:.07,hm:1,die:1,ear:1},moose:{k:1.9,amp:.62,lie:.40,yc:.14,hm:1.6,die:1.25,ear:1},bear:{k:1.05,amp:.36,lie:.205,yc:.07,hm:1,die:1,ear:1},kudu:{k:1.47,amp:.46,lie:.31,yc:.10,die:1.15,ear:1},duiker:{k:.56,amp:.20,lie:.115,yc:.04,die:.8,ear:1},buffalo:{k:1.45,amp:.50,lie:.40,yc:.13,die:1.25,ear:1},elephant:{k:2.7,amp:.66,lie:.95,yc:.25,die:1.7,ear:0},fox:{k:.42,amp:.17,lie:.095,yc:.03,die:.7,ear:4},snowshoe:{k:.22,amp:.085,lie:.085,yc:.014,die:.55,ear:9},scrub:{k:.26,amp:.085,lie:.105,yc:.018,die:.55,ear:9}};
// Wildlife expansion: timings borrowed from the nearest relative, resized to each animal's own legs
{const g=(n,t,h,v,o)=>{G[n]=grow(t,h,v,o)},z=(n,t,h,k,o={})=>{const a=Z[t];Z[n]={...a,hm:0,k,amp:a.amp*h,lie:a.lie*h,yc:a.yc*h,...o}};
 g('rhino','buffalo',1.16,[2.0,5.4],{run:{len:4.6,bob:.13,lift:.30,pitch:.07,flex:.10,off:[.50,.62,.02,.14],duty:.32}});z('rhino','buffalo',1.16,1.9,{lie:.50,die:1.45,dip:.05});
 g('coyote','fox',1.38,[1.15,3.7],{run:{flex:.20,pitch:.17}});z('coyote','fox',1.38,.63,{ear:3,dip:.08});g('hog','bear',.80,[1.4,3.6],{trot:{len:1.15,lift:.10,bob:.022,off:[.5,0,0,.5],duty:.44,pitch:.012},run:{len:2.5,bob:.075,pitch:.12,flex:.24,off:[.50,.62,.02,.12],duty:.28,lift:.15}});z('hog','bear',.86,.87,{lie:.20,dip:.10});
 g('axis','deer',1.0,[1.7,4.6],{run:{flex:.13,pitch:.17}});z('axis','deer',1.0,1,{dip:.10});g('pronghorn','deer',.93,[1.7,4.8],{run:{len:5.0,bob:.13,pitch:.12,flex:.13,off:[.52,.62,.02,.10],duty:.21,lift:.24}});z('pronghorn','deer',.93,.93,{dip:.10});
 g('javelina','bear',.47,[.95,2.6],{trot:{len:.72,lift:.055,bob:.012,off:[.5,0,0,.5],duty:.44,pitch:.012},run:{len:1.55,bob:.05,pitch:.14,flex:.26,off:[.50,.62,.02,.12],duty:.27,lift:.09}});z('javelina','bear',.52,.54,{lie:.13,die:.8,dip:.10});
 g('bobcat','fox',1.15,[1.05,3.3]);z('bobcat','fox',1.15,.54,{ear:3});g('jackrabbit','scrub',1.06,[.75,3.2],{run:{flex:.17}});z('jackrabbit','scrub',1.0,.27,{dip:.10})}
G.akmoose=grow('moose',1.05,G.moose.v.map(v=>v*1.05)); Z.akmoose={...Z.moose,hm:0,k:2.02,amp:Z.moose.amp*1.05,lie:Z.moose.lie*1.05,yc:Z.moose.yc*1.05};
G.caribou=grow('axis',1.27,G.axis.v.map(v=>v*1.27)); Z.caribou={...Z.axis,hm:0,k:1.28,amp:Z.axis.amp*1.27,lie:Z.axis.lie*1.27,yc:Z.axis.yc*1.27};
G.dall=grow('pronghorn',0.99,G.pronghorn.v.map(v=>v*0.99)); Z.dall={...Z.pronghorn,hm:0,k:0.95,amp:Z.pronghorn.amp*0.99,lie:Z.pronghorn.lie*0.99,yc:Z.pronghorn.yc*0.99};
G.grizzly=grow('bear',1.19,G.bear.v.map(v=>v*1.19)); Z.grizzly={...Z.bear,hm:0,k:1.29,amp:Z.bear.amp*1.19,lie:Z.bear.lie*1.19,yc:Z.bear.yc*1.19};
G.wolf=grow('coyote',1.27,G.coyote.v.map(v=>v*1.27)); Z.wolf={...Z.coyote,hm:0,k:0.83,amp:Z.coyote.amp*1.27,lie:Z.coyote.lie*1.27,yc:Z.coyote.yc*1.27};
G.arcticfox=grow('fox',0.73,G.fox.v.map(v=>v*0.73)); Z.arcticfox={...Z.fox,hm:0,k:0.31,amp:Z.fox.amp*0.73,lie:Z.fox.lie*0.73,yc:Z.fox.yc*0.73};
G.bison=grow('buffalo',1.12,G.buffalo.v.map(v=>v*1.12)); Z.bison={...Z.buffalo,hm:0,k:1.82,amp:Z.buffalo.amp*1.12,lie:Z.buffalo.lie*1.12,yc:Z.buffalo.yc*1.12};
const LEG=[['Front','L',0],['Front','R',1],['Rear','L',2],['Rear','R',3]],B2={x:0,y:0};
export class Rig{
 constructor(species,scale){this.sp=species;this.g=G[species];this.Z=Z[species];this.sc=scale;this.ph=Math.random();this.mix=0;this.s={neck:0,head:0,yaw:0,tail:0,lie:0,crouch:0,flex:0};this.limp=[0,0,0,0];this.t=Math.random()*99;this.dead=0;this.fallT=0;this.fall=null;this.ear=[0,0];this.gy=[0,0,0,0];this.shake=0;this.sg=[0,0,0,0];this.pend=[0,1,2,3].map(()=>[0,0,0,0]);this.im={p:0,pv:0,r:0,rv:0,f:0,fv:0,d:0,dv:0};this.w={hunch:0,swoon:0,drag:0,plow:0,low:0,tilt:0};this.act=null;this.seed0=Math.random()}
 bind(root){const b=this.b={};root.traverse(o=>{if(o.isBone){b[o.name.replace(/[.]/g,'')]=o;o.rotation.order='YZX'}});if(!this.P){const P=this.P={};const w=(o)=>{let x=0,y=0,z=0;while(o&&o.isBone){x+=o.position.x;y+=o.position.y;z+=o.position.z;o=o.parent}return[x,y,z]};for(const n in b)P[n]=w(b[n]);this.legs=LEG.map(([f,s,i])=>{const U=P[f+'Upper'+s],L=P[f+'Lower'+s],C=P[f+'Cannon'+s],F=P[f+'Foot'+s],v=(a,b)=>[Math.hypot(b[0]-a[0],b[1]-a[1]),Math.atan2(b[1]-a[1],b[0]-a[0])];const[lu,au]=v(U,L),[ll,al]=v(L,C),[lc,ac]=v(C,F);const o=P[f+'Upper'+(s==='L'?'R':'L')];return{f:f==='Front',s,n:f,U,L,C,F,lu,au,ll,al,lc,ac,home:this.Z.hm?U[0]+(f==='Front'?.045:.115)*this.Z.hm:lerp((P[f+'FootL'][0]+P[f+'FootR'][0])/2,U[0],f==='Front'?.45:.10),i}});this.yc=(P.Chest[1]+P.Pelvis[1])/2-this.Z.yc;this.base={};for(const n in b)this.base[n]=[b[n].position.x,b[n].position.y,b[n].position.z]}}
 rot(n,z,y=0,x=0){const o=this.b[n];if(o)o.rotation.set(x,y,z)}
 // want: {v, neck, head, yaw, lie, tail, turn, effort}
 update(dt,want,ground){const b=this.b;if(!b)return;const S=this.s,P=this.P,g=this.g,k=this.Z.k;this.t+=dt;const t=this.t;
  const vm=want.v/this.sc[0];S.neck=damp(S.neck,want.neck||0,want.snap?9:3.2,dt);S.head=damp(S.head,want.head||0,want.snap?9:3.4,dt);S.yaw=damp(S.yaw,clamp(want.yaw||0,-1.5,1.5),want.snap?8:3,dt);S.tail=damp(S.tail,want.tail||0,6,dt);S.lie=damp(S.lie,want.lie||0,1.5,dt);S.turn=damp(S.turn||0,clamp(want.turn||0,-1,1),4,dt);
  const [v1,v2]=g.v;const mt=vm<v1?vm/v1*.999*0+ (vm>.05?0:0):vm<v2?1:2;this.mix=damp(this.mix,mt,5,dt);const i0=Math.min(1,Math.floor(this.mix)),f=clamp(this.mix-i0),A=[g.walk,g.trot,g.run][i0],B=[g.walk,g.trot,g.run][i0+1],q=(a)=>lerp(A[a]||0,B[a]||0,f);
  const len=lerp(A.len,B.len,f)*(this.mix<1?lerp(.72,1,clamp(vm/v1)):1);this.ph=(this.ph+vm/len*dt)%1;const mv=smooth(.02,.35,vm),duty=q('duty'),hop=A.hop;
  const lie=S.lie,D=this.dead;const ph=this.ph*TAU;
  // wounds that shape how it carries itself, eased in and out
  const W=this.w;for(const n in W)W[n]=damp(W[n],want[n]||0,n==='swoon'?2:3.2,dt);const m=this.im,h=Math.min(dt,.05);if(h>0)for(const [x,v,s,c]of[['p','pv',70,9],['r','rv',80,9],['f','fv',60,9],['d','dv',90,11]]){m[v]+=(-s*m[x]-c*m[v])*h;m[x]+=m[v]*h}
  let kickA=0,humpA=0,buck=0;if(this.act){const q=this.act;q.t+=dt;const u=q.t/q.l;if(u>=1)this.act=null;else{const e=Math.sin(Math.PI*Math.min(1,u));if(q.kind==='kick')kickA=e;else if(q.kind==='hump')humpA=e;else buck=e}}
  // which feet are taking weight right now: a bad one lets that corner sink under it
  const lame=[0,1,2,3].map(i=>{const p=((this.ph+lerp(A.off[i],B.off[i],f))%1+1)%1;return this.limp[i]*(p<duty?Math.sin(Math.PI*p/duty):0)}),lf=Math.max(lame[0],lame[1]),lr=Math.max(lame[2],lame[3]),lsd=(lame[0]-lame[1]+lame[2]-lame[3]);
  // trunk
  const run=clamp(this.mix-1),stag=want.stagger||0;const limpS=Math.max(...this.limp);
  const bob=mv*(q('bob')*(this.mix<1.4&&!hop?Math.cos(ph*2+.6):Math.sin(ph+.9)))-mv*.018*k-stag*.05*k*(1+.5*Math.sin(t*5))-(lf+lr)*mv*.045*k-m.d*k-W.low*.06*k-W.swoon*(.05+.025*Math.sin(t*2.6))*k-buck*.16*k+kickA*.05*k;
  const pitch=mv*q('pitch')*(this.mix<1.4&&!hop?Math.sin(ph*2):Math.sin(ph+2.5))+(want.pitch||0)+stag*.03*Math.sin(t*4.1)+mv*(lf-lr)*.055+m.p+kickA*.20+buck*.10+W.swoon*.04*Math.sin(t*1.9)+(W.plow*.58-W.drag*.60)+(this.Z.dip||0)*clamp(S.neck-.3,0,1)*(1-mv)*(1-lie),flex=mv*q('flex')*Math.sin(ph+.55)*(hop?1:run)+m.f+W.hunch*.42+humpA*.62;
  const breath=Math.sin(t*(want.effort?5.5:1.6))*.006*Math.min(1.6,k)*(1+2*(want.effort||0));const drop=lie*(P.FrontUpperL[1]-this.Z.lie)*.98;
  const px=.16*k,py=P.Pelvis[1],cp=Math.cos(pitch),sp=Math.sin(pitch);let x=px+(P.Pelvis[0]-px)*cp,y=py+(P.Pelvis[0]-px)*sp+bob*k-drop+breath*.3+(W.hunch*.05+humpA*.08)*k-(W.drag+W.plow)*.30*P.Pelvis[1];const roll=clamp(m.r+lsd*mv*.05+stag*.045*Math.sin(t*2.3)+W.swoon*.07*Math.sin(t*1.7),-.22,.22);const dg=this.dg||0;
  b.Pelvis.position.set(x,y,0);let a=pitch-flex*.5;this.rot('Pelvis',a,-S.turn*.10,roll);const hip={x,y,a};
  const step=(n,r,yw=0,rx=0)=>{const o=this.base[n];const c=Math.cos(a),s=Math.sin(a);x+=o[0]*c-o[1]*s;y+=o[0]*s+o[1]*c;a+=r;this.rot(n,r,yw,rx)};
  step('Spine',flex*.33+breath,S.turn*.10);step('Mid',flex*.33,S.turn*.12);step('Chest',flex*.34+(S.neck>.6?.05*S.neck:0),S.turn*.12);const sh={x,y,a};
  // neck and head
  const nod=mv*(this.mix<1?.035*Math.sin(ph*2+1):this.mix<1.5?.02*Math.sin(ph*2):-.12*Math.sin(ph+2.5))+mv*(lr-lf)*.14;const nk=S.neck+nod+W.swoon*.55+W.hunch*.30+W.low*.22-W.plow*.35-kickA*.25+humpA*.25,yw=S.yaw+W.tilt*.18+W.swoon*.12*Math.sin(t*1.3);
  step('Neck',nk*.50-a*.35,yw*.32);step('Neck2',nk*.42,yw*.34);step('Head',S.head-a*.25+(want.chew?.02*Math.sin(t*8):0)+W.tilt*.05*Math.sin(t*13)*Math.max(0,Math.sin(t*1.1)),yw*.34,W.tilt*.42);
  if(b.EarL){for(let i=0;i<2;i++){if(Math.random()<dt*.35)this.ear[i]=(Math.random()-.5)*1.5;this.ear[i]=damp(this.ear[i],want.ears??0,2.4,dt)}b.EarL.rotation.set(0,this.ear[0],-.15*this.Z.ear*(this.pin=damp(this.pin||0,want.pin||0,5,dt)));b.EarR.rotation.set(0,this.ear[1],-.15*this.Z.ear*this.pin);if(this.sp==='elephant'){const fl=damp(this.fl||0,want.flare||0,2.5,dt),w=(1-this.dead)*(fl*.95+(1-fl)*(.16+.20*Math.sin(t*1.25)*Math.max(0,Math.sin(t*.31+1))));this.fl=fl;b.EarL.rotation.set(0,-w,0);b.EarR.rotation.set(0,w,0)}}
  if(b.Trunk0)this.trunk(t,want,a,mv);
  if(b.Tail)this.rot('Tail',S.tail*2.25+.12*Math.sin(t*3.1)*(S.tail>.3?0:Math.random()<.5?1:1)*.5,S.tail*.35*Math.sin(t*9)*mv);if(b.Bell)this.rot('Bell',-(nk+S.head+a)*.8+.14*Math.sin(ph*2)*mv,0,.10*Math.sin(t*2)*mv);
  // legs
  for(const L of this.legs){const J=L.f?sh:hip,n=L.n,s=L.s,nm=n+'Upper'+s,o=this.base[nm],c=Math.cos(J.a),q2=Math.sin(J.a);const lm=this.limp[L.i];const p=((this.ph+lerp(A.off[L.i],B.off[L.i],f))%1+1)%1;
   const amp=Math.min(len*duty*.5,this.Z.amp*(run>.5?1.12:1))*mv*(1-lm*.55);let fx,fy,cd,fa,sw=0;const wide=.0;const rest=L.home,gy=this.gy[L.i];
   if(p<duty){const u=p/duty;fx=lerp(-amp,amp,u);fy=0;cd=lerp(-.22,.42,u)*clamp(amp/.3/k)*(L.f?1:.8);fa=u>.8?(u-.8)*2.2*mv:0}else{const u=(p-duty)/(1-duty),e=u*u*(3-2*u);sw=Math.sin(Math.PI*u);fx=lerp(amp,-amp,e);fy=sw*q('lift')*mv*(1-lm*.3);cd=L.f?lerp(.42,-.22,e)*clamp(amp/.3/k)+sw*lerp(.75,1.15,run)*mv:lerp(.55,-.30,e)*mv-sw*.10*mv;fa=sw*.95*mv}
   // a leg that will not take weight is carried; a blade or a crack only shortens the step
   if(lm>.5){const c=(lm-.5)*2*(this.sg[L.i]===3?.6:1);fy=lerp(fy,L.F[1]*0+(.09+.03*Math.sin(ph))*k,c);fx=lerp(fx,(L.f?-.03:.07)*k,c*.75);cd+=c*(L.f?.55:-.35);fa+=.6*c}
   if(W.swoon>.01){fx+=(L.f?-1:1)*W.swoon*.10*k;cd+=W.swoon*.10*Math.sin(t*5+L.i*2)}
   if(kickA&&!L.f){fx+=kickA*.42*k;fy+=kickA*.42*k;cd-=kickA*.5;fa+=kickA*.8}
   let shx=J.x+o[0]*c-o[1]*q2,shy=J.y+o[0]*q2+o[1]*c;const slide=L.f?fx*.13:0;b[nm].position.x=o[0]+slide;shx+=slide*c;shy+=slide*q2;
   let TX=rest+fx,TY=L.F[1]+fy+gy;if(lie>.01){const lx=L.f?L.L[0]+.10*k:hip.x-.26*k,ly=.045*k,ld=L.f?1.45:-1.38;TX=lerp(TX,lx,lie);TY=lerp(TY,ly,lie)+Math.sin(lie*Math.PI)*.03;cd=lerp(cd,ld,lie);fa=lerp(fa,L.f?.3:-.2,lie)}
   if(stag){TX+=stag*.10*k*Math.sin(t*3.3+L.i*2);cd+=stag*.12*Math.sin(t*4+L.i)}
   const dg=L.f?W.plow:W.drag;if(dg>.01){const wob=.03*k*Math.sin(t*3+L.i*2)*mv;TX=lerp(TX,L.f?shx+.30*k:shx+.46*k+wob,dg);TY=lerp(TY,.05*k,dg);cd=lerp(cd,L.f?1.35:1.15,dg);fa=lerp(fa,1.2,dg)}
   let thc=L.ac+cd,KX=TX-L.lc*Math.cos(thc),KY=TY-L.lc*Math.sin(thc);let dx=KX-shx,dy=KY-shy,d=Math.hypot(dx,dy);const mx=(L.lu+L.ll)*.997,mn=Math.abs(L.lu-L.ll)*1.05+.01;if(d>mx||d<mn){const r=clamp(d,mn,mx)/d;KX=shx+dx*r;KY=shy+dy*r;dx=KX-shx;dy=KY-shy;d=clamp(d,mn,mx);const e=Math.atan2(TY-KY,TX-KX);thc=e}
   const ang=Math.acos(clamp((L.lu*L.lu+d*d-L.ll*L.ll)/(2*L.lu*d),-1,1)),ba=Math.atan2(dy,dx),tu=ba+(L.f?ang:-ang),ex=shx+L.lu*Math.cos(tu),ey=shy+L.lu*Math.sin(tu),tl=Math.atan2(KY-ey,KX-ex);
   let ru=tu-L.au,rl=tl-L.al,rc=thc-L.ac;const nz=r=>{while(r>Math.PI)r-=TAU;while(r<-Math.PI)r+=TAU;return r};ru=nz(ru);rl=nz(rl);rc=nz(rc);
   // below a break nothing holds: the rest of the leg swings on its own weight
   const bk=lm>.7&&this.sg[L.i]<3?1:0,Pn=this.pend[L.i];if(bk||Math.abs(Pn[0])+Math.abs(Pn[2])>.01){const acc=-mv*vm*2.2*Math.sin(ph*(this.mix<1?2:1)+L.i),h=Math.min(dt,.04),o9=9.5/Math.sqrt(k);if(bk){Pn[1]+=(-o9*o9*Pn[0]-1.6*Pn[1]+acc*3)*h;Pn[0]=clamp(Pn[0]+Pn[1]*h,-1.1,1.1);Pn[3]+=(-o9*o9*1.7*(Pn[2]-Pn[0]*.6)-1.8*Pn[3]+acc*4)*h;Pn[2]=clamp(Pn[2]+Pn[3]*h,-1.3,1.3)}const dn=-Math.PI/2,sg=this.sg[L.i];if(sg===0){ru=lerp(ru,nz(dn+Pn[0]*.45-L.au),.75);rl=nz(dn+Pn[0]*.8+(L.f?-.12:.18)-L.al);rc=nz(dn+Pn[2]+(L.f?.1:-.1)-L.ac)}else if(sg===1){rl=nz(dn+Pn[0]*.8-L.al);rc=nz(dn+Pn[2]-L.ac)}else rc=nz(dn+Pn[0]-L.ac);fa=rc+.35+Pn[2]*.3}
   if(D>0){ // gone slack
    const j=L.i*1.7+this.seed,sl=L.f?[-.30+.25*Math.sin(j),.10+.2*Math.sin(j*2.1),.38+.25*Math.sin(j*1.3)]:[-.22+.2*Math.sin(j),.18*Math.cos(j),-.05+.22*Math.sin(j*1.7)];const kick=this.shake*Math.sin(t*(11+L.i*1.3)+j)*.35;ru=lerp(ru,sl[0]+kick,D);rl=lerp(rl,sl[0]+sl[1]+kick*.6,D);rc=lerp(rc,sl[0]+sl[1]+sl[2]-kick*.5,D);fa=lerp(fa,(sl[0]+sl[1]+sl[2])+.35,D)}
   this.rot(nm,ru-J.a);this.rot(n+'Lower'+s,rl-ru);this.rot(n+'Cannon'+s,rc-rl);this.rot(n+'Foot'+s,fa-rc)}
 }
 // Six-joint trunk: hangs, tests the air, gathers grass and brings it to the mouth, tucks under in a charge
 trunk(t,want,a,mv){const T=this.tr??=[0,0,0,0,0,0],g=[0,0,0,0,0,0],m=want.trunk||'hang';if(m==='feed'){const c=(t*.13+this.seed0)%1,down=smooth(0,.18,c)*(1-smooth(.46,.62,c)),up=smooth(.50,.66,c)*(1-smooth(.86,1,c));for(let i=0;i<6;i++)g[i]=down*(i<3?-.10:.14+.10*Math.sin(t*3+i))+up*[.10,.38,.62,.72,.60,.40][i]}else if(m==='up')for(let i=0;i<6;i++)g[i]=[-.9,-.55,-.25,.18,.30,.25][i]+.05*Math.sin(t*2.2+i*.7);else if(m==='tuck')for(let i=0;i<6;i++)g[i]=[.25,.40,.50,.55,.50,.40][i];else for(let i=0;i<6;i++)g[i]=.045*Math.sin(t*.9-i*.7)+(i>3?.10:0)+mv*.07*Math.sin(this.ph*TAU*2-i*.8);for(let i=0;i<6;i++){T[i]=damp(T[i],this.dead>.5?.12:g[i],2.6,.016*Math.max(.3,1));this.rot('Trunk'+i,T[i]-(i===0?a*.85:0),0,.05*Math.sin(t*.7+i*.6))}}
 // The moment of the hit. p pitch, r roll, f back arch, d drop, as kicks to springs that settle within a second
 jolt(p,r,f,d){const m=this.im;m.pv+=p;m.rv+=r;m.fv+=f;m.dv+=d}
 // A hit through the heart or low chest makes it kick out behind, a hit in the paunch makes it hump up
 react(kind){this.act={kind,t:0,l:{kick:.62,hump:1.5,buckle:.9}[kind]||.6}}
 // Collapse. kind: 'drop' all legs at once, 'fold' front end first, 'run' tumbles forward, 'bed' already lying
 die(kind,side,seed=Math.random()*9){if(this.fall)return;this.fall={kind,side,t:0};this.seed=seed;this.shake=kind==='drop'?1:.35}
 // Body transform during a fall: returns roll, height offset, forward pitch
 fallPose(dt){const F=this.fall;if(!F)return null;F.t+=dt;const t=F.t,k=this.Z.die;let d,roll,pitch=0,h;const e=(a,b)=>smooth(a*k,b*k,t),bounce=t>.62*k&&t<1*k?Math.sin((t/k-.62)/.38*Math.PI)*.022*Math.min(2,this.Z.k):0;
  if(F.kind==='drop'){d=e(0,.38);roll=e(.14,.72);h=e(0,.55);pitch=.12*Math.sin(Math.min(1,t/.5)*Math.PI)}else if(F.kind==='run'){d=e(0,.45);roll=e(.10,.75);h=e(0,.52);pitch=.42*Math.sin(clamp(t/(.8*k))*Math.PI)}else if(F.kind==='bed'){d=e(.1,1.3);roll=e(.2,1.5);h=e(0,1.2)}else{d=e(.25,1.05);roll=e(.62,1.35);h=e(.1,1.1);pitch=.20*Math.sin(clamp(t/(1.3*k))*Math.PI)}
  this.dead=d;this.shake*=Math.exp(-dt*(F.kind==='drop'?.55:.9));return{roll:roll*1.50*F.side,h,pitch,bounce,done:t>4}}
}

// Ground birds: two-jointed legs, a neck that leads the stride, pecking, and wings that open for flight.
const BZ={ptarmigan:{k:.34,len:.22,v:1.11,lift:.028,yc:.008,die:.5,flap:10,span:1.7},turkey:{k:1,len:.62,v:2.2,lift:.09,yc:.02,die:.6,flap:4.6,span:1.75},guinea:{k:.48,len:.32,v:1.5,lift:.045,yc:.01,die:.5,flap:8.5,span:1.7},bobwhite:{k:.22,len:.15,v:.84,lift:.019,yc:.005,die:.45,flap:13,span:1.65}};
export class BirdRig{
 constructor(species,scale){this.sp=species;this.Z=BZ[species];this.sc=scale;this.ph=Math.random();this.s={neck:0,head:0,yaw:0,lie:0,fly:0};this.limp=[0,0,0,0];this.t=Math.random()*99;this.dead=0;this.fall=null;this.shake=0;this.bird=1}
 bind(root){const b=this.b={};root.traverse(o=>{if(o.isBone){b[o.name.replace(/[.]/g,'')]=o;o.rotation.order='YZX'}});b.WingL.rotation.order=b.WingR.rotation.order='XYZ';if(!this.P){const P=this.P={},w=o=>{let x=0,y=0,z=0;while(o&&o.isBone){x+=o.position.x;y+=o.position.y;z+=o.position.z;o=o.parent}return[x,y,z]};for(const n in b)P[n]=w(b[n]);const hx=(P.FootL[0]+P.FootR[0])/2;this.L=['L','R'].map((s,i)=>{const T=P['Thigh'+s],S=P['Shank'+s],F=P['Foot'+s];return{s,i,T,S,F,lu:Math.hypot(S[0]-T[0],S[1]-T[1]),ll:Math.hypot(F[0]-S[0],F[1]-S[1]),au:Math.atan2(S[1]-T[1],S[0]-T[0]),al:Math.atan2(F[1]-S[1],F[0]-S[0]),home:hx+(T[0]-(P.ThighL[0]+P.ThighR[0])/2)}});this.hipx=(P.ThighL[0]+P.ThighR[0])/2;this.yc=(P.Chest[1]+P.Pelvis[1])/2-this.Z.yc;this.base={};for(const n in b)this.base[n]=b[n].position.toArray()}}
 rot(n,z,y=0,x=0){const o=this.b[n];if(o)o.rotation.set(x,y,z)}
 update(dt,want){const b=this.b;if(!b)return;const S=this.s,P=this.P,Zz=this.Z,k=Zz.k,t=this.t+=dt,D=this.dead,vm=want.v/this.sc[0];const f=S.fly=damp(S.fly,want.fly||0,6,dt);S.neck=damp(S.neck,want.neck||0,want.snap?10:5,dt);S.head=damp(S.head,want.head||0,6,dt);S.yaw=damp(S.yaw,clamp(want.yaw||0,-1.4,1.4),want.snap?9:4,dt);S.lie=damp(S.lie,want.lie||0,2,dt);const run=smooth(Zz.v*.6,Zz.v*2,vm),len=Zz.len*(1+run*1.1);this.ph=(this.ph+vm/len*dt)%1;const mv=smooth(.02,.25,vm)*(1-f),ph=this.ph*TAU;const peck=want.chew?Math.max(0,Math.sin(t*2.6))*Math.max(0,Math.sin(t*.8)):0;
  const pit=(want.chew?.22*S.neck:0)-run*.10*mv-f*.22+.02*Math.sin(ph*2)*mv,drop=S.lie*P.ThighL[1]*.72;const b0=this.base.Pelvis,px=this.hipx,py=P.ThighL[1],c=Math.cos(pit),q=Math.sin(pit);let x=px+(b0[0]-px)*c-(b0[1]-py)*q,y=py+(b0[0]-px)*q+(b0[1]-py)*c-drop+.012*k*Math.cos(ph*2)*mv,a=pit;b.Pelvis.position.set(x,y,0);this.rot('Pelvis',a);const hip={x,y};
  this.rot('Spine',0);this.rot('Mid',0);this.rot('Chest',f*.10);const bob=mv*.20*(1-run*.6)*Math.sin(ph*2),nk=S.neck;this.rot('Neck',nk*.62+bob-a*.4+f*.55+D*.5,S.yaw*.3);this.rot('Neck2',nk*.55-bob*.9+f*.35+D*.6,S.yaw*.3);this.rot('Head',S.head-a*.4-nk*.30+peck*.22-f*.75+D*.3,S.yaw*.4);if(b.Beard)this.rot('Beard',-a*.8+.1*Math.sin(ph*2)*mv);if(b.Tail)this.rot('Tail',(want.fan||0)*.5+f*.12+.03*Math.sin(t*1.1));
  // wings
  const beat=t*Zz.flap*TAU,gl=want.glide||0,fl=(1-gl)*Math.sin(beat),fd=D*(this.shake*.55+.18);for(const [n,s]of[['WingL',1],['WingR',-1]]){const o=b[n],e=Math.max(f,fd);o.rotation.set(-s*(f*(.95*fl+.18)+(D?this.shake*.8*Math.sin(t*31+s):0)),-s*(1.42*f+fd*.9)*1,f*.10*Math.cos(beat));o.scale.set(1+(Zz.span-1)*e,1+.35*e,1)}
  for(const L of this.L){const nm='Thigh'+L.s,o=this.base[nm],hx=hip.x+o[0]*c-o[1]*q,hy=hip.y+o[0]*q+o[1]*c,p=(this.ph+L.i*.5)%1,du=lerp(.62,.42,run),amp=Math.min(len*du*.5,L.lu+L.ll*.55)*mv;let fx,fy,fa=0;if(p<du){fx=lerp(-amp,amp,p/du);fy=0;fa=p/du>.75?(p/du-.75)*2.2*mv:0}else{const u=(p-du)/(1-du),e=u*u*(3-2*u);fx=lerp(amp,-amp,e);fy=Math.sin(Math.PI*u)*Zz.lift*(1+run*.6)*mv;fa=Math.sin(Math.PI*u)*.9*mv}if(this.limp[L.i+2]>.5)fy+=.06*k;
   let TX=L.home+fx,TY=L.F[1]+fy;const fg=f*(1-(want.gear||0));if(fg>.01){TX=lerp(TX,hx+.24*k,fg);TY=lerp(TY,hy-.06*k,fg);fa=lerp(fa,1.3,fg)}if(D>0){TX=lerp(TX,hx+.12*k+.05*k*Math.sin(this.seed+L.i*2),D);TY=lerp(TY,hy-.20*k+this.shake*.05*Math.sin(t*23+L.i*3),D);fa=lerp(fa,1.0,D)}let dx=TX-hx,dy=TY-hy,d=Math.hypot(dx,dy);const r=clamp(d,Math.abs(L.lu-L.ll)*1.05+.004,(L.lu+L.ll)*.996),ba=Math.atan2(dy,dx),an=Math.acos(clamp((L.lu*L.lu+r*r-L.ll*L.ll)/(2*L.lu*r),-1,1)),tu=ba+an,ex=hx+L.lu*Math.cos(tu),ey=hy+L.lu*Math.sin(tu),gx=hx+dx/d*r,gy=hy+dy/d*r,tl=Math.atan2(gy-ey,gx-ex);const nz=v=>{while(v>Math.PI)v-=TAU;while(v<-Math.PI)v+=TAU;return v};const ru=nz(tu-L.au),rl=nz(tl-L.al);this.rot(nm,ru-a);this.rot('Shank'+L.s,nz(rl-ru));this.rot('Foot'+L.s,nz(fa-rl))}}
 die(kind,side,seed=Math.random()*9){if(this.fall)return;this.fall={kind,side,t:0};this.seed=seed;this.shake=1}
 fallPose(dt){const F=this.fall;if(!F)return null;F.t+=dt;const t=F.t,e=(a,b)=>smooth(a*this.Z.die,b*this.Z.die,t);this.dead=e(0,.5);this.shake*=Math.exp(-dt*.5);const j=this.shake*(t<5?1:0);return{roll:e(.05,.8)*1.35*F.side+j*.12*Math.sin(t*17),h:e(0,.6),pitch:.25*Math.sin(Math.min(1,t/.6)*Math.PI)+j*.10*Math.sin(t*13+1),bounce:Math.abs(j*.03*Math.sin(t*15)),done:t>4}}
}
// Ducks, geese, grouse and doves: models with a second pair of wings that is only shown in the air, and folded ones that are only shown on the ground.
// The neck is aimed, not bent by a fixed amount, because a goose starts from upright and a dove from nearly level.
// beat: wingbeats a second, amp: how far the wing swings, air: neck angle in flight (radians above level), up: neck angle when it looks round
const FZ={mallard:{k:.33,flap:7.2,amp:.62},blackduck:{k:.33,flap:7.2,amp:.62},yellowbill:{k:.32,flap:7.2,amp:.62},pintail:{k:.33,flap:6.8,amp:.62,up:1.5},woodduck:{k:.28,flap:7.8,amp:.62,air:.18},teal:{k:.22,flap:9.5,amp:.62},canada:{k:.54,flap:4.1,amp:.55,up:1.52},snow:{k:.46,flap:4.6,amp:.55,up:1.5},egyptian:{k:.52,flap:4.3,amp:.55,up:1.45},grouse:{k:.31,flap:13,amp:.75,up:1.3},dove:{k:.16,flap:8.5,amp:.8,up:1.2}};
for(const q in FZ){const z=FZ[q];BZ[q]={len:.62*z.k,v:3.1*z.k,lift:.085*z.k,yc:.02*z.k,die:.5,flap:z.flap,span:1,...z}}
export class FowlRig extends BirdRig{
 bind(root){super.bind(root);this.open=null;root.traverse(o=>{if(o.isMesh&&/Wings open/.test(o.material.name))this.open=o});const P=this.P,d=(a,b)=>Math.atan2(P[b][1]-P[a][1],P[a][0]-P[b][0]);this.a1=d('Neck','Neck2');this.a2=d('Neck2','Head');/* how far to bend down so that the bill just meets the ground */{const l=(a,b)=>Math.hypot(P[b][1]-P[a][1],P[a][0]-P[b][0]),u=l('Neck','Neck2'),w=l('Neck2','Head'),h=P.Neck[1]-.25*w;let m=.2;while(m<1.45&&u*Math.sin(.68*m)+w*Math.sin(Math.min(1.5,1.18*m))<h-.02*this.Z.k)m+=.05;this.gz=m}this.wings(this.wOut?1:0)}
 // on: spread wings shown, folded ones shrunk away inside the body
 wings(on){this.wOut=!!on;if(this.open)this.open.visible=!!on;for(const n of['FoldL','FoldR']){const o=this.b[n];if(o)o.scale.setScalar(on?.01:1)}}
 // dead on the ground or the water: wings shut, whatever they were doing
 shut(){this.s.fly=0;this.dead||=1;this.wings(0);for(const n of['WingL','WingR','ForearmL','ForearmR','HandL','HandR'])if(this.b[n]){this.b[n].rotation.set(0,0,0);this.b[n].scale.setScalar(1)}}
 update(dt,want){super.update(dt,want);const b=this.b,S=this.s,Z=this.Z,f=S.fly,t=this.t;if(!b)return;const on=f>.04;if(on!==this.wOut)this.wings(on);
  // neck. Each part is aimed from where it lies at rest, less what the body under it has already turned
  const pit=b.Pelvis.rotation.z+b.Chest.rotation.z,nk=S.neck,peck=want.chew?Math.max(0,Math.sin(t*5.2))*Math.max(0,Math.sin(t*.9))*.25:0,limp=this.hang||0;let t1=this.a1,t2=this.a2,th=-.02;
  if(nk>0){const e=Math.min(1.15,nk/1.6);t1=lerp(t1,-(.55+peck*.5)*this.gz,e);t2=lerp(t2,-Math.min(1.5,(1.05+peck*.5)*this.gz),e);th=.75*e}else if(nk<0){const e=Math.min(1,-nk/.34);t1=lerp(t1,Z.up||1.4,e);t2=lerp(t2,(Z.up||1.4)+.06,e)}
  const air=Z.air??.04;t1=lerp(t1,air,f);t2=lerp(t2,air*.8,f);th=lerp(th,.02,f);if(limp){t1=lerp(t1,-.9,limp);t2=lerp(t2,-1.3,limp);th=lerp(th,.9,limp)}
  const r1=this.a1-t1,r2=this.a2-t2;b.Neck.rotation.set(0,S.yaw*.3*(1-f),r1-pit);b.Neck2.rotation.set(0,S.yaw*.3*(1-f*.6),r2-r1);b.Head.rotation.set(0,S.yaw*.4,th-r2+(want.head||0)*.4);if(b.Tail)b.Tail.rotation.z=(want.gear||0)*-.35*f;
  // wings: down hard, up with the tip trailing and folded. cup: set for landing, lax: nobody flying it
  this.beat=(this.beat||Math.random())+dt*Z.flap*(want.beat??1);if(on){const w=this.beat*TAU,gl=S.gl=damp(S.gl||0,want.glide||0,7,dt),cup=S.cup=damp(S.cup||0,want.cup||0,5,dt),A=Z.amp*(1-gl)*(1+.25*(want.effort||0))*(limp?.35:1),s0=Math.sin(w),s1=Math.sin(w-.75),s2=Math.sin(w-1.35),up=Math.max(0,Math.cos(w-.4))*(1-gl);
   for(const [n,s]of[['L',1],['R',-1]]){const lx=limp*(.9+.35*Math.sin(t*9+s*1.7)),a=A*s0+.10+cup*.20+lx,f1=A*.45*s1-cup*.26-gl*.04,h=A*.55*s2-cup*.34-gl*.06+lx*.3;b['Wing'+n].scale.setScalar(1);b['Wing'+n].rotation.set(-s*a,s*(.05+.12*up-cup*.10+limp*.5),0);b['Forearm'+n]?.rotation.set(-s*f1,s*(.10+.30*up)*(1-cup),0);b['Hand'+n]?.rotation.set(-s*h,s*(.12+.42*up)*(1-cup*.6),0)}}}
}
export const rigFor=(species,scale)=>FZ[species]?new FowlRig(species,scale):BZ[species]?new BirdRig(species,scale):new Rig(species,scale);
