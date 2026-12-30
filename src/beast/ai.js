// Senses and behaviour. Wind, noise and sight are real distances; pace scales how forgiving they are.
import {clamp,lerp,smooth,wrap,hash2,TAU,damp} from '../core/util.js';
import {heightAt,coverAt,CUTS,LAKE,WL,LIMIT,CABIN,BOG} from '../world/terrain.js';
const SENSE={deer:{nose:190,eye:125,ear:1,bold:.15,flee:[10,13],walk:.95},moose:{nose:170,eye:75,ear:.9,bold:.55,flee:[5.5,8.5],walk:1.15},bear:{nose:280,eye:60,ear:.95,bold:.4,flee:[8,11],walk:.85}};
// Where an unseen animal would be at this hour: field edges early and late, thick cover at midday
export function haunt(h,time){const early=Math.max(1-smooth(8.2,10.5,time),smooth(14.6,16.6,time)),s=h.seed;const pick=(k)=>{const c=h.sp==='moose'&&hash2(s,k,1)<.55?(hash2(s,k,2)<.5?{x:BOG.x,z:BOG.z,a:BOG.r,b:BOG.r,r:0}:{x:LAKE.x,z:LAKE.z,a:LAKE.r*1.25,b:LAKE.r*1.25,r:0}):CUTS.filter(c=>c.n!=='Camp')[hash2(s,k,3)*6|0];const a=hash2(s,k,4)*TAU,e=.80+.35*hash2(s,k,5),u=Math.cos(a)*c.a*e,v=Math.sin(a)*c.b*e;return[c.x+u*Math.cos(c.r)-v*Math.sin(c.r),c.z+u*Math.sin(c.r)+v*Math.cos(c.r)]};
 const day=h.day||0,f=pick(day),a=hash2(s,day,9)*TAU,b=[f[0]+Math.cos(a)*170,f[1]+Math.sin(a)*170],q=early,w=20*Math.sin(time*2.1+s);let x=lerp(b[0],f[0],q)+w,z=lerp(b[1],f[1],q)+w*.6;const lim=LIMIT-25;x=clamp(x,-lim,lim);z=clamp(z,-lim,lim);for(let i=0;i<14&&(heightAt(x,z)<WL+.3||Math.hypot(x-CABIN.x,z-CABIN.z)<85);i++){x+=14*Math.cos(i*2.4+s);z+=14*Math.sin(i*2.4+s)}return[x,z]}
