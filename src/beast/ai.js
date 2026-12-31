// Senses and behaviour. Wind, noise and sight are real distances; pace scales how forgiving they are.
import {clamp,lerp,smooth,wrap,hash2,TAU,damp} from '../core/util.js';
import {sp} from '../sim/species.js';
import {TEX,FEEDERS,heightAt,coverAt,CUTS,LAKE,WL,LIMIT,CABIN,BOG,sward} from '../world/terrain.js';
const SENSE={deer:{nose:190,eye:125,ear:1,bold:.15,flee:[10,13],walk:.95},moose:{nose:170,eye:75,ear:.9,bold:.55,flee:[5.5,8.5],walk:1.15},bear:{nose:280,eye:60,ear:.95,bold:.4,flee:[8,11],walk:.85},
 // graze: how far the neck drops to feed. water: share of days spent near water. sit: chance of standing still between moves. tight: lets you get this close before it breaks
 snowshoe:{nose:22,eye:38,ear:.6,flee:[9,13],walk:.42,graze:1.1,sit:.75,tight:9},fox:{nose:120,eye:105,ear:1.35,flee:[9,13],walk:1.35,graze:1.0,sit:.12},turkey:{nose:1,eye:175,ear:1.05,flee:[5,7],walk:.42,graze:1.75,sit:.45},
 kudu:{nose:185,eye:135,ear:1.3,flee:[9,12.5],walk:1.05,graze:.15,sit:.5},buffalo:{nose:255,eye:85,ear:.9,flee:[7.5,10.5],walk:.95,graze:1.62,sit:.45,water:.45},elephant:{nose:320,eye:42,ear:.8,flee:[5,6.8],walk:1.3,graze:.12,sit:.5,water:.4},duiker:{nose:110,eye:85,ear:1.05,flee:[8.5,12],walk:.7,graze:1.55,sit:.4},scrub:{nose:20,eye:42,ear:.7,flee:[10,14.5],walk:.42,graze:1.1,sit:.75,tight:10},guinea:{nose:1,eye:125,ear:.9,flee:[3.8,5.2],walk:.48,graze:1.7,sit:.3}};
