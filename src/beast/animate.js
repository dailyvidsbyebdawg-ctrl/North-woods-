// Procedural quadruped motion on the kit's skeletons: planted feet, real footfall patterns, feeding, alert, bedding, wounds and falls.
import {clamp,lerp,smooth,damp,TAU} from '../core/util.js';
// off = footfall phase [LF,RF,LH,RH], duty = share of stride on the ground, len = stride (rest-size metres)
const G={deer:{walk:{off:[.27,.77,0,.5],duty:.62,len:1.02,lift:.10,bob:.010,pitch:.012},trot:{off:[.5,0,0,.5],duty:.42,len:1.9,lift:.17,bob:.035,pitch:.015},run:{off:[.52,.62,.02,.10],duty:.24,len:4.4,lift:.26,bob:.20,pitch:.20,flex:.34},v:[1.7,4.6]},
 moose:{walk:{off:[.27,.77,0,.5],duty:.64,len:1.95,lift:.20,bob:.016,pitch:.010},trot:{off:[.5,0,0,.5],duty:.45,len:3.5,lift:.42,bob:.055,pitch:.012},run:{off:[.50,.66,.02,.16],duty:.28,len:5.2,lift:.44,bob:.16,pitch:.09,flex:.14},v:[2.3,9.5]},
 bear:{walk:{off:[.18,.68,0,.5],duty:.62,len:1.0,lift:.08,bob:.014,pitch:.014},trot:{off:[.46,.96,0,.5],duty:.48,len:1.6,lift:.12,bob:.03,pitch:.02},run:{off:[.48,.60,.02,.14],duty:.28,len:2.9,lift:.18,bob:.10,pitch:.17,flex:.36},v:[1.6,3.9]}};
