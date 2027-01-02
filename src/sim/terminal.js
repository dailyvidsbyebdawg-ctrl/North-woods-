// Terminal ballistics. Marches a deforming bullet through the animal's actual posed anatomy in 2 mm steps.
import {CART,dia as calib} from './data.js';
import {FPS,GR,IN,JFT} from './ballistics.js';
import {sp} from './species.js';
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
// Bullet constructions. vm fps where expansion starts, vf fps for full expansion, e = expansion ratio, keep = weight kept after a fast hit,
// dl = depth (m) before it opens, ol = distance (m) it takes to open, brk = how easily it sheds lead at speed.
export const TUNE={inst:1};
export const BUILD={
 cup:{n:'Cup-and-core soft point',vm:1750,vf:2500,e:1.92,keep:.62,dl:.006,ol:.045,brk:1},
 flat:{n:'Flat-nose soft point',vm:1350,vf:2050,e:1.85,keep:.74,dl:.004,ol:.045,brk:.8},
 bonded:{n:'Bonded soft point',vm:1600,vf:2450,e:1.88,keep:.93,dl:.005,ol:.045,brk:.25},
 eldx:{n:'Tipped long-range hunting',vm:1600,vf:2450,e:1.98,keep:.56,dl:.012,ol:.05,brk:1.1},
 mono:{n:'All-copper hollow point',vm:1700,vf:2300,e:1.98,keep:.985,dl:.006,ol:.035,brk:.03,petal:1},
 part:{n:'Partitioned soft point',vm:1700,vf:2300,e:1.75,keep:.66,dl:.003,ol:.035,brk:.9,rear:1},
 aframe:{n:'Bonded partition',vm:1650,vf:2250,e:1.95,keep:.95,dl:.004,ol:.04,brk:.12},
 subx:{n:'Subsonic expanding',vm:850,vf:1040,e:1.75,keep:.95,dl:.012,ol:.06,brk:.1},
 match:{n:'Match open-tip',vm:1700,vf:2300,e:2.25,keep:.36,dl:.045,ol:.035,brk:1.7,erratic:1},
 tmk:{n:'Tipped match',vm:1550,vf:2200,e:2.2,keep:.32,dl:.018,ol:.028,brk:1.8},
 varm:{n:'Tipped varmint, breaks up',vm:1750,vf:2350,e:2.2,keep:.16,dl:.004,ol:.018,brk:2.6,burst:.068},
 jhp:{n:'Light hollow point',vm:1400,vf:2050,e:2.05,keep:.46,dl:.002,ol:.025,brk:1.5,burst:.075},
 fmj:{n:'Full metal jacket',vm:9999,vf:9999,e:1,keep:1,dl:.13,ol:.12,brk:.2,yaw:1},
 hard:{n:'Hard cast flat nose',vm:9999,vf:9999,e:1.06,keep:.97,dl:0,ol:.05,brk:.05,mep:.74},
 lrn:{n:'Plated lead round nose',vm:9999,vf:9999,e:1.02,keep:.99,dl:0,ol:.05,brk:.05,mep:1.3,sph:1},
 lrhp:{n:'Rimfire hollow point',vm:900,vf:1230,e:1.55,keep:.93,dl:.004,ol:.03,brk:.5},
 pellet:{n:'Lead shot',vm:9999,vf:9999,e:1.04,keep:.99,dl:0,ol:.05,brk:.05,mep:1,sph:1},
 psteel:{n:'Steel shot',vm:9999,vf:9999,e:1,keep:1,dl:0,ol:.05,brk:0,mep:1,sph:1,clean:1},
 pbis:{n:'Bismuth shot',vm:9999,vf:9999,e:1.02,keep:.97,dl:0,ol:.05,brk:.08,mep:1,sph:1,clean:1},
 ptung:{n:'Tungsten shot',vm:9999,vf:9999,e:1,keep:1,dl:0,ol:.05,brk:0,mep:1,sph:1,clean:1},
 slug:{n:'Rifled lead slug',vm:750,vf:1300,e:1.32,keep:.95,dl:0,ol:.05,brk:.3},
 hardslug:{n:'Hard lead slug',vm:1150,vf:2000,e:1.16,keep:.98,dl:0,ol:.05,brk:.10},
 solid:{n:'Non-expanding solid',vm:9999,vf:9999,e:1,keep:1,dl:0,ol:.05,brk:0,mep:.66}};