export class Mind{
 constructor(b,herd){this.b=b;this.h=herd;this.st='feed';this.t=2+Math.random()*6;this.aw=0;this.S=SENSE[b.species];this.goal=null;this.th=0;this.look=0;this.sp=0;this.dir=b.h;this.why=''}
 go(st,t=5){this.st=st;this.t=t}
 sense(dt,W){const b=this.b,p=W.player,dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz)||1;let a=0;this.d=d;const ux=dx/d,uz=dz/d;const mult=W.pace.sense;
  // scent rides the wind in a widening cone
  const ws=W.wind.s,c=(ux*W.wind.x+uz*W.wind.z);const cone=smooth(.72,.97,c)*smooth(.2,1.2,ws)+.35*smooth(18,4,d);const sc=cone*Math.exp(-d/(this.S.nose*(.55+.12*ws)))*1.5;if(sc>.12)a+=sc;
  const nr=p.noise*(W.wet?.6:1)*(1-.05*ws)*this.S.ear;const so=nr>d?Math.pow(1-d/nr,.7)*1.4:0;a+=so;
  let si=0;const er=this.S.eye*(W.light*.65+.35);if(d<er*1.6){const f=b.fwd({x:0,y:0,z:0,set(x,y,z){this.x=x;this.z=z;return this}}),ang=f.x*-ux+f.z*-uz;if(ang>-.72||d<12){const cov=W.forest.cover(p,{x:b.x,z:b.z}),vis=(1-cov)*p.show*(this.b.want.neck>.8?.35:1)*(d<er?1-.55*d/er:.45*Math.max(0,1.6-d/er));si=vis*1.5;a+=si}}
  a*=mult;this.why=sc>so&&sc>si?'scent':so>si?'sound':'sight';this.aw=a>.03?Math.min(2,this.aw+a*dt*1.15):Math.max(0,this.aw-dt*.09);return a}
 shotHeard(d,W){if(d<900){this.aw=Math.max(this.aw,d<240?1.3:d<500?.8:.45);this.src=[W.player.x,W.player.z]}}
 spook(x,z,far=170){const b=this.b;this.src=[x,z];this.go('flee',0);this.run=far*(.8+Math.random()*.7);this.ran=0;const a=Math.atan2(b.z-z,b.x-x)+(Math.random()-.5)*.9;this.dir=Math.atan2(Math.sin(a),-Math.cos(a));this.sp=lerp(...this.S.flee,Math.random())}
 update(dt,W){const b=this.b,p=W.player,w=b.want,S=this.S;this.t-=dt;if(!b.alive)return;const v=b.vit;
  if(b.hits.length&&!b.rig.fall){const eff=this.st==='flee'||this.st==='charge'?1:this.st==='down'?.02:.2;v.tick(dt,eff);if(!v.up||!v.alive){const run=b.v>3.5;b.collapse(b.hits.at(-1).find.instant?'drop':this.st==='wbed'?'bed':run?'run':'fold');b.want={v:0};b.v=0;b.alive=false;b.downAt={x:b.x,z:b.z,t:W.clock};W.onDown(b);return}}
  if(this.st==='down'){ // spine hit or stunned: on the ground but alive
   w.v=0;b.v=0;w.lie=1;w.neck=.2+.3*Math.sin(b.rig.t*1.7);w.head=0;if(!this.stay&&this.t<0){w.lie=0;this.spook(p.x,p.z,260)}b.step(dt);return}
  if(W.tick&&this.st!=='flee'&&this.st!=='charge')this.sense(.25,W);
  w.neck=0;w.head=0;w.yaw=0;w.lie=0;w.tail=0;w.effort=0;w.snap=0;w.ears=0;w.chew=0;let tv=0;const hurt=b.hits.length>0;
  const toP=wrap(Math.atan2(p.z-b.z,-(p.x-b.x))-b.h);
  if(!hurt&&this.st!=='flee'&&this.st!=='charge'){if(this.aw>1){if((b.species==='bear'||b.species==='moose')&&this.d<(b.species==='bear'?15:19)&&!this.bluff&&Math.random()<W.pace.charge){this.go('charge',6);W.onCharge(b)}else{this.spook(p.x,p.z);if(b.species==='deer')W.sound('snort',b)}}else if(this.aw>.33&&this.st!=='alert'){this.go('alert',4+Math.random()*4)}}
  switch(this.st){
   case'feed':w.neck=b.species==='moose'?1.0:b.species==='bear'?1.05:1.75;w.head=b.species==='deer'?-.15:-.1;w.chew=1;if(this.t<0){const r=Math.random();if(r<.38)this.go('look',2+Math.random()*3);else if(r<.92||!this.h){const a=Math.random()*TAU,k=6+Math.random()*16;this.goal=[b.x+Math.cos(a)*k,b.z+Math.sin(a)*k];this.go('walk',14)}else this.go('travel',60)}break;
   case'look':w.neck=-.12;w.yaw=this.look;if(Math.random()<dt*.6)this.look=(Math.random()-.5)*2;if(this.t<0)this.go('feed',5+Math.random()*9);break;
   case'walk':case'travel':{if(this.st==='travel'&&!this.goal)this.goal=haunt(this.h,W.time);const g=this.goal;if(!g){this.go('feed',5);break}const dx=g[0]-b.x,dz=g[1]-b.z,d=Math.hypot(dx,dz);this.dir=Math.atan2(dz,-dx);tv=S.walk*(this.st==='travel'?1.35:1);w.neck=b.species==='bear'?.35:.12;if(d<2.5||this.t<0){this.goal=null;const mid=W.time>9.8&&W.time<14.5&&coverAt(b.x,b.z,0)>.35;this.go(mid&&Math.random()<.5?'bed':'feed',6+Math.random()*10)}break}
   case'bed':w.lie=1;w.neck=.05;w.yaw=this.look*.8;if(Math.random()<dt*.25)this.look=(Math.random()-.5)*2;if(this.t<-60-Math.random()*200)this.go('travel',60);break;
   case'alert':w.neck=-.34;w.head=.18;w.yaw=clamp(toP,-1.45,1.45);w.snap=1;w.ears=.3;if(b.species==='deer')w.tail=.12;if(Math.abs(toP)>1.6&&this.aw>.5)this.dir=b.h+Math.sign(toP)*.9;if(this.t<0){if(this.aw<.25)this.go('feed',4);else this.go('alert',3);if(this.aw>.6&&!hurt&&Math.random()<.35)this.spook(p.x,p.z,90)}break;
   case'come':{const g=this.goal,dx=g[0]-b.x,dz=g[1]-b.z,d=Math.hypot(dx,dz);this.dir=Math.atan2(dz,-dx);tv=(this.t%7<2)?0:S.walk*1.5;if(!tv){w.neck=-.25;w.yaw=Math.sin(b.rig.t)*.5}if(d<18||this.t<0){this.go('look',6);this.goal=null}break}
   case'flee':{const e=hurt?clamp(1-Math.max(0,.75-v.blood)*2.2-(1-clamp(v.o2))*.35,.22,1):1;const lm=Math.max(...b.rig.limp);tv=this.sp*e*(1-lm*.45);w.tail=b.species==='deer'?(hurt?.15:1):0;w.effort=1;w.neck=hurt?.12:-.05;w.head=.05;w.stagger=hurt?smooth(6,0,v.res)*.9:0;this.ran+=b.v*dt;if(this.t<0){this.t=.6+Math.random();this.dir+=(Math.random()-.5)*(hurt?.7:.45)}if(this.ran>this.run){if(hurt){this.go(v.q>.10||v.blood<.8?'wbed':'wwalk',20)}else{this.aw=.5;this.go('alert',7)}}break}
   case'wwalk':tv=S.walk*.8;w.neck=.35;w.stagger=.3;if(this.t<0)this.go('wbed',30);break;
   case'wbed':w.lie=1;w.neck=.15+.2*smooth(.8,.5,v.blood);w.stagger=0;w.effort=.4;if(this.d<(v.blood<.62?9:38)&&W.tick&&W.forest.cover(p,{x:b.x,z:b.z})<.75&&p.noise>5&&!this.pushed){this.pushed=1;this.spook(p.x,p.z,150)}if(W.tick)this.d=Math.hypot(b.x-p.x,b.z-p.z);break;
   case'charge':{const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz);this.dir=Math.atan2(dz,-dx);tv=S.flee[0]*.95;w.neck=b.species==='moose'?.45:.1;w.pin=1;w.effort=1;if(d<1.9){if(Math.random()<W.pace.maul){W.onMaul(b);this.bluff=1;this.spook(p.x,p.z)}else{this.bluff=1;W.sound('huff',b);this.spook(p.x,p.z)}}else if(this.t<0){this.bluff=1;this.spook(p.x,p.z)}break}}
  if(this.st!=='flee')w.stagger=w.stagger||0;
  // steer
  let turn=wrap(this.dir-b.h);const fast=b.v>3;if(tv>.05||Math.abs(turn)>.5&&this.st==='alert'){const mr=(fast?2.2:1.6)*dt,dt_=clamp(turn,-mr,mr);b.h+=dt_;w.turn=clamp(turn*1.2,-1,1);if(tv<.05&&Math.abs(dt_)>1e-4)tv=.35}else w.turn=0;
  b.v=damp(b.v,tv,fast||tv>3?2.4:3,dt);if(b.v<.02)b.v=0;w.v=b.v;const fx=-Math.cos(b.h),fz=Math.sin(b.h);
  if(b.v>0){let nx=b.x+fx*b.v*dt,nz=b.z+fz*b.v*dt;const q={x:nx+fx*.6*b.hgt,z:nz+fz*.6*b.hgt},ox=q.x,oz=q.z;W.forest.collide(q,b.halfW*.9);W.under.collide(q,b.halfW*.8);const px=q.x-ox,pz=q.z-oz;if(px||pz){nx+=px*.7;nz+=pz*.7;const side=Math.sign(fx*pz-fz*px)||1;b.h-=side*dt*(fast?3.4:2.2)*1}
   if(heightAt(nx+fx*3,nz+fz*3)<WL-.35||Math.abs(nx)>LIMIT+20||Math.abs(nz)>LIMIT+20){b.h+=dt*3.4;this.dir=b.h+.6}b.x=nx;b.z=nz}
  b.step(dt)}
 struck(r,W){const b=this.b,f=r.find,p=W.player;for(const [e,s,a]of f.legs){const i=(e==='front'?0:2)+(s==='left'?0:1);b.rig.limp[i]=Math.max(b.rig.limp[i],a)}
  if(f.instant){b.collapse('drop');b.alive=false;b.vit.up=false;b.vit.alive=false;b.want={v:0};b.v=0;b.downAt={x:b.x,z:b.z,t:W.clock};W.onDown(b);return}
  if(f.down==='spine'){this.go('down',999);this.stay=1;return}if(f.down==='stun'||(b.rig.limp[0]>.9&&b.rig.limp[1]>.9)||(b.rig.limp[2]>.9&&b.rig.limp[3]>.9)){this.go('down',f.down==='stun'?2+Math.random()*9:40);this.stay=0;return}
  if(b.species==='bear'&&b.vit.forecast(1)>25&&W.dist<45&&Math.random()<W.pace.charge*1.6){this.go('charge',8);W.onCharge(b);return}
  if(b.species==='moose'&&!f.broken.length&&Math.random()<.45){this.go('alert',3+Math.random()*5);this.aw=.7;b.want.stagger=.4;setTimeout(()=>{if(b.alive&&this.st==='alert')this.spook(p.x,p.z,80+Math.random()*90)},3500);return}
  this.spook(p.x,p.z,f.gut&&!f.lung.some(l=>l)?110:f.cut.length||f.heart||f.lung.some(l=>l)?400:240)}
}