const LEG=[['Front','L',0],['Front','R',1],['Rear','L',2],['Rear','R',3]],B2={x:0,y:0};
export class Rig{
 constructor(species,scale){this.sp=species;this.g=G[species];this.sc=scale;this.ph=Math.random();this.mix=0;this.s={neck:0,head:0,yaw:0,tail:0,lie:0,crouch:0,flex:0};this.limp=[0,0,0,0];this.t=Math.random()*99;this.dead=0;this.fallT=0;this.fall=null;this.ear=[0,0];this.gy=[0,0,0,0];this.shake=0}
 bind(root){const b=this.b={};root.traverse(o=>{if(o.isBone){b[o.name.replace(/[.]/g,'')]=o;o.rotation.order='YZX'}});if(!this.P){const P=this.P={};const w=(o)=>{let x=0,y=0,z=0;while(o&&o.isBone){x+=o.position.x;y+=o.position.y;z+=o.position.z;o=o.parent}return[x,y,z]};for(const n in b)P[n]=w(b[n]);this.legs=LEG.map(([f,s,i])=>{const U=P[f+'Upper'+s],L=P[f+'Lower'+s],C=P[f+'Cannon'+s],F=P[f+'Foot'+s],v=(a,b)=>[Math.hypot(b[0]-a[0],b[1]-a[1]),Math.atan2(b[1]-a[1],b[0]-a[0])];const[lu,au]=v(U,L),[ll,al]=v(L,C),[lc,ac]=v(C,F);const o=P[f+'Upper'+(s==='L'?'R':'L')];return{f:f==='Front',s,n:f,U,L,C,F,lu,au,ll,al,lc,ac,home:(U[0])+(f==='Front'?.045:.115)*(this.sp==='moose'?1.6:1),i}});this.yc=(P.Chest[1]+P.Pelvis[1])/2-.07*(this.sp==='moose'?2:1);this.base={};for(const n in b)this.base[n]=[b[n].position.x,b[n].position.y,b[n].position.z]}}
 rot(n,z,y=0,x=0){const o=this.b[n];if(o)o.rotation.set(x,y,z)}
 // want: {v, neck, head, yaw, lie, tail, turn, effort}
 update(dt,want,ground){const b=this.b;if(!b)return;const S=this.s,P=this.P,g=this.g,k=this.sp==='moose'?1.9:this.sp==='bear'?1.05:1;this.t+=dt;const t=this.t;
  const vm=want.v/this.sc[0];S.neck=damp(S.neck,want.neck||0,want.snap?9:3.2,dt);S.head=damp(S.head,want.head||0,want.snap?9:3.4,dt);S.yaw=damp(S.yaw,clamp(want.yaw||0,-1.5,1.5),want.snap?8:3,dt);S.tail=damp(S.tail,want.tail||0,6,dt);S.lie=damp(S.lie,want.lie||0,1.5,dt);S.turn=damp(S.turn||0,clamp(want.turn||0,-1,1),4,dt);
  const [v1,v2]=g.v;const mt=vm<v1?vm/v1*.999*0+ (vm>.05?0:0):vm<v2?1:2;this.mix=damp(this.mix,mt,5,dt);const i0=Math.min(1,Math.floor(this.mix)),f=clamp(this.mix-i0),A=[g.walk,g.trot,g.run][i0],B=[g.walk,g.trot,g.run][i0+1],q=(a)=>lerp(A[a]||0,B[a]||0,f);
  const len=lerp(A.len,B.len,f)*(this.mix<1?lerp(.72,1,clamp(vm/v1)):1);this.ph=(this.ph+vm/len*dt)%1;const mv=smooth(.02,.35,vm),duty=q('duty');
  const lie=S.lie,D=this.dead;const ph=this.ph*TAU;
  // trunk
  const run=clamp(this.mix-1),stag=want.stagger||0;const limpS=Math.max(...this.limp);
  const bob=mv*(q('bob')*(this.mix<1.4?Math.cos(ph*2+.6):Math.sin(ph+.9)))-mv*.018*k-stag*.05*k*(1+.5*Math.sin(t*5))-limpS*mv*.03*k*(1+Math.sin(ph));
  const pitch=mv*q('pitch')*(this.mix<1.4?Math.sin(ph*2):Math.sin(ph+2.5))+(want.pitch||0)+stag*.03*Math.sin(t*4.1),flex=mv*q('flex')*Math.sin(ph+.55)*run;
  const breath=Math.sin(t*(want.effort?5.5:1.6))*.006*(1+2*(want.effort||0));const drop=lie*(P.FrontUpperL[1]-(this.sp==='moose'?.40:.205))*.98;
  const px=.16*k,py=P.Pelvis[1],cp=Math.cos(pitch),sp=Math.sin(pitch);let x=px+(P.Pelvis[0]-px)*cp,y=py+(P.Pelvis[0]-px)*sp+bob*k-drop+breath*.3;const dg=this.dg||0;
  b.Pelvis.position.set(x,y,0);let a=pitch-flex*.5;this.rot('Pelvis',a,-S.turn*.10);const hip={x,y,a};
  const step=(n,r,yw=0,rx=0)=>{const o=this.base[n];const c=Math.cos(a),s=Math.sin(a);x+=o[0]*c-o[1]*s;y+=o[0]*s+o[1]*c;a+=r;this.rot(n,r,yw,rx)};
  step('Spine',flex*.33+breath,S.turn*.10);step('Mid',flex*.33,S.turn*.12);step('Chest',flex*.34+(S.neck>.6?.05*S.neck:0),S.turn*.12);const sh={x,y,a};
  // neck and head
  const nod=mv*(this.mix<1?.035*Math.sin(ph*2+1):this.mix<1.5?.02*Math.sin(ph*2):-.12*Math.sin(ph+2.5))+(limpS*mv*.10*Math.sin(ph));const nk=S.neck+nod-D*0,yw=S.yaw;
  step('Neck',nk*.50-a*.35,yw*.32);step('Neck2',nk*.42,yw*.34);step('Head',S.head-a*.25+(want.chew?.02*Math.sin(t*8):0),yw*.34);
  if(b.EarL){for(let i=0;i<2;i++){if(Math.random()<dt*.35)this.ear[i]=(Math.random()-.5)*1.5;this.ear[i]=damp(this.ear[i],want.ears??0,2.4,dt)}b.EarL.rotation.set(0,this.ear[0],-.15*(want.pin||0));b.EarR.rotation.set(0,this.ear[1],-.15*(want.pin||0))}
  if(b.Tail)this.rot('Tail',S.tail*2.25+.12*Math.sin(t*3.1)*(S.tail>.3?0:Math.random()<.5?1:1)*.5,S.tail*.35*Math.sin(t*9)*mv);if(b.Bell)this.rot('Bell',-(nk+S.head+a)*.8+.14*Math.sin(ph*2)*mv,0,.10*Math.sin(t*2)*mv);
  // legs
  for(const L of this.legs){const J=L.f?sh:hip,n=L.n,s=L.s,nm=n+'Upper'+s,o=this.base[nm],c=Math.cos(J.a),q2=Math.sin(J.a);const lm=this.limp[L.i];const p=((this.ph+lerp(A.off[L.i],B.off[L.i],f))%1+1)%1;
   const amp=Math.min(len*duty*.5,(this.sp==='moose'?.62:.36)*(run>.5?1.12:1))*mv*(1-lm*.55);let fx,fy,cd,fa,sw=0;const wide=.0;const rest=L.home,gy=this.gy[L.i];
   if(p<duty){const u=p/duty;fx=lerp(-amp,amp,u);fy=0;cd=lerp(-.22,.42,u)*clamp(amp/.3/k)*(L.f?1:.8);fa=u>.8?(u-.8)*2.2*mv:0}else{const u=(p-duty)/(1-duty),e=u*u*(3-2*u);sw=Math.sin(Math.PI*u);fx=lerp(amp,-amp,e);fy=sw*q('lift')*mv*(1-lm*.3);cd=L.f?lerp(.42,-.22,e)*clamp(amp/.3/k)+sw*lerp(.75,1.15,run)*mv:lerp(.55,-.30,e)*mv-sw*.10*mv;fa=sw*.95*mv}
   if(lm>.5){fy+=lm*.10*k*(.7+.3*Math.sin(ph));cd+=lm*(L.f?.55:-.35);fa+=.6*lm}
   let shx=J.x+o[0]*c-o[1]*q2,shy=J.y+o[0]*q2+o[1]*c;const slide=L.f?fx*.13:0;b[nm].position.x=o[0]+slide;shx+=slide*c;shy+=slide*q2;
   let TX=rest+fx,TY=L.F[1]+fy+gy;if(lie>.01){const lx=L.f?L.L[0]+.10*k:hip.x-.26*k,ly=.045*k,ld=L.f?1.45:-1.38;TX=lerp(TX,lx,lie);TY=lerp(TY,ly,lie)+Math.sin(lie*Math.PI)*.03;cd=lerp(cd,ld,lie);fa=lerp(fa,L.f?.3:-.2,lie)}
   if(stag){TX+=stag*.10*k*Math.sin(t*3.3+L.i*2);cd+=stag*.12*Math.sin(t*4+L.i)}
   let thc=L.ac+cd,KX=TX-L.lc*Math.cos(thc),KY=TY-L.lc*Math.sin(thc);let dx=KX-shx,dy=KY-shy,d=Math.hypot(dx,dy);const mx=(L.lu+L.ll)*.997,mn=Math.abs(L.lu-L.ll)*1.05+.01;if(d>mx||d<mn){const r=clamp(d,mn,mx)/d;KX=shx+dx*r;KY=shy+dy*r;dx=KX-shx;dy=KY-shy;d=clamp(d,mn,mx);const e=Math.atan2(TY-KY,TX-KX);thc=e}
   const ang=Math.acos(clamp((L.lu*L.lu+d*d-L.ll*L.ll)/(2*L.lu*d),-1,1)),ba=Math.atan2(dy,dx),tu=ba+(L.f?ang:-ang),ex=shx+L.lu*Math.cos(tu),ey=shy+L.lu*Math.sin(tu),tl=Math.atan2(KY-ey,KX-ex);
   let ru=tu-L.au,rl=tl-L.al,rc=thc-L.ac;const nz=r=>{while(r>Math.PI)r-=TAU;while(r<-Math.PI)r+=TAU;return r};ru=nz(ru);rl=nz(rl);rc=nz(rc);
   if(D>0){ // gone slack
    const j=L.i*1.7+this.seed,sl=L.f?[-.30+.25*Math.sin(j),.10+.2*Math.sin(j*2.1),.38+.25*Math.sin(j*1.3)]:[-.22+.2*Math.sin(j),.18*Math.cos(j),-.05+.22*Math.sin(j*1.7)];const kick=this.shake*Math.sin(t*(11+L.i*1.3)+j)*.35;ru=lerp(ru,sl[0]+kick,D);rl=lerp(rl,sl[0]+sl[1]+kick*.6,D);rc=lerp(rc,sl[0]+sl[1]+sl[2]-kick*.5,D);fa=lerp(fa,(sl[0]+sl[1]+sl[2])+.35,D)}
   this.rot(nm,ru-J.a);this.rot(n+'Lower'+s,rl-ru);this.rot(n+'Cannon'+s,rc-rl);this.rot(n+'Foot'+s,fa-rc)}
 }
 // Collapse. kind: 'drop' all legs at once, 'fold' front end first, 'run' tumbles forward, 'bed' already lying
 die(kind,side,seed=Math.random()*9){if(this.fall)return;this.fall={kind,side,t:0};this.seed=seed;this.shake=kind==='drop'?1:.35}
 // Body transform during a fall: returns roll, height offset, forward pitch
 fallPose(dt){const F=this.fall;if(!F)return null;F.t+=dt;const t=F.t,k=this.sp==='moose'?1.25:1;let d,roll,pitch=0,h;const e=(a,b)=>smooth(a*k,b*k,t),bounce=t>.62*k&&t<1*k?Math.sin((t/k-.62)/.38*Math.PI)*.022:0;
  if(F.kind==='drop'){d=e(0,.38);roll=e(.14,.72);h=e(0,.55);pitch=.12*Math.sin(Math.min(1,t/.5)*Math.PI)}else if(F.kind==='run'){d=e(0,.45);roll=e(.10,.75);h=e(0,.52);pitch=.42*Math.sin(clamp(t/(.8*k))*Math.PI)}else if(F.kind==='bed'){d=e(.1,1.3);roll=e(.2,1.5);h=e(0,1.2)}else{d=e(.25,1.05);roll=e(.62,1.35);h=e(.1,1.1);pitch=.20*Math.sin(clamp(t/(1.3*k))*Math.PI)}
  this.dead=d;this.shake*=Math.exp(-dt*(F.kind==='drop'?.55:.9));return{roll:roll*1.50*F.side,h,pitch,bounce,done:t>4}}
}