// rho kg/m3, s strength Pa, el pressure for temporary cavity Pa, tear = share of the temporary cavity that stays torn, bone flag
export const TIS={
 hide:{rho:1100,s:9e6,el:3e6,tear:.03,c:'#8a5a3c'},fat:{rho:930,s:.5e6,el:.8e6,tear:.08},muscle:{rho:1060,s:.95e6,el:.68e6,tear:.13,c:'#8e2f2a'},
 lung:{rho:430,s:.15e6,el:.26e6,tear:.40},heart:{rho:1060,s:1.0e6,el:.62e6,tear:.50},liver:{rho:1060,s:.45e6,el:.55e6,tear:.52},gut:{rho:1020,s:.28e6,el:.75e6,tear:.16},brain:{rho:1040,s:.2e6,el:.45e6,tear:.95},kidney:{rho:1050,s:.5e6,el:.55e6,tear:.5},spleen:{rho:1060,s:.4e6,el:.55e6,tear:.5},airsac:{rho:260,s:.1e6,el:.24e6,tear:.3},
 cord:{rho:1040,s:.4e6,el:.5e6,tear:.9},artery:{rho:1050,s:1.2e6,el:.8e6,tear:.3},aorta:{rho:1050,s:1.2e6,el:.8e6,tear:.35},vein:{rho:1050,s:.9e6,el:.7e6,tear:.35},airway:{rho:300,s:1.5e6,el:.8e6,tear:.2},
 rib:{rho:1450,s:55e6,el:3e6,tear:.1,bone:1},bone:{rho:1500,s:62e6,el:3e6,tear:.1,bone:1},spine:{rho:1550,s:72e6,el:3e6,tear:.12,bone:1},scapula:{rho:1700,s:88e6,el:3e6,tear:.1,bone:1},legbone:{rho:1750,s:78e6,el:3e6,tear:.1,bone:2},skull:{rho:1700,s:85e6,el:3e6,tear:.1,bone:1}};
const PRI={cord:9,brain:9,heart:7,aorta:8,artery:8,vein:7,kidney:6,spleen:4,airsac:1.5,skull:5,spine:6,legbone:6,scapula:6,rib:6,bone:6,liver:4,airway:5,lung:3,gut:3};
// Ray against a triangle soup. Calls hit(t, entering) for each crossing.
export function castTris(P,I,i0,ic,o,d,hit,tmax){const ox=o.x,oy=o.y,oz=o.z,dx=d.x,dy=d.y,dz=d.z;for(let i=i0;i<i0+ic;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ax=P[a],ay=P[a+1],az=P[a+2],e1x=P[b]-ax,e1y=P[b+1]-ay,e1z=P[b+2]-az,e2x=P[c]-ax,e2y=P[c+1]-ay,e2z=P[c+2]-az;const px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-14&&det<1e-14)continue;const inv=1/det,tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dx*qx+dy*qy+dz*qz)*inv;if(v<0||u+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*inv;if(t>-1e-6&&t<tmax)hit(t,det>0,i,u,v)}}
// Collapse raw crossings to in/out spans. Where a seam hides one side, the span runs to the crossing that was seen
// inside: the ray starts within the body, so begin at the number of walls still to leave (a leg nested in the chest counts twice)
const spans=(h,inside)=>{h.sort((a,b)=>a.t-b.t);const o=[];let depth=inside?Math.max(0,h.reduce((n,x)=>n+(x.e?-1:1),0)):0,s=0;for(const x of h){if(x.e){if(depth++===0)s=x.t}else if(depth>0){if(--depth===0)o.push([s,x.t])}else if(!o.length)o.push([0,x.t]);else o.at(-1)[1]=x.t}if(depth>0&&h.length)o.push([s,Math.max(s+.02,h.at(-1).t)]);return o};
// Where the line runs inside one organ. It is cast from well behind the start, so every wall is seen and each way in has a way out.
// If a wall slips between two triangles the count is off: move the line a hair and look again rather than call everything before it organ.
const ballsOf=an=>new Map(an.parts.map(p=>{let a=9e9,b=9e9,c=9e9,x=-9e9,y=-9e9,z=-9e9;const P=an.P;for(let i=p.v0*3;i<(p.v0+p.vn)*3;i+=3){a=Math.min(a,P[i]);x=Math.max(x,P[i]);b=Math.min(b,P[i+1]);y=Math.max(y,P[i+1]);c=Math.min(c,P[i+2]);z=Math.max(z,P[i+2])}return[p,[(a+x)/2,(b+y)/2,(c+z)/2,((x-a)**2+(y-b)**2+(z-c)**2)/4+.0004]]}));
// The triangles that lie close to a line. A bullet bends by a hair, so the many looks ahead only need these
function along(P,I,i0,ic,o,d,rad){const L=[],ox=o.x,oy=o.y,oz=o.z,dx=d.x,dy=d.y,dz=d.z;for(let i=i0;i<i0+ic;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ax=P[a],ay=P[a+1],az=P[a+2];let e=(P[b]-ax)**2+(P[b+1]-ay)**2+(P[b+2]-az)**2;const f=(P[c]-ax)**2+(P[c+1]-ay)**2+(P[c+2]-az)**2;if(f>e)e=f;const x=ax-ox,y=ay-oy,z=az-oz,m=x*dx+y*dy+z*dz,q=x*x+y*y+z*z-m*m,r=rad+Math.sqrt(e);if(q<r*r)L.push(I[i],I[i+1],I[i+2])}return L}
const BK=4,JIT=[[0,0],[.0011,.0007],[-.0013,.0009],[.0006,-.0017],[-.0023,-.0011],[.0031,.0019]];
function organSpans(an,p,P,D,I=an.I,i0=p.i0,ic=p.ic){let best=null,bad=99;const ax=Math.abs(D.y)<.9?[-D.z,0,D.x]:[0,D.z,-D.y],n=Math.hypot(...ax),u=ax.map(v=>v/n),w=[D.y*u[2]-D.z*u[1],D.z*u[0]-D.x*u[2],D.x*u[1]-D.y*u[0]];
 for(const[a,b]of JIT){const h=[],o={x:P.x-D.x*BK+u[0]*a+w[0]*b,y:P.y-D.y*BK+u[1]*a+w[1]*b,z:P.z-D.z*BK+u[2]*a+w[2]*b};castTris(an.P,I,i0,ic,o,D,(t,e)=>h.push({t:t-BK,e}),14+BK);if(!h.length){if(!best||bad===99)return[];continue}
  h.sort((x,y)=>x.t-y.t);let d=0,lo=0,s=0,m=0;const q=[];for(const x of h){if(x.e){if(d++===0)s=x.t}else if(d>0){if(--d===0)q.push([s,x.t])}else m++}m+=d;if(d>0)q.push([s,s+.004]);if(m<bad){bad=m;best=q}if(!m)break}
 return best.filter(s=>s[1]>0)}
