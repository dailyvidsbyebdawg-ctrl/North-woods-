// Heightfield, land cover, roads, water. 2 m cells over 2048 m.
import * as THREE from 'three';
import {clamp,lerp,smooth,fbm,noise2,hash2} from '../core/util.js';
import {patch,DAPPLE,shadeSun,VPARS} from '../core/env.js';
// SAV: open country (savanna and Texas share its engine). TEX: the Texas brush country
export let SAV=false,TEX=false;
export const HALF=1024,CELL=2,N=1025,WL=17.5;
export const LAKE={x:-400,z:270,r:225},CABIN={x:150,z:-690},BOG={x:330,z:470,r:125},LIMIT=985;
export const CUTS=[{x:-90,z:-430,a:150,b:85,r:.5,n:'North cut'},{x:560,z:-180,a:180,b:95,r:-.35,n:'East cut'},{x:80,z:120,a:95,b:70,r:.9,n:'Burnt field'},{x:-640,z:-360,a:120,b:80,r:.2,n:'Beech ridge meadow'},{x:640,z:760,a:140,b:90,r:.7,n:'South field'},{x:150,z:-690,a:62,b:50,r:0,n:'Camp'},{x:-150,z:720,a:110,b:62,r:-.6,n:'Old farm'}];
// Sight-in lane beside camp, 300 yards and a backstop
export const RANGE={x0:166,z0:-664,x1:166+290*Math.cos(.16),z1:-664+290*Math.sin(.16),dx:Math.cos(.16),dz:Math.sin(.16)};
export const LINE={x0:-1100,z0:-120,x1:1100,z1:170,w:21};
const ROADPTS=[[1080,-820],[820,-760],[520,-700],[300,-715],[190,-700],[60,-640],[-60,-560],[-120,-440],[-60,-300],[60,-200],[110,-60],[90,110],[150,300],[180,520],[60,640],[-120,700],[-330,720],[-560,640],[-760,500],[-820,250],[-780,-20],[-690,-240],[-560,-420],[-380,-520],[-200,-520],[-120,-440]];
const SPUR=[[110,-60],[300,-90],[480,-150],[650,-210],[840,-260],[1080,-300]];
export const H=new Float32Array(N*N),COVER=new Uint8Array(1024*1024*4),roadD=new Float32Array(N*N).fill(99);
const lineD=(x,z)=>{const dx=LINE.x1-LINE.x0,dz=LINE.z1-LINE.z0,L=Math.hypot(dx,dz);return Math.abs((x-LINE.x0)*dz-(z-LINE.z0)*dx)/L};
export function rawH(x,z){if(TEX)return rawT(x,z);if(SAV)return rawS(x,z);
 const e=fbm(x/760+9.3,z/760+4.1,3,1),r=1-Math.abs(2*fbm(x/430+3.7,z/430-8.2,3,7)-1);
 let h=22+64*smooth(.22,.82,e)+30*r*r*smooth(.3,.7,e)+7*(fbm(x/105,z/105,3,12)-.5)+1.7*(fbm(x/24,z/24,2,20)-.5)+.5*(noise2(x/6.5,z/6.5,31)-.5);
 const dx=x-LAKE.x,dz=z-LAKE.z,an=Math.atan2(dz,dx),R=LAKE.r*(1+.24*Math.sin(an*2+1)+.13*Math.sin(an*3+.4)+.07*Math.sin(an*7+2)),d=Math.hypot(dx,dz)/R;
 if(d<2){const shore=WL+.35+(h-WL)*.05;h=lerp(shore,h,smooth(1.04,1.9,d));h=lerp(WL-6,h,smooth(.35,1.03,d))}
 const b=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r;if(b<1.9){const f=21+.5*(noise2(x/7,z/7,3)-.5);h=lerp(f,h,smooth(.8,1.8,b))}
 const c=Math.hypot(x-CABIN.x,z-CABIN.z);if(c<90)h=lerp(38+.2*noise2(x/5,z/5,9),h,smooth(26,88,c));
 return h}
export const cutAt=(x,z)=>{let m=0;for(const c of CUTS){const dx=x-c.x,dz=z-c.z,q=Math.cos(c.r),s=Math.sin(c.r),u=(dx*q+dz*s)/c.a,v=(-dx*s+dz*q)/c.b,d=Math.hypot(u,v)+(fbm(x/38,z/38,2,40)-.5)*.42;m=Math.max(m,1-smooth(.86,1.05,d))}
 const l=lineD(x,z)+(noise2(x/14,z/14,41)-.5)*5;m=Math.max(m,1-smooth(LINE.w-2,LINE.w+3,l));
 const b=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r+(fbm(x/30,z/30,2,43)-.5)*.4;m=Math.max(m,1-smooth(.8,1,b));const u=(x-RANGE.x0)*RANGE.dx+(z-RANGE.z0)*RANGE.dz,w=Math.abs(-(x-RANGE.x0)*RANGE.dz+(z-RANGE.z0)*RANGE.dx);if(u>-12&&u<300)m=Math.max(m,1-smooth(8,11,w));return m};