Object.assign(SENSE,{rhino:{nose:260,eye:34,ear:1.25,flee:[7,10.5],walk:.95,graze:1.25,sit:.5,water:.35},coyote:{nose:170,eye:130,ear:1.35,flee:[10,14.5],walk:1.45,graze:1.45,sit:.15},hog:{nose:230,eye:52,ear:.95,flee:[7.5,10.5],walk:.95,graze:1.15,sit:.18,water:.35},axis:{nose:180,eye:140,ear:1.15,flee:[10,14],walk:.95,graze:2.05,sit:.40,water:.2},pronghorn:{nose:120,eye:235,ear:.8,flee:[14,19],walk:1.1,graze:2.0,sit:.35},javelina:{nose:190,eye:40,ear:.9,flee:[6.5,9],walk:.75,graze:1.1,sit:.25},bobcat:{nose:70,eye:120,ear:1.4,flee:[9,12.5],walk:.85,graze:.5,sit:.7},jackrabbit:{nose:22,eye:60,ear:1,flee:[12,17],walk:.45,graze:1.35,sit:.75,tight:12},bobwhite:{nose:1,eye:50,ear:.8,flee:[2.6,3.8],walk:.32,graze:1.6,sit:.35,tight:6}});
Object.assign(SENSE.deer,{graze:1.75,sit:.38});Object.assign(SENSE.moose,{graze:1,sit:.38,water:.55});Object.assign(SENSE.bear,{graze:1.05,sit:.38});
SENSE.akmoose={...SENSE.moose,nose:210,eye:78};
SENSE.caribou={...SENSE.axis,nose:195,eye:168};
SENSE.dall={...SENSE.pronghorn,nose:120,eye:232};
SENSE.grizzly={...SENSE.bear,nose:285,eye:75,water:.6};
SENSE.wolf={...SENSE.coyote,nose:225,eye:186};
SENSE.arcticfox={...SENSE.fox,nose:164,eye:113};
SENSE.ptarmigan={...SENSE.bobwhite,nose:49,eye:120};
SENSE.bison={...SENSE.buffalo,nose:241,eye:97,water:.18};
// Alaska: which clearings each animal keeps to. Sheep stay up on the ridges
const HOME={caribou:/Flats|Bench|Moraine/,dall:/Ridge|Bench/,bison:/Bison|Willow|Moraine/,akmoose:/Willow|Flats|Bison/,grizzly:/Willow|Ridge|Bench/,ptarmigan:/Willow|Flats|Bench|Ridge/};
const ALARM={
  akmoose: "akmoose_grunt",
  caribou: "caribou_snort",
  dall: "dall_snort",
  grizzly: "grizzly_huff",
  wolf: "wolf_bark",
  arcticfox: "arcticfox_yap",
  ptarmigan: "ptarmigan_call",
  bison: "bison_snort",
deer:'snort',kudu:'kbark',duiker:'whistle',turkey:'putt',guinea:'cackle',buffalo:'buff',rhino:'rhino_snort',coyote:'coyote_bark',hog:'hog_grunt',axis:'axis_bark',pronghorn:'pronghorn_alarm',javelina:'javelina_chatter',bobcat:'bobcat_growl'};
// Where an unseen animal would be at this hour: field edges early and late, thick cover at midday
// Small game keeps to short grass, tracks and leaf litter, where it can see and run
const tall=(x,z)=>coverAt(x,z,2)*(1-coverAt(x,z,3))*sward(x,z);
const open=(x,z,s,r)=>{let b=tall(x,z),X=x,Z=z;for(let i=1;i<26&&b>.12;i++){const a=i*2.4+s,q=r*Math.sqrt(i/25),u=x+Math.cos(a)*q,v=z+Math.sin(a)*q,t=tall(u,v);if(t<b-.02&&heightAt(u,v)>WL+.3){b=t;X=u;Z=v}}return[X,Z]};
export function haunt(h,time){const early=Math.max(1-smooth(8.2,10.5,time),smooth(14.6,16.6,time)),s=h.seed;const pick=(k)=>{if(TEX&&early>.5&&/deer|hog|axis|javelina/.test(h.sp)&&hash2(s,k,6)<.45){const f=FEEDERS[hash2(s,k,7)*3|0],a=hash2(s,k,8)*TAU;return[f.x+Math.cos(a)*3.5,f.z+Math.sin(a)*3.5]}const c=hash2(s,k,1)<(SENSE[h.sp].water||0)?(hash2(s,k,2)<.5?{x:BOG.x,z:BOG.z,a:BOG.r,b:BOG.r,r:0}:{x:LAKE.x,z:LAKE.z,a:LAKE.r*1.25,b:LAKE.r*1.25,r:0}):(L=>L[hash2(s,k,3)*L.length|0])(CUTS.filter(c=>c.n!=='Camp'&&(!HOME[h.sp]||HOME[h.sp].test(c.n))));const a=hash2(s,k,4)*TAU,e=.80+.35*hash2(s,k,5),u=Math.cos(a)*c.a*e,v=Math.sin(a)*c.b*e;return[c.x+u*Math.cos(c.r)-v*Math.sin(c.r),c.z+u*Math.sin(c.r)+v*Math.cos(c.r)]};
 const day=h.day||0,f=pick(day),a=hash2(s,day,9)*TAU,b=[f[0]+Math.cos(a)*170,f[1]+Math.sin(a)*170],q=early,w=20*Math.sin(time*2.1+s);let fd=TEX&&FEEDERS.some(c=>Math.hypot(c.x-f[0],c.z-f[1])<5)&&q>.8?.2:1,_=0,x=lerp(b[0],f[0],q)+w*fd,z=lerp(b[1],f[1],q)+w*.6*fd;const lim=LIMIT-25;x=clamp(x,-lim,lim);z=clamp(z,-lim,lim);for(let i=0;i<14&&(heightAt(x,z)<WL+.3||Math.hypot(x-CABIN.x,z-CABIN.z)<85);i++){x+=14*Math.cos(i*2.4+s);z+=14*Math.sin(i*2.4+s)}if(h.sp==='dall')for(let i=0;i<14&&heightAt(x,z)<118;i++){let bx=x,bz=z,bh=heightAt(x,z);for(let a=0;a<8;a++){const u=clamp(x+Math.cos(a*.785+s)*24,-lim,lim),v=clamp(z+Math.sin(a*.785+s)*24,-lim,lim),q=heightAt(u,v);if(q>bh){bh=q;bx=u;bz=v}}if(bx===x&&bz===z)break;x=bx;z=bz}if(sp(h.sp).small)[x,z]=open(x,z,s%7,70);if(h.o){const a=h.o*2.4+s,r=(2.2+1.5*Math.sqrt(h.o))*Math.max(.8,sp(h.sp).k);x+=Math.cos(a)*r;z+=Math.sin(a)*r}return[x,z]}