// body = {hide:{P,I}, an:{P,I,parts}, lb, species, scale} in world space (metres). Returns null on a clean miss.
export function shoot(body,o,d,load,v0,opt={}){
 const rnd=opt.rnd||Math.random,C=CART[load.c],B=BUILD[load.k],d0=calib(load)*IN,m0=load.gr*GR,vm=(load.vm||B.vm)*FPS,vfull=Math.max((load.vm||B.vm)+550,B.vf-(load.vm?(B.vm-load.vm):0))*FPS;
 const D={x:d.x,y:d.y,z:d.z},P={x:o.x,y:o.y,z:o.z},sizeK=Math.cbrt(body.lb/195);const {hide,an}=body;let cur=null;const balls=an.balls??=ballsOf(an);
 let nh=null,nb=null,np=new Map;// what lies near the line, found again only if the bullet has strayed from it
 const cast=inside=>{if(nb){const x=P.x-nb.x,y=P.y-nb.y,z=P.z-nb.z,m=x*nb.d.x+y*nb.d.y+z*nb.d.z;if(x*x+y*y+z*z-m*m>.0009||D.x*nb.d.x+D.y*nb.d.y+D.z*nb.d.z<.9986)nh=null}else nh=null;
  if(!inside)nh=null;else if(!nh){nb={x:P.x,y:P.y,z:P.z,d:{...D}};nh=along(hide.P,hide.I,0,hide.I.length,P,D,.075);np.clear()}
  const hh=[];if(nh)castTris(hide.P,nh,0,nh.length,P,D,(t,e,i,u,v)=>hh.push({t,e,i,u,v}),14);else castTris(hide.P,hide.I,0,hide.I.length,P,D,(t,e,i,u,v)=>hh.push({t,e,i,u,v}),14);const H=spans(hh.slice(),inside),parts=[];if(inside)for(const p of an.parts){const b=balls.get(p),ex=b[0]-P.x,ey=b[1]-P.y,ez=b[2]-P.z,em=ex*D.x+ey*D.y+ez*D.z;if(ex*ex+ey*ey+ez*ez-em*em>b[3])continue;let q;if(nh){let l=np.get(p);if(!l)np.set(p,l=along(an.P,an.I,p.i0,p.ic,P,D,.075));q=l.length?organSpans(an,p,P,D,l,0,l.length):[]}else q=organSpans(an,p,P,D);if(q.length)parts.push({p,s:q})}return{H,parts,raw:hh}};
 cur=cast();if(!cur.H.length)return null;
 const first=cur.raw.sort((a,b)=>a.t-b.t).find(x=>x.e)||cur.raw[0];const t0=first.t;P.x+=D.x*t0;P.y+=D.y*t0;P.z+=D.z*t0;const entry={x:P.x,y:P.y,z:P.z,tri:first.i,u:first.u,v:first.v};cur=cast(true);
 let v=v0,m=m0,dia=d0*(B.mep||.34),dmax=d0,open=0,depth=0,soft=0,yaw=0,inPart=null,exit=null,stopAt=null,off=0,tumble=false;const E0=.5*m*v*v,vi=v;
 const path=[],org=new Map,bones=[],events=[],frags=[];let Ethor=0,Epeak=0,maxTC=0,maxPC=0,neck=null;
 const vf=v0/FPS,ek=Math.pow(clamp((v0-vm)/(vfull-vm)),.55),will=v0>vm,erratic=B.erratic?(.55+.9*rnd()):1,emax=1+(B.e-1)*ek*(B.erratic?.6+.5*rnd():1),shed=will?(1-B.keep)*clamp(.25+.75*smooth(1900,3000,vf))*Math.min(1.15,ek+.15):0;
 const SP=sp(body.species),hideT=SP.hide,fatT=SP.fat*(body.species==='bear'?sizeK:1);
 const crit=body.an.parts.filter(p=>/^(cord|artery|aorta|vein|heart|brain|legbone)$/.test(p.t)),near=new Map;
 const rec=(p,vol,len,r,e)=>{const k=p.n;let q=org.get(k);if(!q)org.set(k,q={part:p,vol:0,len:0,r:0,E:0,at:depth,direct:0});q.vol+=vol;q.len+=len;q.r=Math.max(q.r,r);q.E+=e;return q};
 let thin=0,thinP=null,blast=0,guard=0,ent=0,lastBone=null,lastRe=0;const step0=.002;
 while(guard++<3000){
  // where are we?
  let hideIn=false,left=1e9;for(const s of cur.H){if(off>=s[0]-1e-4&&off<=s[1]){hideIn=true;left=s[1]-off;break}}
  if(!hideIn){const nx=cur.H.find(s=>s[0]>off);if(nx&&nx[0]-off<1.2){const g=nx[0]-off;P.x+=D.x*g;P.y+=D.y*g;P.z+=D.z*g;off=nx[0]+1e-4;ent=0;path.push({x:P.x,y:P.y,z:P.z,v,d:dmax,pc:0,tc:0,t:'air',m,o:open});continue}exit={x:P.x,y:P.y,z:P.z};break}
  let part=null,pr=-1;for(const q of cur.parts)for(const s of q.s)if(off>=s[0]&&off<=s[1]){const k=PRI[q.p.t]||1;if(k>pr){pr=k;part=q.p}}
  if(part&&part.t==='skull'){ // the case is a shell: bone near its walls, brain or sinus inside
   const s=cur.parts.find(q=>q.p===part).s.find(s=>off>=s[0]&&off<=s[1]),w=SP.skull*(rnd()*.2+.9);if(off-s[0]>w&&s[1]-off>w)part=null}
  // thin bones are crossed, not followed: a track that runs along inside a rib comes out of it
  if(part&&(part.t==='rib'||part.t==='scapula')){thin=part===thinP?thin+step0:0;thinP=part;if(thin>(part.t==='rib'?.022:.034)*Math.max(.35,sizeK))part=null}
  const sk=ent<hideT||left<hideT,ft=!sk&&!part&&(ent<hideT+fatT||left<hideT+fatT)&&fatT>0;const tn=sk?'hide':part?part.t:ft?'fat':'muscle',T=TIS[tn];
  let ds=step0;const wet=T.bone?.6:tn==='lung'||tn==='airsac'?.35:1;
  // deformation
  const dep=soft-B.dl*erratic;if(will&&dep>0&&open<1){open=Math.min(1,open+ds*wet/(B.ol*(ek>.8?.7:1.3)))}else if(will&&T.bone&&open<1)open=Math.min(1,open+ds*8);
  if(will&&open>0&&neck===null)neck=depth;
  if(B.yaw){const y=smooth(B.dl*.8,B.dl+B.ol,depth*(T.bone?2:1)+blast);yaw=Math.max(yaw,y);if(yaw>.5&&v0/FPS>2650&&load.gr<70&&!tumble){tumble=true;frags.push({depth,n:14});m*=.62;events.push({depth,k:'frag',t:'Jacket broke at the cannelure while tumbling'})}}
  soft+=ds*wet;
  const lose=shed*m0*(ds*wet/(B.burst?B.burst*Math.cbrt(m0/3.6e-3):.11))*smooth(B.burst?1200:1500,B.burst?2300:2700,v/FPS)*(open>.15?1:0);if(lose>0&&m>m0*(1-shed)*.98){m-=lose;blast=Math.min(1,blast+lose/m0*2.2)}
  if(T.bone&&will&&B.brk>.2){m-=m0*.0022*B.brk*(ds/.002)*smooth(1200,2600,v/FPS)*(T.bone===2?1.4:1)}m=Math.max(m,m0*(B.burst?.13:.18));
  dmax=B.yaw?d0*(1+yaw*(1-Math.abs(((depth-B.dl-B.ol)%.36)/.18-.6))*Math.min(2.3,load.len*IN/d0*.55)):d0*(1+(emax-1)*open)*Math.pow(clamp(m/(m0*.62),.45,1),.33);
  const face=B.yaw?dmax*(.36+.64*yaw):open>.05?d0*(B.mep||.34)+(dmax-d0*(B.mep||.34))*Math.min(1,open*1.25):d0*(B.mep||.34),A=Math.PI*face*face/4,Cd=.425;
  const F=A*(B.sph?1+Math.pow(.0052/d0,2.1)*.20:1)*(.5*T.rho*Cd*v*v+T.s*(B.sph?1:1)*(tn==='hide'&&left<hideT&&depth>.05?1.15:1));let dE=F*ds,K=.5*m*v*v;
  if(dE>=K){dE=K;v=0}else v=Math.sqrt(2*(K-dE)/m);
  // cavities
  const Ep=dE/ds*(1+blast*.55),tc=Math.min(.24,Math.sqrt(Ep/(Math.PI*(TIS[tn].bone?TIS.muscle.el:T.el)))),vk=tn==='liver'||tn==='brain'||tn==='heart'||tn==='lung'?smooth(190,560,v):smooth(420,820,v);
  const fr=blast*smooth(400,800,v)*(tn==='lung'?.030:.018)*(B.burst?1.35:1);let pc=dmax*.5*(T.bone?1.15:.92)+tc*(T.bone?TIS.muscle.tear:T.tear)*vk+fr+(lastBone!==null&&depth-lastBone<.09?.010*sizeK*(1-(depth-lastBone)/.09)*smooth(300,700,v):0);if(tn==='hide')pc=Math.min(pc,.5*dmax+.012);
  if(!T.bone&&tn!=='hide'){maxTC=Math.max(maxTC,tc);maxPC=Math.max(maxPC,pc)}Epeak=Math.max(Epeak,Ep);
  if(part){const q=rec(part,Math.PI*pc*pc*ds,ds,pc,dE);q.direct=1;if(part!==inPart)events.push({depth,k:T.bone?'bone':'organ',t:part.n,v:v/FPS})}else rec({n:ft?'Fat':sk?'Hide':'Muscle',t:tn},Math.PI*pc*pc*ds,ds,pc,dE);inPart=part;
  // nerves and vessels beside the track
  if(guard%3===0)for(const c of crit){if(c===part)continue;{const b=balls.get(c),m=Math.sqrt(b[3])+.16*sizeK;if((b[0]-P.x)**2+(b[1]-P.y)**2+(b[2]-P.z)**2>m*m)continue}let best=9;for(let i=c.v0;i<c.v0+c.vn;i++){const dx=an.P[i*3]-P.x,dy=an.P[i*3+1]-P.y,dz=an.P[i*3+2]-P.z,q=dx*dx+dy*dy+dz*dz;if(q<best)best=q}best=Math.sqrt(best);const e=near.get(c.n);if(best<.16*sizeK&&(!e||best-pc<e.gap))near.set(c.n,{part:c,gap:best-pc,dist:best,tc,pc,depth,p:{x:P.x,y:P.y,z:P.z},v})}
  if(T.bone){if(lastBone===null||bones.at(-1)?.part!==part)bones.push({part,depth,E:0,p:{x:P.x,y:P.y,z:P.z}});bones.at(-1).E+=dE;lastBone=depth}
  path.push({x:P.x,y:P.y,z:P.z,v,d:dmax,pc,tc,t:tn,part:part?.n,m,o:open,dE,yaw});
  depth+=ds;off+=ds;ent+=ds;P.x+=D.x*ds;P.y+=D.y*ds;P.z+=D.z*ds;
  if(v<=(left<hideT*2?62:18)){stopAt={x:P.x,y:P.y,z:P.z,skin:left<hideT*2.5};break}
  // deflection
  const wob=(T.bone?.016*Math.sqrt(T.bone):.0009)*(open<.3&&!B.mep?1.3:1)*(d0*.0117/m0*1.0)*(420/Math.max(120,v))*(1+yaw*2);const g=()=>(rnd()+rnd()+rnd()-1.5)*wob;D.x+=g();D.y+=g();D.z+=g();const n=Math.hypot(D.x,D.y,D.z);D.x/=n;D.y/=n;D.z/=n;
  if((T.bone&&off-lastRe>.012)||off-lastRe>.05){cur=cast(true);off=0;lastRe=0;if(!cur.H.length||cur.H[0][0]>.004){if(!cur.H.length){exit={x:P.x,y:P.y,z:P.z};break}}else{const b=1e-3;off=b}
   off=0}
 }
 const Eout=exit?.5*m*v*v:0;
 const r={load,build:B,entry,exit,stop:stopAt,path,organs:[...org.values()],bones,events,near:[...near.values()],v0,vi:vi/FPS,vout:exit?v/FPS:0,E0:E0*JFT,Edep:(E0-Eout)*JFT,EdepJ:E0-Eout,depth,pen:depth/IN,mass:m/GR,keep:m/m0,exp:dmax/IN,ratio:dmax/d0,open,opened:open>.5,neck:neck===null?null:neck/IN,tc:maxTC*2/IN,pc:maxPC*2/IN,frag:1-m/m0,yaw};
 assess(r,body);return r}