const spline=(P,closed)=>{const out=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),n=Math.ceil(L/1.5);for(let k=0;k<n;k++){const t=k/n,f=(a,b,c,d)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}out.push(P.at(-1));return out};
export let ROAD=spline(ROADPTS),ROAD2=spline(SPUR),RIVER=null;
// ---------- second map: dry-season savanna. Same grid and engine, different land.
export const KOPJES=[{x:-560,z:-420,r:95,h:30},{x:610,z:330,r:80,h:24},{x:-120,z:660,r:70,h:20},{x:380,z:-300,r:52,h:14},{x:-700,z:420,r:60,h:17}];
const RIVPTS=[[-1080,-160],[-860,-120],[-700,-10],[-560,40],[-450,150],[-330,170],[-230,200],[-90,250],[40,330],[180,350],[300,300],[430,210],[560,170],[700,60],[860,40],[1080,-60]];
const riverD=new Float32Array(N*N);
// ---------- third map: South Texas brush country. Straight clearings are cut through the brush so you can see game cross
export const SENDEROS=[[[-820,-250],[620,-470]],[[-300,-860],[-60,640]],[[-760,560],[860,250]],[[470,-820],[640,820]]];
const CREEK=[[-1080,420],[-880,380],[-720,300],[-600,190],[-460,140],[-330,60],[-190,20],[-60,-60],[90,-90],[220,-40],[330,50],[470,90],[620,60],[760,-40],[900,-60],[1080,-150]];
// corn feeders, and the box blinds that look at them (r: the way the window faces)
export const FEEDERS=[{x:-196,z:-372},{x:120,z:196},{x:-404,z:548}],BLINDS=[{x:-112,z:-318},{x:52,z:122},{x:-330,z:602}].map((b,i)=>({...b,r:Math.atan2(FEEDERS[i].x-b.x,FEEDERS[i].z-b.z)}));
const segD=(x,z,[a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
export const senderoAt=(x,z)=>{let d=99;for(const s of SENDEROS)d=Math.min(d,segD(x,z,s));return 1-smooth(6.5,9.5,d+(noise2(x/9,z/9,45)-.5)*3)};
function setTexas(){Object.assign(LAKE,{x:-210,z:350,r:66});Object.assign(BOG,{x:360,z:330,r:52});LINE.w=-900;
 KOPJES.splice(0,KOPJES.length,{x:-620,z:-520,r:150,h:22},{x:650,z:-640,r:130,h:18},{x:690,z:520,r:120,h:16},{x:-700,z:760,r:140,h:20},{x:40,z:-330,r:80,h:9});
 CUTS.splice(0,CUTS.length,{x:-180,z:-390,a:170,b:95,r:.3,n:'Axis flats'},{x:540,z:-300,a:200,b:120,r:-.2,n:'Pronghorn pasture'},{x:110,z:180,a:115,b:75,r:.7,n:'Quail flat'},{x:-640,z:-40,a:140,b:85,r:.2,n:'West pasture'},{x:560,z:690,a:170,b:100,r:.5,n:'South pasture'},{x:-430,z:560,a:120,b:80,r:-.4,n:'Hog thicket'},{x:150,z:-690,a:62,b:50,r:0,n:'Camp'});
 ROAD=spline([[1080,-740],[860,-730],[640,-700],[430,-715],[270,-722],[160,-712],[40,-660],[-90,-610],[-240,-600],[-400,-520],[-470,-370],[-500,-200],[-480,-40],[-420,120],[-360,260],[-300,440],[-220,600],[-60,720],[160,760],[400,720],[600,600],[760,430],[850,240],[1080,160]]);
 ROAD2=spline([[-480,-40],[-300,-120],[-120,-160],[60,-190],[260,-180],[430,-130],[600,-110],[780,-160],[930,-300],[960,-500],[860,-730]]);RIVER=spline(CREEK)}
let noB=0;const rawF=b=>{if(b.y===undefined){noB=1;b.y=rawT(b.x,b.z);noB=0}return b.y}; // level ground under each blind
function rawT(x,z){let h=30+19*smooth(.24,.82,fbm(x/900+5.2,z/900+1.4,3,1))+7*(fbm(x/230,z/230,3,12)-.5)+1.4*(fbm(x/52,z/52,2,20)-.5)+.28*(noise2(x/7,z/7,31)-.5);
 for(const k of KOPJES){const d=Math.hypot(x-k.x,z-k.z)/k.r*(1+.5*(fbm(x/70,z/70,2,51)-.5));if(d<1.5)h+=k.h*(1-smooth(.05,1.2,d))}
 // limestone benches: the hillsides step up in ledges a few feet high
 const m=smooth(37,43,h)*.72,q=h/2.6+.35*(noise2(x/46,z/46,57)-.5),f=q-Math.floor(q);h=lerp(h,(Math.floor(q)+smooth(.36,.78,f))*2.6,m);
 const dx=x-LAKE.x,dz=z-LAKE.z,an=Math.atan2(dz,dx),R=LAKE.r*(1+.10*Math.sin(an*2+.6)+.05*Math.sin(an*5)),d=Math.hypot(dx,dz)/R;if(d<3.4){h=lerp(WL+.5+(d>1?(d-1)*3.4:0),h,smooth(1.02,3.4,d));h=lerp(WL-1.9,h,smooth(.45,1.04,d));const dam=Math.exp(-Math.pow((d-1.32)/.16,2))*smooth(.2,.75,Math.cos(an-.9));h+=dam*3.0}
 const b=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r;if(b<2.4)h=lerp(29.6+.25*noise2(x/4,z/4,3),h,smooth(.7,2.4,b));
 const c=Math.hypot(x-CABIN.x,z-CABIN.z);if(c<90)h=lerp(38+.15*noise2(x/5,z/5,9),h,smooth(26,88,c));if(!noB)for(const b of BLINDS){const q=Math.hypot(x-b.x,z-b.z);if(q<9)h=lerp(rawF(b),h,smooth(2.2,9,q))}return Math.max(h,d<1.7?-99:WL+1.4)}
export function setMap(m){TEX=m==='texas';SAV=m==='savanna'||TEX;if(!SAV)return;if(TEX){setTexas();return}
 Object.assign(LAKE,{x:-300,z:178,r:98});Object.assign(BOG,{x:430,z:-60,r:88});LINE.w=-900;
 CUTS.splice(0,CUTS.length,{x:-120,z:-380,a:210,b:120,r:.4,n:'Zebra plain'},{x:520,z:-260,a:190,b:120,r:-.3,n:'Marula flats'},{x:120,z:80,a:150,b:95,r:.6,n:'Long grass'},{x:-640,z:-160,a:150,b:95,r:.1,n:'Kopje foot'},{x:620,z:700,a:180,b:110,r:.6,n:'South plain'},{x:-420,z:480,a:150,b:90,r:-.4,n:'Buffalo thickets'},{x:150,z:-690,a:62,b:50,r:0,n:'Camp'});
 ROAD=spline([[1080,-760],[860,-720],[620,-680],[420,-700],[260,-722],[160,-712],[40,-650],[-60,-560],[-150,-470],[-190,-330],[-170,-180],[-120,-40],[-70,110],[-20,300],[40,480],[-20,640],[-200,760],[-460,740],[-680,650],[-840,420],[-880,160],[-820,-90],[-760,-300],[-640,-560],[-440,-660],[-240,-600],[-60,-560]]);
 ROAD2=spline([[-170,-180],[20,-160],[220,-130],[400,-190],[600,-130],[780,-60],[930,140],[900,380],[760,520],[560,540],[330,520],[40,480]]);RIVER=spline(RIVPTS)}
function rawS(x,z){let h=31+15*smooth(.2,.85,fbm(x/980+2.2,z/980+7.4,3,1))+6*(fbm(x/250,z/250,3,12)-.5)+1.3*(fbm(x/58,z/58,2,20)-.5)+.30*(noise2(x/7,z/7,31)-.5);
 for(const k of KOPJES){const d=Math.hypot(x-k.x,z-k.z)/k.r*(1+.35*(fbm(x/40,z/40,2,51)-.5));if(d<1.5){const t=1-smooth(.12,1.05,d);h+=k.h*(t*t*.65+t*.35)+(t>.05?3.2*(fbm(x/11,z/11,2,52)-.5)*Math.min(1,t*3):0)}}
 const dx=x-LAKE.x,dz=z-LAKE.z,an=Math.atan2(dz,dx),R=LAKE.r*(1+.16*Math.sin(an*2+.6)+.08*Math.sin(an*5)),d=Math.hypot(dx,dz)/R;if(d<3){h=lerp(WL+.5+(d>1?(d-1)*3.2:0),h,smooth(1.02,3,d));h=lerp(WL-2.2,h,smooth(.45,1.04,d))}
 const b=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r;if(b<2.2)h=lerp(31.5+.12*noise2(x/9,z/9,3),h,smooth(.8,2.2,b));
 const c=Math.hypot(x-CABIN.x,z-CABIN.z);if(c<90)h=lerp(38+.15*noise2(x/5,z/5,9),h,smooth(26,88,c));return Math.max(h,d<1.5?-99:WL+1.4)}
export function generate(){
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=rawH(i*CELL-HALF,j*CELL-HALF);
 // roads: smooth grade, then blend the banks
 const rh=new Float32Array(N*N);
 for(const R of[ROAD,ROAD2]){let hs=R.map(p=>rawH(...p));for(let k=0;k<5;k++)hs=hs.map((h,i)=>{let s=0,n=0;for(let q=-9;q<=9;q++){const v=hs[clamp(i+q,0,hs.length-1)];s+=v;n++}return s/n});
  R.forEach((p,k)=>{const ci=Math.round((p[0]+HALF)/CELL),cj=Math.round((p[1]+HALF)/CELL);for(let j=cj-8;j<=cj+8;j++)for(let i=ci-8;i<=ci+8;i++){if(i<0||j<0||i>=N||j>=N)continue;const d=Math.hypot(i*CELL-HALF-p[0],j*CELL-HALF-p[1]),o=j*N+i;if(d<roadD[o]){roadD[o]=d;rh[o]=hs[k]}}})}
 for(let o=0;o<N*N;o++)if(roadD[o]<15)H[o]=lerp(Math.max(rh[o],WL+.8),H[o],smooth(3.2,14,roadD[o]));
 {const a=H[Math.round((RANGE.z0+HALF)/CELL)*N+Math.round((RANGE.x0+HALF)/CELL)],e=H[Math.round((RANGE.z1+HALF)/CELL)*N+Math.round((RANGE.x1+HALF)/CELL)];const b=clamp(e,a-7,a+7);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*CELL-HALF-RANGE.x0,z=j*CELL-HALF-RANGE.z0,u=x*RANGE.dx+z*RANGE.dz,w=Math.abs(-x*RANGE.dz+z*RANGE.dx);if(u<-14||u>312||w>30)continue;const t=clamp(u/290);const h=lerp(a,b,t)-.5+3.2*smooth(283,291,u)*(1-smooth(9,16,w));H[j*N+i]=lerp(h,H[j*N+i],Math.max(smooth(9,28,w),smooth(296,312,u),1-smooth(-14,-2,u)))}}
 if(SAV){coverS();return}
 // cover: R canopy density, G conifer share, B grass, A road
 for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,h=H[j*N+i],o=(j*1024+i)*4,rd=roadD[j*N+i]+(hash2(i,j)-.5)*.8;
  const cut=cutAt(x,z),wet=1-smooth(WL+.2,WL+2.2,h);let den=(1-cut)*(1-wet)*smooth(3.6,7,rd)*(.62+.6*fbm(x/60,z/60,2,50));
  const con=clamp(smooth(.40,.62,fbm(x/210,z/210,3,60)+(h>86?.12:0)+(h<27?.13:0)));
  COVER[o]=clamp(den)*255;COVER[o+1]=con*255;COVER[o+2]=clamp(cut*(1-wet)+.35*(1-smooth(4,10,rd))+.25*wet)*255;COVER[o+3]=(1-smooth(1.9,3.3,rd))*255}
}
// River bed cut into the plain, then trees along water and scattered in clumps, grass nearly everywhere, sand on tracks and in the bed
function coverS(){riverD.fill(99);for(const p of RIVER){const ci=Math.round((p[0]+HALF)/CELL),cj=Math.round((p[1]+HALF)/CELL);for(let j=cj-26;j<=cj+26;j++)for(let i=ci-26;i<=ci+26;i++){if(i<0||j<0||i>=N||j>=N)continue;const d=Math.hypot(i*CELL-HALF-p[0],j*CELL-HALF-p[1]),o=j*N+i;if(d<riverD[o])riverD[o]=d}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=j*N+i;if(riverD[o]>48)continue;const x=i*CELL-HALF,z=j*CELL-HALF,w=7.5+3*(noise2(x/40,z/40,61)-.5)*2,cut=(1-smooth(w,w+6.5,riverD[o]))*2.7+(1-smooth(w+6,46,riverD[o]))*.8;const near=1-smooth(3,8,roadD[o])*1;H[o]=Math.max(WL+.35,H[o]-cut*(1-.45*Math.max(0,near)))}
 for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,h=H[j*N+i],o=(j*1024+i)*4,rd=roadD[j*N+i]+(hash2(i,j)-.5)*.8,rv=riverD[j*N+i]+(hash2(j,i)-.5)*1.4;
  const cut=cutAt(x,z),wt=Math.hypot(x-LAKE.x,z-LAKE.z)/LAKE.r,pan=1-smooth(.7,1.0,Math.hypot(x-BOG.x,z-BOG.z)/BOG.r+(fbm(x/22,z/22,2,43)-.5)*.35),bare=Math.max(pan,(1-smooth(1.25,2.0,wt))*.85),clump=smooth(.50,.72,fbm(x/84,z/84,3,50)),bank=smooth(8,12,rv)*(1-smooth(24,44,rv));
  if(TEX){coverT(x,z,h,o,rd,rv,cut,wt,bare,clump,bank);continue}
  let koz=0;for(const k of KOPJES)koz=Math.max(koz,1-smooth(.7,1.15,Math.hypot(x-k.x,z-k.z)/k.r));
  let den=(.09+.62*clump)*(1-cut*.86)+bank*.55+koz*.18;den*=(1-bare)*smooth(4,8,rd)*smooth(8,11,rv)*(h>WL+.6?1:0);
  const scrub=clamp(smooth(.50,.70,fbm(x/70+5,z/70,3,60))*(1-cut*.7)+bank*.35+.25*(CUTS[5]&&Math.hypot(x-CUTS[5].x,z-CUTS[5].z)<150?1:0))*(1-bare);
  const patchy=smooth(.28,.46,fbm(x/27,z/27,2,71));
  COVER[o]=clamp(den)*255;COVER[o+1]=clamp(Math.max(scrub,pan))*255;COVER[o+2]=clamp((.42+.58*patchy)*(1-bare*.92)*(1-koz*.45)*smooth(1.6,4.2,rd)*smooth(7,11,rv))*255;COVER[o+3]=Math.max((1-smooth(1.7,2.9,rd))*(rd>.5&&rd<.9?1:1),1-smooth(6.5,9,rv))*255}}
