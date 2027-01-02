// A round in the air: flies in real time through wind, brush, trees, targets and animals.
import {Bullet,zeroAngle,muzzleVel,air,MOA,YD,FPS,IN,JFT,GR} from '../sim/ballistics.js';
import {dia} from '../sim/data.js';
import {heightAt,coverAt,waterAt} from '../world/terrain.js';
import {rng,gauss,noise2,clamp,lerp} from '../core/util.js';
const CAMP=air({t:9,p:1002,h:.6});const zc=new Map;
export function boreAngle(load,rifle,zeroYd,sh){const k=[load.id,rifle.key||rifle.id,zeroYd,sh.toFixed(2)].join();if(!zc.has(k))zc.set(k,zeroAngle(load,rifle,zeroYd*YD,CAMP,sh));return zc.get(k)}
export function windAt(W,p,h){const c=coverAt(p.x,p.z,0),g=1+.55*(noise2(W.t*.22+p.x*.006,p.z*.006,5)-.5)*2*.7+.3*(noise2(W.t*.9,p.x*.02+9,6)-.5)*2*.5;const s=W.wind.s*g*(1-.62*c)*clamp(.55+.16*Math.log(Math.max(.4,h)*3),.35,1.25);return{x:W.wind.x*s,y:0,z:W.wind.z*s}}
export class Shot{
 // eye: camera position, f/u/r: camera forward, up, right unit vectors
 constructor(W,{load,rifle,eye,f,u,r,sh,zero,el,wi,seed,by}){this.W=W;this.load=load;this.rifle=rifle;this.seed=seed;const R=this.rnd=rng(seed);const a=this.air=air({t:W.temp,p:1008-eye.y*.12,h:W.wet?.95:.65}),v=muzzleVel(load,rifle,W.temp,gauss(R)),b=boreAngle(by||load,rifle,zero,sh)+el*MOA,moa=(load.pel?3:Math.max(.22,rifle.moa*.36+load.moa*.25))*MOA,dx=gauss(R)*moa*.62+wi*MOA,dy=b+gauss(R)*moa*.62;const d={x:f.x+u.x*dy+r.x*dx,y:f.y+u.y*dy+r.y*dx,z:f.z+u.z*dy+r.z*dx},n=Math.hypot(d.x,d.y,d.z);const H=sh*IN,o={x:eye.x-u.x*H+f.x*.75,y:eye.y-u.y*H+f.y*.75,z:eye.z-u.z*H+f.z*.75};this.o=o;this.b=new Bullet(load,rifle,o,{x:d.x/n*v,y:d.y/n*v,z:d.z/n*v},a,{lat:45.6,north:{x:0,z:-1},wind:windAt(W,o,1.6)});this.v0=v;this.pts=[{x:o.x,y:o.y,z:o.z,t:0,v}];this.brush=[];this.done=null;this.tried=new Set}
 // advance; returns an event when it strikes something
 step(dt){const B=this.b,W=this.W;if(this.done)return this.done;let left=dt;while(left>1e-6&&!this.done){const seg=Math.min(left,.008),n=Math.max(1,Math.ceil(seg/.001)),a={x:B.p.x,y:B.p.y,z:B.p.z};const w=windAt(W,B.p,Math.max(.3,B.p.y-heightAt(B.p.x,B.p.z)));for(let i=0;i<n;i++)B.step(seg/n,w);left-=seg;this.check(a,B.p);this.pts.push({x:B.p.x,y:B.p.y,z:B.p.z,t:B.t,v:B.speed()});if(B.t>4||Math.hypot(B.p.x-this.o.x,B.p.z-this.o.z)>1700)this.done={k:'gone'}}return this.done}
 check(a,p){const W=this.W,B=this.b,dx=p.x-a.x,dy=p.y-a.y,dz=p.z-a.z,L=Math.hypot(dx,dy,dz);if(L<1e-6)return;const d={x:dx/L,y:dy/L,z:dz/L};let best=null;const set=(t,e)=>{if(t<=L&&(!best||t<best.t))best={t,...e}};
  for(let i=1;i<=3;i++){const t=L*i/3,h=heightAt(a.x+d.x*t,a.z+d.z*t);if(a.y+d.y*t<h){let lo=L*(i-1)/3,hi=t;for(let k=0;k<7;k++){const m=(lo+hi)/2;if(a.y+d.y*m<heightAt(a.x+d.x*m,a.z+d.z*m))hi=m;else lo=m}set(hi,{k:'ground'});break}const wy=waterAt(a.x+d.x*t,a.z+d.z*t);if(h<wy&&a.y+d.y*t<wy){set(t,{k:'water'});break}}
  const tr=W.forest.rayTrunk(a,d,L);if(tr)set(tr.t,{k:'tree',tr});const rk=W.under.rayRock(a,d,L);if(rk)set(rk.t,{k:'rock'});const wl=W.park?.ray(a,d,L);if(wl)set(wl.t,{k:'wall',st:wl.st});
  const tg=W.camp?.hit(a,p,dia(this.load));if(tg)set(tg.f*L,{k:tg.kind,tg});
  for(const b of W.beasts){const s=b.sphere();if(this.load.pel)s.r+=this.load.pel.s*MOA*2.6*B.dist;const ex=s.x-a.x,ey=s.y-a.y,ez=s.z-a.z,m=ex*d.x+ey*d.y+ez*d.z;if(m<-s.r||m>L+s.r)continue;const q=ex*ex+ey*ey+ez*ez-m*m;if(q>s.r*s.r)continue;if(this.tried.has(b))continue;const BK=Math.max(2.4,s.r+.3),o={x:a.x+d.x*(m-BK),y:a.y+d.y*(m-BK),z:a.z+d.z*(m-BK)};const r=this.load.pel?b.pattern(o,d,this.load,B.speed(),rng(this.seed^b.id^7),B.dist+m,BK):b.trace(o,d,this.load,B.speed(),rng(this.seed^b.id^7));if(!r){this.tried.add(b);continue}const t=m-BK+Math.hypot(r.entry.x-o.x,r.entry.y-o.y,r.entry.z-o.z);if(best&&best.t<t)continue;best={t,k:'beast',b,r,d}}
  if(best){best.p={x:a.x+d.x*best.t,y:a.y+d.y*best.t,z:a.z+d.z*best.t};best.d=d;best.v=B.speed();best.dist=Math.hypot(best.p.x-this.o.x,best.p.y-this.o.y,best.p.z-this.o.z);
   if(best.k==='tree'){const K=this.load.gr*GR/(Math.PI/4*Math.pow(dia(this.load)*IN*1.45,2)),deep=K*best.v*best.v/2/34e6;if(best.tr.chord<deep){const k=Math.sqrt(1-best.tr.chord/deep);this.brush.push({k:'Went through a '+(best.tr.r*200).toFixed(0)+' cm tree',p:best.p});const s=(this.rnd()-.5)*.03,q=(this.rnd()-.5)*.03;B.v.x=B.v.x*k+d.z*s*best.v;B.v.z=B.v.z*k-d.x*s*best.v;B.v.y=B.v.y*k+q*best.v;const j=best.t+best.tr.chord+.02;B.p.x=a.x+d.x*j;B.p.y=a.y+d.y*j;B.p.z=a.z+d.z*j;this.through=(this.through||[]).concat(best);return}}
   this.done=best;return}
  // twigs: low brush can tip a bullet
  const h=p.y-heightAt(p.x,p.z);if(h<2.4&&B.dist>12&&!this.load.pel){const c=coverAt(p.x,p.z,0)*(.6+.8*coverAt(p.x,p.z,1));if(this.rnd()<c*L*.00052*(h<1?1.6:1)){const k=(60/this.load.gr+.25)*(.6+this.rnd())*.0016;B.v.x+=(this.rnd()-.5)*2*k*B.speed();B.v.y+=(this.rnd()-.5)*2*k*B.speed();B.v.z+=(this.rnd()-.5)*2*k*B.speed();this.brush.push({k:'Clipped a twig at '+(B.dist/YD).toFixed(0)+' yd',p:{...p}})}}}
 // the rest of the pattern flies on past a bird it hit
 on(){const e=this.done;if(!this.load.pel||e?.k!=='beast')return false;this.took=(this.took||0)+1;if(this.took>4)return false;this.tried.add(e.b);Object.assign(this.b.p,e.p);this.done=null;return true}
 yards(){return(this.done?.dist||this.b.dist)/YD}
}