// How badly each bone broke, from the energy it took for its size. 0 chipped, 1 cracked, 2 broken, 3 shattered
export const SEV=['chipped','cracked','broken','shattered'];
function fractures(r,sk){const by=new Map,S=sk*sk;for(const b of r.bones){const q=by.get(b.part.n);if(q)q.E+=b.E;else by.set(b.part.n,{part:b.part,E:b.E,depth:b.depth})}
 for(const q of by.values()){const t=q.part.t,x=q.E/S,rib=t==='rib';q.sev=x<4?0:x<(rib?9:18)?1:x<(rib?60:t==='legbone'?150:190)?2:3;q.how=q.sev>=2&&t==='scapula'&&q.sev<3?'punched through':q.sev>=2&&rib?(q.sev>2?'blown out':'cut through'):q.sev===2&&/spine/.test(t)?'broken through':SEV[q.sev];q.bits=q.sev<1?1:q.sev<2?3:Math.min(60,Math.round((q.sev>2?16:6)+Math.sqrt(x)*.9))}
 for(const b of r.bones){const q=by.get(b.part.n);b.sev=q.sev;b.bits=q.bits}
 // A hard stretch close by can crack a long bone the bullet never touched
 for(const n of r.near)if(n.part.t==='legbone'&&!by.has(n.part.n)&&n.gap<.011*sk&&n.tc>.085*sk)by.set(n.part.n,{part:n.part,E:0,depth:n.depth,sev:1,how:'cracked by the shock',bits:0,p:n.p});
 return[...by.values()]}