// Brush in thick patches with open lanes, juniper on the stony hills, oaks and elms down the creek, bare tank edges and wallows
function coverT(x,z,h,o,rd,rv,cut,wt,bare,clump,bank){let se=senderoAt(x,z);for(let i=0;i<3;i++)se=Math.max(se,1-smooth(7,12,segD(x,z,[[BLINDS[i].x,BLINDS[i].z],[FEEDERS[i].x,FEEDERS[i].z]])));const thick=smooth(.42,.62,fbm(x/76+9,z/76,3,50)),hill=smooth(39,46,h);
 let den=(.22+.74*thick)*(1-cut*.90)+bank*.62+hill*.22*(1-cut);den*=(1-bare)*smooth(4,8,rd)*smooth(8,11,rv)*(1-se)*(h>WL+.6?1:0);
 const hog=1-smooth(110,170,Math.hypot(x-CUTS[5].x,z-CUTS[5].z)),scrub=clamp((.25+.85*smooth(.38,.60,fbm(x/58+5,z/58,3,60)))*(1-cut*.80)+hog*.4+hill*.15)*(1-bare)*(1-se);
 const patchy=smooth(.30,.52,fbm(x/23,z/23,2,71));
 COVER[o]=clamp(den)*255;COVER[o+1]=clamp(Math.max(scrub,bare*.9))*255;COVER[o+2]=clamp((.42+.50*patchy)*(1-bare*.95)*(1-hill*.36)*(1-se*.18)*smooth(1.6,4.2,rd)*smooth(7,11,rv))*255;COVER[o+3]=Math.max(1-smooth(1.7,2.9,rd),1-smooth(6.5,9,rv))*255}
