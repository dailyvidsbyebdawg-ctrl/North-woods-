// External ballistics: point-mass flight with standard drag curves, real air, wind, spin drift, aerodynamic jump and Coriolis.
import {G1,G7} from './drag.js';
import {CART,dia} from './data.js';
export const FPS=.3048,GR=6.479891e-5,IN=.0254,YD=.9144,JFT=.737562,MOA=Math.PI/10800;
const mk=T=>{const n=501,o=new Float32Array(n);for(let i=0;i<n;i++){const m=i*.01;let k=0;while(k<T.length/2-2&&T[k*2+2]<m)k++;const a=T[k*2],b=T[k*2+2],t=Math.min(1,Math.max(0,(m-a)/(b-a)));o[i]=T[k*2+1]+(T[k*2+3]-T[k*2+1])*t}return o};
const D1=mk(G1),D7=mk(G7);
const cd=(t,m)=>{m=Math.min(4.98,m)*100;const i=m|0;return t[i]+(t[i+1]-t[i])*(m-i)};
// Air from temperature (C), pressure (hPa at site), humidity 0..1
export function air({t=8,p=1005,h=.6}={}){const K=t+273.15,pv=h*6.1078*Math.pow(10,7.5*t/(t+237.3));return{rho:(p-pv)*100/(287.058*K)+pv*100/(461.495*K),c:331.3*Math.sqrt(K/273.15)*(1+.0016*h),t,p}}
export const STD=air({t:15,p:1013.25,h:0});
export function muzzleVel(load,rifle,tempC=8,rnd=0){const c=CART[load.c];return(load.mv+(rifle.bbl-(load.bb||c.barrel))*c.fpi+(tempC-21)*1.1+rnd*load.sd)*FPS}
// Miller stability
export function stability(load,rifle,v,a){if(!rifle.tw)return 1.5;const c=dia(load),L=load.len/c,t=rifle.tw/c;let s=30*load.gr/(t*t*Math.pow(c,3)*L*(1+L*L));s*=Math.cbrt(v/FPS/2800);return s*(STD.rho/a.rho)}
export class Bullet{
 // pos/vel are plain {x,y,z}. windAt(pos)->{x,y,z} m/s. up is +y, twist is right-hand.
 constructor(load,rifle,pos,vel,a,opt={}){this.load=load;this.rifle=rifle;this.p={...pos};this.v={...vel};this.a=a;this.t=0;this.dist=0;this.dead=false;this.tab=load.g7?D7:D1;this.k=a.rho*Math.PI/(8*703.0696*(load.g7||load.bc));
  const sp=Math.hypot(vel.x,vel.y,vel.z);this.sg=stability(load,rifle,sp,a);const h=Math.hypot(vel.x,vel.z)||1;this.r={x:-vel.z/h,z:vel.x/h};this.sd=0;this.v0=sp;this.cor=opt.lat===undefined?45.6:opt.lat;this.north=opt.north||{x:0,z:-1};
  if(opt.jump!==false&&opt.wind&&rifle.tw){const cw=(opt.wind.x*this.r.x+opt.wind.z*this.r.z)/.44704,L=load.len/dia(load),j=(.01*this.sg-.0024*L+.032)*-cw*MOA;this.v.y+=j*sp} // right-to-left wind lifts a right-twist bullet
 }
 speed(){return Math.hypot(this.v.x,this.v.y,this.v.z)}
 step(dt,wind){const v=this.v,p=this.p;const acc=(vx,vy,vz)=>{const rx=vx-(wind?wind.x:0),ry=vy-(wind?wind.y||0:0),rz=vz-(wind?wind.z:0),s=Math.hypot(rx,ry,rz),q=-this.k*cd(this.tab,s/this.a.c)*s;return[rx*q,ry*q-9.80665,rz*q]};
  const a1=acc(v.x,v.y,v.z),h=dt/2,mx=v.x+a1[0]*h,my=v.y+a1[1]*h,mz=v.z+a1[2]*h,a2=acc(mx,my,mz);
  // Coriolis
  const w=7.292e-5,la=this.cor*Math.PI/180,N=this.north,wy=w*Math.sin(la),wx=N.x*w*Math.cos(la),wz=N.z*w*Math.cos(la);a2[0]+=-2*(wy*mz-wz*my);a2[1]+=-2*(wz*mx-wx*mz);a2[2]+=-2*(wx*my-wy*mx);
  p.x+=mx*dt;p.y+=my*dt;p.z+=mz*dt;v.x+=a2[0]*dt;v.y+=a2[1]*dt;v.z+=a2[2]*dt;this.t+=dt;this.dist+=Math.hypot(mx,my,mz)*dt;
  // Litz spin drift, applied as a slow sideways walk to the right
  if(!this.rifle.tw)return;const s=1.25*(this.sg+1.2)*Math.pow(this.t,1.83)*IN;const d=s-this.sd;this.sd=s;p.x+=this.r.x*d;p.z+=this.r.z*d}
}
// Bore angle (rad above the line of sight) for a zero at range m
export function zeroAngle(load,rifle,zero,a=air(),sh=null,v0=null){const v=v0??muzzleVel(load,rifle,a.t),H=(sh??1.6)*IN;let el=.001;for(let i=0;i<7;i++){const y=dropAt(load,rifle,el,zero,a,H,v);el-=y/zero}return el}
function dropAt(load,rifle,el,x,a,H,v){const b=new Bullet(load,rifle,{x:0,y:-H,z:0},{x:Math.cos(el)*v,y:Math.sin(el)*v,z:0},a,{jump:false,lat:0});while(b.p.x<x&&b.t<4){const dt=Math.min(.001,(x-b.p.x)/Math.max(50,b.v.x));if(dt<1e-7)break;b.step(dt,null)}return b.p.y}
// Range card. wind = full-value crosswind m/s from the left
export function table(load,rifle,{zero=100*YD,a=air(),sh=1.6,wind=4.4704,step=50*YD,max=600*YD,by=null}={}){const v=muzzleVel(load,rifle,a.t),el=by?zeroAngle(by,rifle,zero,a,sh):zeroAngle(load,rifle,zero,a,sh,v),out=[];const b=new Bullet(load,rifle,{x:0,y:-sh*IN,z:0},{x:Math.cos(el)*v,y:Math.sin(el)*v,z:0},a,{jump:false,lat:0}),w=new Bullet(load,rifle,{x:0,y:-sh*IN,z:0},{x:Math.cos(el)*v,y:Math.sin(el)*v,z:0},a,{jump:false,lat:0});for(let r=0;r<=max+.1;r+=step){while(b.p.x<r&&b.t<5){b.step(Math.max(1e-6,Math.min(.001,(r-b.p.x)/b.v.x)),null);w.step(Math.max(1e-6,Math.min(.001,(r-w.p.x)/w.v.x)),{x:0,y:0,z:wind});if(r-b.p.x<1e-3)break}const s=b.speed();out.push({r,yd:r/YD,v:s/FPS,e:.5*load.gr*GR*s*s*JFT,drop:b.p.y/IN,moa:r?-b.p.y/r/MOA:0,mil:r?-b.p.y/r*1000:0,drift:(w.p.z-b.p.z)/IN,t:b.t,mach:s/a.c})}return out}