const vol=(r,re,k='n')=>r.organs.filter(o=>re.test(o.part[k]));
// Turn physical damage into anatomy-level findings
export function assess(r,body){const SP=sp(body.species),sz=clamp(Math.cbrt(body.lb/195),.2,1.6);const kg=body.lb*.4536,f=r.find={},lungs=body.an.parts.filter(p=>p.t==='lung'),sc=body.vol||1;const frac=n=>{const o=r.organs.find(o=>o.part.n===n);return o?clamp(o.vol*1e6/(o.part.ml*sc)):0};
 f.lung=lungs.map(l=>frac(l.n));f.heart=frac('Heart');const hN=r.near.find(n=>n.part.n==='Heart');if(!f.heart&&hN&&hN.gap<.014*sz)f.heart=hN.tc>.035*sz&&hN.gap<.010*sz?.06:.03;f.heartR=r.organs.find(o=>o.part.n==='Heart')?.r||0;f.liver=frac('Liver');f.gut=r.organs.filter(o=>o.part.t==='gut').reduce((a,o)=>a+clamp(o.vol*1e6/(o.part.ml*sc))+.02,0);f.kidney=r.organs.filter(o=>o.part.t==='kidney').length;f.brain=frac('Brain');const bN=r.near.find(n=>n.part.n==='Brain');if(bN&&bN.gap<.028*sz&&r.organs.some(o=>o.part.t==='skull'))f.brain=Math.max(f.brain,.25);
 f.airway=!!r.organs.find(o=>o.part.t==='airway');
 f.cord=0;f.cordAt=null;f.shock=0;for(const n of r.near)if(n.part.t==='cord'){const spine=r.organs.some(o=>o.part.t==='spine');if(n.gap<(spine?.016*sz:.001)){f.cord=1;f.cordAt=n.part.n.startsWith('Neck')?'neck':'back'}else if(n.gap<n.tc*.55)f.shock=Math.max(f.shock,clamp(1-n.gap/(n.tc*.55))*(spine?1:.75))}
 for(const o of r.organs)if(o.part.t==='cord'){f.cord=1;f.cordAt=o.part.n.startsWith('Neck')?'neck':'back'}
 f.cut=[];const cuts=new Set;for(const o of r.organs)if(/artery|aorta|vein/.test(o.part.t))cuts.add(o.part);for(const n of r.near)if(/artery|aorta|vein/.test(n.part.t)&&n.gap<0)cuts.add(n.part);f.cut=[...cuts];
 f.frac=fractures(r,Math.cbrt(body.lb/195));f.broken=f.frac.filter(b=>b.part.t!=='rib'&&b.sev>=2).map(b=>b.part.n);const seg=n=>/shoulder blade|humerus|femur|pelvis/.test(n)?0:/radius|tibia|ulna/.test(n)?1:/foot/.test(n)?3:2;f.ribs=[...new Set(r.bones.filter(b=>b.part.t==='rib').map(b=>b.part.n))];
 f.legs=[];for(const s of['left','right']){if(f.broken.some(b=>new RegExp('^'+s+' (humerus|radius|cannon bone|foot bones|shoulder blade)').test(b)))f.legs.push(['front',s,/shoulder blade/.test(f.broken.join())&&!f.broken.some(b=>new RegExp('^'+s+' (humerus|radius|cannon)').test(b))?.6:1]);if(f.broken.some(b=>new RegExp('^'+s+' (femur|tibia|hind)').test(b)))f.legs.push(['rear',s,1]);}if(f.broken.some(b=>/pelvis/.test(b)))f.legs.push(['rear',f.broken.find(b=>/pelvis/.test(b)).split(' ')[0],.8]);
 for(const b of f.frac){const m=/^(left|right) (.+)/.exec(b.part.n);if(!m||b.sev!==1||!/legbone|scapula/.test(b.part.t))continue;const e=/femur|tibia|hind|pelvis/.test(m[2])?'rear':'front';if(!f.legs.some(l=>l[0]===e&&l[1]===m[1]))f.legs.push([e,m[1],.35])}
 // which joint gave way, highest break first: 0 shoulder or hip bone, 1 forearm or shin, 2 cannon, 3 foot
 for(const l of f.legs){const b=f.frac.filter(b=>b.sev>=(l[2]<.5?1:2)&&b.part.n.startsWith(l[1])&&(/femur|tibia|hind|pelvis/.test(b.part.n)?'rear':'front')===l[0]&&/legbone|scapula|bone/.test(b.part.t)).sort((a,b)=>seg(a.part.n)-seg(b.part.n))[0];l[3]=b?seg(b.part.n):0;l[4]=b?.sev??2}
 f.eThor=(r.all||r.path).reduce((a,p)=>a+(/lung|heart|aorta|rib/.test(p.t)?p.dE||0:0),0);
 // blood loss, share of resting cardiac output
 let q=.004+Math.min(.05,r.organs.filter(o=>o.part.t==='muscle').reduce((a,o)=>a+o.vol,0)*1e6/3500/(kg/88));const src=[];const add=(n,v)=>{q+=v;src.push([n,v])};
 if(f.heart)add('heart',clamp(.35+f.heart*2.2+f.heartR*18,0,1.35));
 for(const c of f.cut){const n=c.n;add(n.toLowerCase(),/Aorta|Pulmonary/.test(n)?1.15:/Vena/.test(n)?.7:/carotid/.test(n)?.42:/jugular/.test(n)?.24:/femoral/.test(n)?.30:/brachial/.test(n)?.22:.1)}
 f.lung.forEach((l,i)=>{if(l)add(lungs[i].n.toLowerCase(),clamp(.15+l*3.2,0,.62))});if(f.liver)add('liver',clamp(.07+f.liver*1.5,0,.42));if(f.kidney)add('kidney',.13*f.kidney);if(r.organs.some(o=>o.part.t==='spleen'))add('spleen',.16);if(f.gut)add('gut',.018);
 f.bleed=q;f.src=src.sort((a,b)=>b[1]-a[1]);f.o2=1;f.lung.forEach(l=>{if(l)f.o2-=.5*(.46+.54*clamp(l*6))});if(f.airway)f.o2=Math.min(f.o2,.35);f.pump=f.heart?clamp(1-(.62+f.heart*3+f.heartR*14)):1;if(f.cut.some(c=>/Aorta|Pulmonary/.test(c.n)))f.pump=Math.min(f.pump,.12);
 // instant incapacitation
 const need=SP.need*TUNE.inst;f.instant=null;if(f.brain>.06||(f.brain>0&&SP.small))f.instant='brain';else if(f.cord&&f.cordAt==='neck')f.instant='neck';else if((f.heart>.05||f.heartR>.013*sz)&&f.eThor>need)f.instant='heart';else if(f.eThor>need*3.3&&f.lung.every(l=>l>.03)&&(f.shock>.2||f.broken.some(b=>/humerus|shoulder/.test(b))))f.instant='shoulder';else if(SP.small&&r.EdepJ>SP.need*25)f.instant='shock';
 f.down=f.instant||(f.cord?'spine':f.shock>.38?'stun':null);
 f.zone=f.brain?'Brain':f.cord?(f.cordAt==='neck'?'Neck, spine':'Spine'):f.heart?'Heart':f.lung.every(l=>l)?'Both lungs':f.lung.some(l=>l)?(f.liver?'One lung and liver':'One lung'):f.liver?'Liver':f.gut?'Gut':f.cut.length?f.cut[0].n:f.broken.length?f.broken[0]:'Muscle';f.zone=f.zone[0].toUpperCase()+f.zone.slice(1);
 // blood trail character
 f.blood=f.heart||f.cut.some(c=>/artery|Aorta|Pulm/i.test(c.n))?'arterial':f.lung.some(l=>l)?'lung':f.liver?'liver':f.gut?'gut':'muscle';f.trail=clamp((r.exit?1:.42)*(.10+Math.min(1,q)*1.25)*(r.exit&&r.exit.y>r.entry.y+.12?.7:1)*(f.blood==='gut'?.45:1));
 r.meat=clamp(r.organs.filter(o=>o.part.t==='muscle').reduce((a,o)=>a+o.vol,0)*1e6*2.4/(kg*1000*.40)+(f.gut?.10:0)+r.bones.length*.004,0,.6);return f}