// How tall the grass stands, 0..1: broad grazed lawns between stands of tall grass
export const sward=(x,z)=>TEX?lerp(.66,1.12,smooth(.46,.64,fbm(x/84+3,z/84,2,90)))*(1-.30*senderoAt(x,z)):SAV?lerp(.34,1,smooth(.44,.60,fbm(x/130+3,z/130,2,90))):1;
export const bareAt=(x,z)=>SAV?1-smooth(.7,1.05,Math.hypot(x-BOG.x,z-BOG.z)/BOG.r):0;
const at=(i,j)=>H[clamp(j,0,N-1)*N+clamp(i,0,N-1)];
export function heightAt(x,z){const u=(x+HALF)/CELL,v=(z+HALF)/CELL,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;if(i<0||j<0||i>=N-1||j>=N-1)return rawH(x,z);const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1);return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
export function normalAt(x,z,o={}){const e=1.2,a=heightAt(x+e,z)-heightAt(x-e,z),b=heightAt(x,z+e)-heightAt(x,z-e),l=Math.hypot(a,b,2*e);o.x=-a/l;o.y=2*e/l;o.z=-b/l;return o}
export const coverAt=(x,z,k)=>{const i=clamp((x+HALF)/CELL|0,0,1023),j=clamp((z+HALF)/CELL|0,0,1023);return COVER[(j*1024+i)*4+k]/255};
// March a ray to the ground. Returns distance or null.
export function rayGround(o,d,max=1500){let t=0,p=0;while(t<max){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,h=y-heightAt(x,z);if(h<0){let a=p,b=t;for(let k=0;k<12;k++){const m=(a+b)/2;if(o.y+d.y*m-heightAt(o.x+d.x*m,o.z+d.z*m)<0)b=m;else a=m}return b}p=t;t+=Math.max(.4,Math.min(h*.6,t*.02+3))}return null}