export class Mind{
 constructor(b,herd){this.b=b;this.h=herd;this.st='feed';this.t=2+Math.random()*6;this.aw=0;this.S=SENSE[b.species];this.K=sp(b.species);this.goal=null;this.th=0;this.look=0;this.sp=0;this.dir=b.h;this.why=''}
 solid(W){return W?.forest&&((p,r)=>{W.forest.collide(p,r);W.under.collide(p,r)})}
 go(st,t=5){this.st=st;this.t=t}
 // It stands its ground and tells you so before it comes. Back off and it lets you go
 warn(W){const T=W.pace.maul>.8?2.4:W.pace.maul>.6?3.2:4;this.go('warn',T);this.wt=0;this.d0=this.d;W.onWarn(this.b)}
 sense(dt,W){const b=this.b,p=W.player,dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz)||1;let a=0;this.d=d;const ux=dx/d,uz=dz/d;const mult=W.pace.sense;
  // scent rides the wind in a widening cone
  const ws=W.wind.s,c=(ux*W.wind.x+uz*W.wind.z);const cone=smooth(.72,.97,c)*smooth(.2,1.2,ws)+.35*smooth(18,4,d);const sc=cone*Math.exp(-d/(this.S.nose*mult*(.55+.12*ws)))*1.6;
  const nr=p.noise*(W.wet?.6:1)*(1-.05*ws)*this.S.ear*(.6+.5*mult);const so=nr>d?Math.pow(1-d/nr,.7)*1.45:0;
  // sight fades with distance; a crouched, slow or half-hidden shape is worth much less, and a feeding head is down
  let si=0;const er=this.S.eye*(W.light*.65+.35)*mult*1.25;if(d<er||d<12){const f=b.fwd({x:0,y:0,z:0,set(x,y,z){this.x=x;this.z=z;return this}}),ang=f.x*-ux+f.z*-uz;if(ang>-.72||d<9){const cov=W.forest.cover(p,{x:b.x,z:b.z});si=2.1*Math.pow(p.show,.6)*(p.hid?.22:1)*(1-cov)*(this.b.want.neck>.8?.6:1)*Math.max(d<12?.5:0,1-d/er)}}
  const top=Math.max(sc,so,si);a=top+.35*(sc+so+si-top);this.why=top===sc?'scent':top===so?'sound':'sight';
  // suspicion rises toward what it senses and drains away; it only bolts once it is sure
  if(a>this.aw)this.aw+=(Math.min(2,a)-this.aw)*(1-Math.exp(-dt*.75));else this.aw=Math.max(a*.8,this.aw-dt*.13);return a}
 shotHeard(d,W,can){this.lost=can?W.clock:-99;if(d<900){if(this.K.small)d*=1.3;d*=1+.55*(1-Math.min(1,W.pace.sense));this.aw=Math.max(this.aw,d<240?1.3:d<500?.8:.45);this.src=[W.player.x,W.player.z]}}
 spook(x,z,far,quiet){far??=this.W?.pace.flee??120;const b=this.b;this.src=[x,z];this.go('flee',0);this.run=far*(.8+Math.random()*.7);this.ran=0;const a=Math.atan2(b.z-z,b.x-x)+(Math.random()-.5)*(this.W&&this.W.clock-(this.lost??-99)<4?3.6:.9);this.dir=Math.atan2(Math.sin(a),-Math.cos(a)); this.sp=lerp(...this.S.flee,Math.random());const g=b.herd?.g;if(g&&!quiet)for(const o of this.W?.beasts||[])if(o!==b&&o.herd?.g===g&&o.alive&&o.mind.st!=='flee'&&o.mind.st!=='fly'&&o.mind.st!=='charge')setTimeout(()=>o.alive&&o.mind.spook(x+(b.x-o.x)*.2,z+(b.z-o.z)*.2,far,1),80+Math.random()*700);if(this.K.bird){const d=Math.hypot(b.x-x,b.z-z);if(d<55||Math.random()<.35)this.launch();}}
 // Birds: up through the canopy, a long flat glide, then down running
 launch(){const b=this.b;this.st='fly';this.t=0;this.fd=130+Math.random()*150;this.ran=0;this.sp=lerp(...this.K.fly,Math.random());this.top=this.b.species==='turkey'?7+Math.random()*5:b.species==='bobwhite'?2.2+Math.random()*1.6:3.5+Math.random()*3.5;this.W?.sound({turkey:'tflush',bobwhite:'bobwhite_flush',ptarmigan:'ptarmigan_flush'}[b.species]||'gflush',b)}
 update(dt,W){this.W=W;const b=this.b,p=W.player,w=b.want,S=this.S;this.t-=dt;if(!b.alive)return;const v=b.vit;
  if(b.hits.length&&!b.rig.fall){const eff=this.st==='flee'||this.st==='charge'?1:this.st==='down'?.02:.2;v.tick(dt,eff);if(!v.up||!v.alive){const run=b.v>3.5;b.v0=b.v;b.collapse(b.hits.at(-1).find.instant?'drop':/^(wbed|down)$/.test(this.st)&&b.rig.s.lie>.6?'bed':run?'run':'fold',{solid:this.solid(W)});b.want={v:0};b.v=0;b.alive=false;b.downAt={x:b.x,z:b.z,t:W.clock};W.onDown(b);return}}
  if(this.st==='down'){ // spine hit or stunned: on the ground but alive
   // no use of the back legs, or of the front: it still tries to get away on the pair that works, then gives out
   if(this.crawl>0&&!this.K.bird){this.crawl-=dt;const go=this.crawl>0&&Math.sin(b.rig.t*2.1)>-.55;w.lie=0;w.drag=this.front?0:1;w.plow=this.front?1:0;w.effort=1;w.neck=this.front?0:-.15;w.head=.1;w.pin=1;w.swoon=0;const tv=go?S.walk*(this.front?.75:1.05):0;b.v=damp(b.v,tv,3,dt);w.v=b.v;b.h+=clamp(wrap(this.dir-b.h),-.9*dt,.9*dt);const q={x:b.x-Math.cos(b.h)*b.v*dt,z:b.z+Math.sin(b.h)*b.v*dt};W.forest.collide(q,b.halfW);if(heightAt(q.x,q.z)>WL+.05){b.x=q.x;b.z=q.z}b.step(dt);return}
   w.drag=w.plow=0;w.v=0;b.v=0;w.lie=1;w.neck=.2+.3*Math.sin(b.rig.t*1.7);w.head=0;if(!this.stay&&this.t<0){w.lie=0;this.spook(p.x,p.z,260)}b.step(dt);return}
  if(W.tick&&this.st!=='flee'&&this.st!=='fly'&&this.st!=='charge'&&this.st!=='warn')this.sense(.25,W);
  w.neck=0;w.head=0;w.yaw=0;w.lie=0;w.tail=0;w.effort=0;w.snap=0;w.ears=0;w.chew=0;w.pin=0;w.flare=0;w.fly=0;w.glide=0;w.trunk='hang';w.hunch=w.swoon=w.drag=w.plow=w.low=w.tilt=0;let tv=0;const hurt=b.hits.length>0;
  const toP=wrap(Math.atan2(p.z-b.z,-(p.x-b.x))-b.h);
  if(!hurt&&this.st!=='flee'&&this.st!=='fly'&&this.st!=='charge'&&this.st!=='warn'){if(this.aw>1&&this.S.tight&&this.d>this.S.tight*(1+W.pace.sense*.5)){this.aw=.98;if(this.st!=='freeze')this.go('freeze',5)}else if(this.aw>1){if(this.K.charge&&this.d<this.K.charge*1.5&&!this.bluff&&Math.random()<W.pace.charge){this.warn(W)}else{this.spook(p.x,p.z);const al=ALARM[b.species];if(al)W.sound(al,b)}}else if(this.aw>.58&&this.st!=='alert'&&this.st!=='freeze'){this.go('alert',4+Math.random()*4)}}
  switch(this.st){
   case'feed':w.neck=S.graze;w.head=b.species==='deer'?-.15:-.1;w.chew=1;if(b.species==='elephant')w.trunk='feed';if(b.species==='kudu'){w.neck=this.low?1.55:-.18;w.head=this.low?-.1:.25}if(this.t<0){const r=Math.random();this.low=Math.random()<.4;if(r<S.sit)this.go('look',2+Math.random()*3);else if(r<.92&&!/fox|coyote|wolf/.test(b.species)||!this.h){const a=Math.random()*TAU,k=(6+Math.random()*16)*(this.K.small?.45:1);this.goal=[b.x+Math.cos(a)*k,b.z+Math.sin(a)*k];const ld=this.h&&this.h.o&&W.beasts.find(o=>o.herd?.g===this.h.g&&!o.herd.o&&o.alive);if(ld&&Math.hypot(ld.x-b.x,ld.z-b.z)>9*Math.max(1,this.K.k))this.goal=[ld.x+Math.cos(a)*3*Math.max(1,this.K.k),ld.z+Math.sin(a)*3*Math.max(1,this.K.k)];if(this.K.small)this.goal=open(...this.goal,a,3.5);this.go('walk',14)}else this.go('travel',60)}break;
   case'look':w.neck=-.12;w.yaw=this.look;if(Math.random()<dt*.6)this.look=(Math.random()-.5)*2;if(this.t<0)this.go('feed',5+Math.random()*9);break;
   case'walk':case'travel':{if(this.st==='travel'&&!this.goal)this.goal=haunt(this.h,W.time);const g=this.goal;if(!g){this.go('feed',5);break}const dx=g[0]-b.x,dz=g[1]-b.z,d=Math.hypot(dx,dz);this.dir=Math.atan2(dz,-dx);tv=S.walk*(this.st==='travel'?1.35:1);w.neck=/bear|grizzly/.test(b.species)?.35:.12;if(d<Math.min(2.5,1.1+this.K.k)||this.t<0){this.goal=null;const mid=W.time>9.8&&W.time<14.5&&coverAt(b.x,b.z,0)>.35;this.go(mid&&Math.random()<.5?'bed':'feed',6+Math.random()*10)}break}
   case'freeze':w.neck=.25;w.lie=.55;w.pin=1;w.yaw=0;if(this.d<S.tight*(.7+.6*W.pace.sense)&&this.aw>.3)this.spook(p.x,p.z,60);else if(this.t<0){if(this.aw<.4)this.go('feed',5);else this.t=2}break;
   case'fly':{b.v=b.v||0;tv=this.sp;w.fly=1;this.ran+=b.v*dt;const u=this.ran/this.fd,clear=heightAt(b.x+Math.sin(0)-Math.cos(b.h)*12,b.z+Math.sin(b.h)*12)-heightAt(b.x,b.z);const h=this.top*Math.min(1,this.ran/22)+Math.max(0,clear);w.glide=u>.45&&u<.92?1:0;if(u<.86)b.alt=damp(b.alt,h,1.8,dt);else b.alt=Math.max(0,b.alt-dt*(1.2+b.alt*.9));if(hurt&&Math.random()<dt*.12*b.hits.length)this.fd=0;if(u>.86&&b.alt<.06){b.alt=0;this.go('flee',0);this.run=30+Math.random()*40;this.ran=0;this.sp=S.flee[0]}break}
   case'bed':w.lie=1;w.neck=.05;w.yaw=this.look*.8;if(Math.random()<dt*.25)this.look=(Math.random()-.5)*2;if(this.t<-60-Math.random()*200)this.go('travel',60);break;
   case'alert':w.neck=-.34;w.head=.18;if(b.species==='elephant'){w.neck=-.12;w.flare=1;w.trunk='up'}else if(/buffalo|bison/.test(b.species)){w.neck=-.22;w.head=.3};w.yaw=clamp(toP,-1.45,1.45);w.snap=1;w.ears=.3;if(b.species==='deer')w.tail=.12;if(Math.abs(toP)>1.6&&this.aw>.5)this.dir=b.h+Math.sign(toP)*.9;if(this.t<0){if(this.aw<.25)this.go('feed',4);else this.go('alert',3);if(this.aw>.85&&!hurt&&Math.random()<.22*Math.min(1.4,W.pace.sense))this.spook(p.x,p.z)}break;
   case'come':{const g=this.goal,dx=g[0]-b.x,dz=g[1]-b.z,d=Math.hypot(dx,dz);this.dir=Math.atan2(dz,-dx);tv=(this.t%7<2)?0:S.walk*1.5;if(!tv){w.neck=-.25;w.yaw=Math.sin(b.rig.t)*.5}if(d<18||this.t<0){this.go('look',6);this.goal=null}break}
   case'flee':{const e=hurt?clamp(1-Math.max(0,.75-v.blood)*2.2-(1-clamp(v.o2))*.35,.22,1):1;const lm=Math.max(...b.rig.limp);tv=this.sp*e*(1-lm*.45)*(this.gutted?.55:1);if(hurt){const o=clamp(1-v.res/v.res0*1.6);w.swoon=o*o;tv*=1-.8*o*o;w.low=this.chest?1:0;if(this.gutted)w.hunch=.8;if(this.neckHit)w.tilt=this.neckHit}w.tail=b.species==='deer'?(hurt?.15:1):/fox|coyote|wolf/.test(b.species)?.32:/kudu|axis/.test(b.species)?.5:/hog|rhino/.test(b.species)?.7:0;if(this.S.tight){w.pin=1;if(this.t<.2&&Math.random()<dt*5)this.dir+=(Math.random()-.5)*1.6}if(this.K.bird)w.neck=.25;if(b.species==='elephant')w.flare=.35;w.effort=1;w.neck=hurt?.12:-.05;w.head=.05;w.stagger=hurt?smooth(6,0,v.res)*.9:0;this.ran+=b.v*dt;if(this.t<0){this.t=.6+Math.random();this.dir+=(Math.random()-.5)*(hurt?.7:.45)}if(this.ran>this.run){if(hurt){this.go(v.q>.10||v.blood<.8?'wbed':'wwalk',20)}else{this.aw=.5;this.go('alert',7)}}break}
   case'wwalk':tv=S.walk*.8;w.neck=.35;w.stagger=.3;if(this.gutted)w.hunch=1;if(this.neckHit)w.tilt=this.neckHit;w.swoon=.5*smooth(.8,.55,v.blood);if(this.t<0)this.go('wbed',30);break;
   case'wbed':w.lie=1;w.neck=.15+.2*smooth(.8,.5,v.blood);w.stagger=0;w.effort=.4;if(this.d<(v.blood<.62?9:38)&&W.tick&&W.forest.cover(p,{x:b.x,z:b.z})<.75&&p.noise>5&&!this.pushed){this.pushed=1;this.spook(p.x,p.z,150)}if(W.tick)this.d=Math.hypot(b.x-p.x,b.z-p.z);break;
   case'warn':{const d=Math.hypot(b.x-p.x,b.z-p.z),K=this.K;this.d=d;this.dir=Math.atan2(p.z-b.z,-(p.x-b.x));tv=0;w.pin=1;w.yaw=clamp(toP,-1.2,1.2);w.neck={moose:.30,buffalo:-.18,elephant:-.12,rhino:.32,hog:.16,javelina:-.05,bear:.12,akmoose:.30,grizzly:.12,bison:-.18}[b.species]??.1;w.head=.10*Math.sin(b.rig.t*5);w.effort=1;if(b.species==='elephant'){w.flare=1;w.trunk='up'}this.wt+=dt;if(this.wt>1.15){this.wt=0;W.onWarn(b,1);if(d<K.charge*1.5)tv=.0}if(d>this.d0+4.5||d>K.charge*2.1){this.bluff=1;this.aw=.6;if(Math.random()<.5){W.sound(K.sound||'huff',b);this.go('alert',5)}else this.spook(p.x,p.z)}else if(this.t<0||d<Math.max(2.6,K.charge*.35)){this.go('charge',6);W.onCharge(b)}break}
   case'charge':{const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz);this.dir=Math.atan2(dz,-dx);tv=S.flee[0]*(b.species==='elephant'?1.1:.95);w.neck={moose:.45,buffalo:-.05,elephant:-.05,rhino:.25,hog:.1,javelina:-.1,akmoose:.45,bison:-.05}[b.species]??.1;if(/buffalo|bison/.test(b.species))w.head=.35;if(b.species==='elephant'){w.flare=1;w.trunk='tuck'}w.pin=1;w.effort=1;if(d<1.5+b.len*.32){if(Math.random()<W.pace.maul){W.onMaul(b);this.bluff=1;this.spook(p.x,p.z)}else{this.bluff=1;W.sound(this.K.sound||'huff',b);this.spook(p.x,p.z)}}else if(this.t<0){this.bluff=1;this.spook(p.x,p.z)}break}}
  if(this.st!=='flee')w.stagger=w.stagger||0;
  // steer
  let turn=wrap(this.dir-b.h);const fast=b.v>3;if(tv>.05||Math.abs(turn)>.5&&this.st==='alert'){const mr=(fast?2.2:1.6)*dt,dt_=clamp(turn,-mr,mr);b.h+=dt_;w.turn=clamp(turn*1.2,-1,1);if(tv<.05&&Math.abs(dt_)>1e-4)tv=.35}else w.turn=0;
  b.v=damp(b.v,tv,fast||tv>3?2.4:3,dt);if(b.v<.02)b.v=0;w.v=b.v;const fx=-Math.cos(b.h),fz=Math.sin(b.h);
  if(b.v>0){let nx=b.x+fx*b.v*dt,nz=b.z+fz*b.v*dt;const q={x:nx+fx*.6*b.hgt,z:nz+fz*.6*b.hgt},ox=q.x,oz=q.z;if(b.alt<2){W.forest.collide(q,Math.min(.9,b.halfW*.9));if(!b.alt)W.under.collide(q,Math.min(.8,b.halfW*.8))}const px=q.x-ox,pz=q.z-oz;if(px||pz){nx+=px*.7;nz+=pz*.7;const side=Math.sign(fx*pz-fz*px)||1;b.h-=side*dt*(fast?3.4:2.2)*1}
   if(heightAt(nx+fx*3,nz+fz*3)<WL-.35*Math.min(1.6,this.K.k)&&!b.alt||Math.abs(nx)>LIMIT+20||Math.abs(nz)>LIMIT+20){b.h+=dt*3.4;this.dir=b.h+.6}b.x=nx;b.z=nz}
  b.step(dt)}
 away(p){const b=this.b,a=Math.atan2(b.z-p.z,b.x-p.x)+(Math.random()-.5)*.8;this.dir=Math.atan2(Math.sin(a),-Math.cos(a))}
 // What the hit does to its body in the first second, by where it landed and how hard it was hit for its size
 flinch(r){const b=this.b,R=b.rig,f=r.find;if(!R.jolt||f.instant)return;const k=clamp(Math.sqrt(r.EdepJ/Math.max(4,b.lb*.4536))/6.5,.15,1.5),d=r.path[0],e=r.path[Math.min(4,r.path.length-1)],side=Math.sign((e.x-d.x)*Math.sin(b.h)+(e.z-d.z)*Math.cos(b.h))||1,fw=b.fwd(new b.grp.position.constructor()),at=((r.entry.x-b.x)*fw.x+(r.entry.z-b.z)*fw.z)/b.len;
  R.jolt((at>0?1:-1)*.9*k,side*1.5*k,-.5*k,.8*k);const lg=f.legs.filter(l=>l[2]>.55);if(lg.length){R.react('buckle');R.jolt(lg.some(l=>l[0]==='front')?1.8:-1.8,side*1.2,0,1.6)}
  else if(f.heart||f.lung.some(l=>l>.04)&&r.entry.y<b.y+b.hgt*.68)R.react('kick');else if(f.gut||f.liver)R.react('hump');
  if(f.heart||f.lung.some(l=>l))this.chest=1;if((f.gut||f.liver)&&!this.chest)this.gutted=1;if(at>.42&&!f.broken.length||f.frac?.some(z=>/Jaw|Neck/.test(z.part.n)))this.neckHit=side}
 struck(r,W){const b=this.b,f=r.find,p=W.player;for(const [e,s,a,g]of f.legs){const i=(e==='front'?0:2)+(s==='left'?0:1);if(a>=b.rig.limp[i]&&b.rig.sg)b.rig.sg[i]=g??0;b.rig.limp[i]=Math.max(b.rig.limp[i],a)}
  this.flinch(r)
  if(f.instant){b.collapse('drop',{brain:f.instant==='brain',solid:this.solid(W)});b.alive=false;b.vit.up=false;b.vit.alive=false;b.want={v:0};b.v=0;b.downAt={x:b.x,z:b.z,t:W.clock};W.onDown(b);return}
  if(f.down==='spine'){this.go('down',999);this.stay=1;this.front=0;this.crawl=f.cordAt==='back'?4+Math.random()*9:0;this.away(p);return}if(f.down==='stun'||(b.rig.limp[0]>.9&&b.rig.limp[1]>.9)||(b.rig.limp[2]>.9&&b.rig.limp[3]>.9)){const fr=b.rig.limp[0]>.9&&b.rig.limp[1]>.9,rr=b.rig.limp[2]>.9&&b.rig.limp[3]>.9;this.go('down',f.down==='stun'?2+Math.random()*9:60);this.stay=fr||rr?1:0;this.front=fr?1:0;this.crawl=fr||rr?6+Math.random()*10:0;this.away(p);return}
  if(this.K.hurtCharge&&b.vit.forecast(1)>18&&W.dist<45+this.K.k*14&&Math.random()<W.pace.charge*1.6*this.K.hurtCharge){this.go('charge',8);W.onWarn(b);W.onCharge(b);return}
  if(this.K.stand&&!f.broken.length&&Math.random()<this.K.stand){this.go('alert',3+Math.random()*5);this.aw=.7;b.want.stagger=.4;setTimeout(()=>{if(b.alive&&this.st==='alert')this.spook(p.x,p.z,80+Math.random()*90)},3500);return}
   if(this.K.bird&&this.st==='fly'){this.fd=Math.min(this.fd,this.ran+15+Math.random()*60);return}if(this.K.bird&&f.broken.some(x=>/wing|humerus/i.test(x))){this.spook(p.x,p.z,120);if(this.st==='fly'){this.go('flee',0);this.run=140}return}
  this.spook(p.x,p.z,f.gut&&!f.lung.some(l=>l)?110:f.cut.length||f.heart||f.lung.some(l=>l)?400:240)}
}