// Many pellets, one wound: joins the traced pellets (k = pellets that hit for each one traced) into a single result
export function pattern(rs,k,body){const sc=r=>(r.find.instant?9:0)+r.find.heart*4+(r.find.cord?3:0)+r.find.bleed+r.find.lung.reduce((a,l)=>a+l,0),m={...rs.slice().sort((a,b)=>sc(b)-sc(a))[0]},org=new Map;for(const r of rs)for(const o of r.organs){const key=o.part.n+(o.part.v0??''),q=org.get(key);if(q){q.vol+=o.vol*k;q.len+=o.len||0}else org.set(key,{...o,vol:o.vol*k})}
 m.organs=[...org.values()];m.near=rs.flatMap(r=>r.near).sort((a,b)=>a.gap-b.gap);m.bones=rs.flatMap(r=>r.bones);m.all=rs.flatMap(r=>r.path);m.EdepJ=rs.reduce((a,r)=>a+r.EdepJ,0)*k;m.Edep=rs.reduce((a,r)=>a+r.Edep,0)*k;m.E0=rs.reduce((a,r)=>a+r.E0,0)*k;m.exit=m.exit||rs.find(r=>r.exit)?.exit||null;m.pellets=Math.round(rs.length*k);m.others=rs.filter(r=>r.entry!==m.entry).map(r=>r.entryRest);assess(m,body);return m}