const CH=64,NC=32;
export class Terrain{
 constructor(tex){
  this.group=new THREE.Group();const cov=new THREE.DataTexture(COVER,1024,1024,THREE.RGBAFormat);cov.magFilter=cov.minFilter=THREE.LinearFilter;cov.needsUpdate=true;this.cover=cov;
  this.mat=patch(new THREE.MeshLambertMaterial({color:0xffffff}),'terrain3'+(TEX?'t':SAV?'s':''),s=>{
   Object.assign(s.uniforms,{gA:{value:tex.ground},gN:{value:tex.groundN},cov:{value:cov}});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vN3;').replace('#include <begin_vertex>','#include <begin_vertex>\nvN3=normal;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#include <packing>
precision highp sampler2DArray; uniform sampler2DArray gA,gN; uniform sampler2D cov; varying vec3 vN3;`)
   .replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+DAPPLE+`\nvec3 gNrm; float gCan; const float HM[6]=float[6](${SAV?'.48,.29,.33,.77,.67,.48':'.57,.43,.28,.70,.21,.47'});`)
   .replace('#include <map_fragment>',`
 vec2 P=vWP.xz; vec4 cv=texture2D(cov,(P+(vt2(P*1.1)-.5)*2.6+1024.)/2048.); vec3 n0=normalize(vN3);
 float dist=distance(vWP,uE[4].xyz);
 float far=smoothstep(900.,1100.,max(abs(P.x),abs(P.y)));
 vec2 nq=vt2(P*.31+3.7); float nA=vt(P*.055),nB=nq.x,nC=vt(P*1.7);
 float con=cv.g,grass=cv.b,road=cv.a; float slope=smoothstep(.80,.66,n0.y+(nB-.5)*.14);
 float shore=1.-smoothstep(17.7,18.9,vWP.y+(nB-.5)*.8);
 float w[6]; 
 w[0]=(1.-grass)*(1.-con)*(1.05+.5*(nB-.5)); w[1]=(1.-grass)*(.42*con+.30*smoothstep(.55,.8,nA)); w[2]=(1.-grass)*con*(.9+.7*(nA-.5));
 w[3]=grass*(1.1+.4*(nB-.5)); w[1]+=grass*smoothstep(.50,.72,nA*.7+nB*.3)*1.25; w[4]=max(road*2.4,shore*2.2)+.0; w[5]=slope*2.6*(1.-road)+smoothstep(.80,.92,nB*.6+nC*.4)*.9*(1.-road)*(1.-grass);
 ${SAV?`w[0]=(1.-grass)*(.55+.5*(nB-.5))+cv.r*.75; w[1]=(1.-grass)*1.15+.30*smoothstep(.45,.75,nA); w[2]=smoothstep(.75,1.,con)*(1.-smoothstep(.10,.35,grass))*2.6+shore*1.5; w[3]=grass*(1.05+.5*(nB-.5)); w[4]=road*2.4; w[5]=slope*3.6*(1.-road);`:''}
 ${TEX?'w[5]+=smoothstep(41.,47.,vWP.y)*(1.-road)*smoothstep(.45,.75,nB*.7+nC*.3)*1.5*(1.-grass*.6)+smoothstep(.93,.82,n0.y)*2.2*(1.-road);':''}
 int a=0,b=1; float wa=-1.,wb=-1.; for(int i=0;i<6;i++){ if(w[i]>wa){b=a;wb=wa;a=i;wa=w[i];}else if(w[i]>wb){b=i;wb=w[i];} }
 vec2 u1=P*.52, u2=mat2(.8,-.6,.6,.8)*P*.41+.37; vec2 dx1=dFdx(u1),dy1=dFdy(u1),dx2=dFdx(u2),dy2=dFdy(u2); dx1*=uE[10].w;dy1*=uE[10].w;dx2*=uE[10].w;dy2*=uE[10].w;
 float m2=smoothstep(.40,.60,nq.y*.8+nC*.2); float nk=(1.-smoothstep(30.,140.,dist))*(1.-far)*1.15;
 // each picture is read only where it shows: one of the two sizes where they are not blending, and the second kind of ground only near a border
 #define GT(l) (m2<=.004?textureGrad(gA,vec3(u1,l),dx1,dy1).rgb:m2>=.996?textureGrad(gA,vec3(u2,l),dx2,dy2).rgb:mix(textureGrad(gA,vec3(u1,l),dx1,dy1).rgb,textureGrad(gA,vec3(u2,l),dx2,dy2).rgb,m2))
 vec3 g=GT(a); float ha=dot(g,vec3(.4)),bl=0.; if(wb>.02&&wb-wa+.55*(HM[b]-ha)>-.1667){ vec3 cb=GT(b); bl=clamp((wb+dot(cb,vec3(.4))*.55-wa-ha*.55)*3.+.5,0.,1.); g=mix(g,cb,bl); }
 vec3 nn=vec3(0.); if(nk>.004){ nn=textureGrad(gN,vec3(u1,a),dx1,dy1).xyz; if(bl>.004)nn=mix(nn,textureGrad(gN,vec3(u1,b),dx1,dy1).xyz,bl); nn.xy=nn.xy*2.-1.; }
 g*=.72+.42*nA+.16*(nB-.5); g=mix(g,g*vec3(1.05,.97,.84),nB*.6);
 float wet=max(uE[3].w,shore*.8); g*=1.-.45*wet;
 // beyond the map: autumn canopy seen from above
 if(far>0.){ float c1=vt(P*.05+.5),c2=vt(P*.17+5.),c3=vt(P*.013+2.); ${TEX?'vec3 canopy=mix(vec3(.17,.145,.085),vec3(.062,.074,.038),smoothstep(.40,.58,c1*.55+c2*.5))*(.75+.5*c3);':SAV?'vec3 canopy=mix(vec3(.21,.155,.075),vec3(.085,.085,.045),smoothstep(.52,.66,c1*.55+c2*.5))*(.75+.5*c3);':'vec3 canopy=mix(mix(vec3(.030,.044,.024),vec3(.15,.078,.022),smoothstep(.42,.62,c1*.6+c3*.55)),vec3(.19,.12,.03),smoothstep(.6,.8,c2)*.6)*(.55+.9*c2);'}
 g=mix(g,canopy,far); }
 diffuseColor.rgb=g; gCan=cv.r*(1.-far); 
 gNrm=normalize(n0+vec3(nn.x*nk,0.,-nn.y*nk));
 diffuseColor.rgb*=1.-.38*gCan;
${SAV?'':` // sunlight that finds its way through the leaves, drawn out along the sun's direction like the real gaps are, on top of the far tree shadows
 if(gCan>.05&&distance(vWP,uE[6].xyz)>uE[6].w*.6){vec2 sh=normalize(uE[0].xz),q=vec2(dot(P,vec2(-sh.y,sh.x)),dot(P,sh)*uE[0].y); gFleck=smoothstep(.62,.84,vt(q*.62)*.5+vt(q*1.9+7.)*.5)*.65*smoothstep(.05,.3,gCan);}`}`)
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(gNrm,0.)).xyz); vec3 nonPerturbedNormal=normal;');
   shadeSun(s,'dapple(vWP,gCan)');
  });
  const idx=new Map();const index=s=>{if(!idx.has(s)){const n=CH/CELL/s+1,a=[],W=n+2;for(let j=0;j<W-1;j++)for(let i=0;i<W-1;i++){const p=j*W+i;a.push(p,p+W,p+1,p+1,p+W,p+W+1)}idx.set(s,new THREE.BufferAttribute(new Uint16Array(a),1))}return idx.get(s)};this.index=index;
  // A tree of ground tiles: 64 m tiles at full detail near you, up to 512 m tiles at one eighth detail far off, all with the same 32 x 32 grid.
  // The far ground looks as it did with 64 m tiles but takes a fraction of the drawing calls
  this.pool=[];const mk=(cx,cz,k)=>{const n={cx,cz,k,x:cx*CH-HALF,z:cz*CH-HALF,w:k*CH,m:null,kids:null};if(k>1){const h=k/2;n.kids=[mk(cx,cz,h),mk(cx+h,cz,h),mk(cx,cz+h,h),mk(cx+h,cz+h,h)]}return n};this.roots=[];for(let z=0;z<NC;z+=8)for(let x=0;x<NC;x+=8)this.roots.push(mk(x,z,8));this.on=[];
  this.outer();
 }
 mesh(c){if(c.m)return c.m;const s=c.k,n=33,W=n+2,p=new Float32Array(W*W*3),q=new Int8Array(W*W*4);let k=0,lo=1e9,hi=-1e9;for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++,k++){const ii=clamp(i,0,n-1),jj=clamp(j,0,n-1),sk=i!==ii||j!==jj,gx=c.cx*32+ii*s,gz=c.cz*32+jj*s,h=at(gx,gz)-(sk?1.2*s:0);lo=Math.min(lo,h);hi=Math.max(hi,h);p[k*3]=gx*CELL-HALF;p[k*3+1]=h;p[k*3+2]=gz*CELL-HALF;const a=at(gx+1,gz)-at(gx-1,gz),b=at(gx,gz+1)-at(gx,gz-1),l=Math.hypot(a,b,4);q[k*4]=-a/l*127;q[k*4+1]=4/l*127;q[k*4+2]=-b/l*127}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,4,true));g.setIndex(this.index(1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(c.x+c.w/2,(lo+hi)/2,c.z+c.w/2),Math.hypot(c.w*.71,(hi-lo)/2+2));const m=c.m=new THREE.Mesh(g,this.mat);m.matrixAutoUpdate=false;m.receiveShadow=true;m.visible=false;this.group.add(m);return m}
 update(cam,zoom,dir){const need={2:150,4:420,8:800},on=[];let left=this.on.length?3:1e9;const dl=dir?Math.hypot(dir.x,dir.z)||1:1,fx=dir?dir.x/dl:0,fz=dir?dir.z/dl:0;
  const go=n=>{if(n.k>1){const h=n.w/2-32,dx=Math.max(0,Math.abs(n.x+n.w/2-cam.x)-h),dz=Math.max(0,Math.abs(n.z+n.w/2-cam.z)-h),d=Math.max(0,Math.hypot(dx,dz)-40);let z=zoom;if(zoom>1.3&&dir){const ox=n.x+n.w/2-cam.x,oz=n.z+n.w/2-cam.z,o=Math.hypot(ox,oz),r=n.w*.75;if(o>r&&(ox*fx+oz*fz)/o<.86-r/o)z=1}
    if(d/z<need[n.k]){const miss=n.kids.filter(c=>!c.m).length;if(miss<=left||!n.m){left-=miss;n.kids.forEach(go);return}}}this.mesh(n);on.push(n)};
  this.roots.forEach(go);const S=new Set(on);for(const n of this.on)if(!S.has(n))n.m.visible=false;for(const n of on)n.m.visible=true;this.on=on}
 outer(){ // rolling hills to the horizon
  const p=[],n=[],ix=[],rings=26,seg=128;for(let r=0;r<=rings;r++){const R=960+Math.pow(r/rings,1.7)*5200;for(let a=0;a<seg;a++){let x=Math.cos(a/seg*6.28318)*R,z=Math.sin(a/seg*6.28318)*R;const m=Math.max(Math.abs(x),Math.abs(z));if(r<3){const k=(1018+r*40)/m;x*=k;z*=k}else if(m<1160){const k=(1160+r*8)/m;x*=k;z*=k}
   const f=(x,z)=>{const h=rawH(x,z),d=Math.max(Math.abs(x),Math.abs(z))-1024;return h+(d>0?smooth(0,130,d)*(SAV?3:10)+smooth(700,4000,d)*((TEX?55:SAV?80:120)*fbm(x/1500+3,z/1500,3,77)-10):-1.5)};const h=f(x,z);p.push(x,h,z);const e=22,A=f(x+e,z)-f(x-e,z),B=f(x,z+e)-f(x,z-e),l=Math.hypot(A,B,2*e);n.push(-A/l,2*e/l,-B/l)}}
  for(let r=0;r<rings;r++)for(let a=0;a<seg;a++){const b=(a+1)%seg,o=r*seg,q=o+seg;ix.push(o+a,o+b,q+a,q+a,o+b,q+b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);const m=new THREE.Mesh(g,this.mat);m.frustumCulled=false;this.group.add(m);this.outerMesh=m}
}
export function makeWater(envTex){
 const g=new THREE.PlaneGeometry(720,720,1,1);g.rotateX(-Math.PI/2);
 const m=patch(new THREE.MeshLambertMaterial({color:0xffffff}),'water2'+SAV+TEX,s=>{s.uniforms.sky={value:null};m.userData.s=s;
  s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+DAPPLE).replace('#include <opaque_fragment>',`
 vec2 p=vWP.xz; float t=uE[0].w; vec2 w=uE[5].xy; float ds=distance(vWP,uE[4].xyz);
 vec2 g=vec2(0.); float a=.055*(.35+uE[5].z*.16); float f=.55; vec2 q=p-w*t*.35; for(int i=0;i<4;i++){float e=.09/f; float c=vn(q*f+float(i)*3.+t*.25); g+=vec2(vn((q+vec2(e,0.))*f+float(i)*3.+t*.25)-c,vn((q+vec2(0.,e))*f+float(i)*3.+t*.25)-c)/e*a; a*=.52; f*=2.3; q=mat2(.8,-.6,.6,.8)*q+t*.12;}
 g*=1./(1.+ds*.012); vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(vWP-uE[4].xyz),r=reflect(v,n); r.y=abs(r.y);
 float fr=.02+.98*pow(1.-max(dot(-v,n),0.),5.); vec3 up=uE[8].rgb, hz=uE[2].rgb*1.05; vec3 refl=mix(hz,up,smoothstep(.0,.55,r.y));
 refl*=mix(${SAV?'.62':'.32'},1.,smoothstep(.012,.075,r.y+g.x*.1)); // far shore treeline
 vec3 spec=uE[7].rgb*pow(max(dot(r,uE[0].xyz),0.),420.)*6.; vec3 deep=${TEX?'vec3(.044,.043,.024)':SAV?'vec3(.050,.037,.022)':'vec3(.012,.017,.014)'}*(uE[8].rgb+uE[7].rgb*.25);
 outgoingLight=mix(deep,refl,fr)+spec*fr*3.;
 #include <opaque_fragment>`)});
 const w=new THREE.Mesh(g,m);w.position.set(LAKE.x,WL,LAKE.z);return w}