// Living physiology. Call tick each second (dt in s). effort 0 rest .. 1 full flight.
export class Vitals{constructor(species,lb){this.kg=lb*.4536;this.blood=1;this.co=sp(species).flow/.070/60;this.q=0;this.o2=1;this.pump=1;this.res=sp(species).res;this.res0=this.res;this.alive=true;this.up=true;this.t=0;this.sepsis=0}
 hit(f){const c=.62;this.q=this.q?this.q+f.bleed*c:f.bleed;this.o2=Math.max(0,this.o2-(1-f.o2));this.pump=Math.min(this.pump,f.pump);if(f.gut)this.sepsis=Math.max(this.sepsis,1);if(f.brain>.06||(f.cord&&f.cordAt==='neck')){this.res=0;this.brain=1}}
 // co: fraction of blood volume pumped per second at rest
 tick(dt,effort){if(!this.alive)return;this.t+=dt;const flow=this.co*(1+effort*2.3)*Math.max(.25,this.pump)*clamp((this.blood-.25)/.5,.1,1);const clot=this.q<.045?Math.exp(-this.t/130):this.q<.12?Math.exp(-this.t/1100):1;{const d=this.q*flow*dt*clot;this.blood-=d;this.shed=(this.shed||0)+d}if(this.sepsis)this.blood-=dt*.55/(5.5*3600);
  const perf=this.pump*clamp((this.blood-.52)/.26)*Math.pow(clamp(this.o2),.8),demand=.30+.26*effort;if(perf<demand)this.res-=dt*(1-perf/demand)*1.15;else this.res=Math.min(this.res0,this.res+dt*.2);
  if(this.res<=0){this.up=false;if(this.res<-this.res0*.9||this.brain)this.alive=false}if(this.blood<.45)this.alive=false}
 // seconds until collapse if it runs, then until it would drop at rest
 forecast(effort=1,max=4*3600){const c=Object.assign(Object.create(Vitals.prototype),this);let t=0,dt=.25;while(c.up&&c.alive&&t<max){c.tick(dt,t<40?effort:.08);t+=dt;if(t>120)dt=5}return t>=max?Infinity:t}}
// Uniform 10% gel for the ammo bench
export function gel(load,rifle,v){const s=.17,L=2.2,P=[],I=[];const box=[[-s,-s,0],[s,-s,0],[s,s,0],[-s,s,0],[-s,-s,L],[s,-s,L],[s,s,L],[-s,s,L]].flat();const q=[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,3,6,2,3,7,6,0,4,7,0,7,3,1,2,6,1,6,5];return shoot({hide:{P:box,I:q},an:{P:[],I:[],parts:[]},lb:195,species:'gel'},{x:.002,y:.003,z:-.5},{x:0,y:0,z:1},load,v,{rnd:()=>.5})}
