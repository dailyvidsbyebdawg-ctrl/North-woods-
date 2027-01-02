// Heightfield, land cover, roads, water. 2 m cells over 3328 m, of which 2 miles by 2 miles can be walked.
// The first maps were 2048 m wide. Everything inside that square is where it always was, so saved marks and stands still fit: random
// numbers that go by cell count from the old corner (OFF cells in)
import * as THREE from 'three';
import {clamp,lerp,smooth,fbm,noise2,hash2} from '../core/util.js';
import {patch,DAPPLE,shadeSun,VPARS} from '../core/env.js';
// SAV: open country (savanna and Texas share its engine). TEX: the Texas brush country
export let AK=false,SAV=false,TEX=false,MIN=false,JUR=false; // MIN: Minnesota lake country, which uses the Maine woods engine on its own land (world/lakes.js). JUR: the Jurassic facility, the same engine with its own land (world/jurassic.js), plants and weather
export const HALF=1664,CELL=2,N=1665,GN=N-1,WL=17.5,OLD=1024,OFF=(HALF-OLD)/CELL;
import {rawL,lakeD,MARSH,CUTS_MN,DOCKS_MN,REEFS,WEEDS_MN,WANT_MN,MAIN_MN} from './lakes.js';
import {rawJ,LAGOON,SWAMP,CUTS_J,MAIN_J,WANT_J} from './jurassic.js';
import {ROADS3,BROOKS3,PONDS3,CUTS3,RIVERS3,RIDGES,HILLS3,LANES3} from './outland.js';
export const LAKE={x:-400,z:270,r:225},CABIN={x:150,z:-690},BOG={x:330,z:470,r:125},LIMIT=1609;
export const CUTS=[{x:-90,z:-430,a:150,b:85,r:.5,n:'North cut'},{x:560,z:-180,a:180,b:95,r:-.35,n:'East cut'},{x:80,z:120,a:95,b:70,r:.9,n:'Burnt field'},{x:-640,z:-360,a:120,b:80,r:.2,n:'Beech ridge meadow'},{x:640,z:760,a:140,b:90,r:.7,n:'South field'},{x:150,z:-690,a:62,b:50,r:0,n:'Camp'},{x:-150,z:720,a:110,b:62,r:-.6,n:'Old farm'}];
// Sight-in lane beside camp, 300 yards and a backstop
export const RANGE={x0:166,z0:-664,x1:166+290*Math.cos(.16),z1:-664+290*Math.sin(.16),dx:Math.cos(.16),dz:Math.sin(.16)};
export const LINE={x0:-1100,z0:-120,x1:1100,z1:170,w:21};
const ROADPTS=[[1080,-820],[820,-760],[520,-700],[300,-715],[190,-700],[60,-640],[-60,-560],[-120,-440],[-60,-300],[60,-200],[110,-60],[90,110],[150,300],[180,520],[60,640],[-120,700],[-330,720],[-560,640],[-760,500],[-820,250],[-780,-20],[-690,-240],[-560,-420],[-380,-520],[-200,-520],[-120,-440]];
const SPUR=[[110,-60],[300,-90],[480,-150],[650,-210],[840,-260],[1080,-300]];
export const H=new Float32Array(N*N),COVER=new Uint8Array(GN*GN*4),roadD=new Float32Array(N*N).fill(99);
const lineD=(x,z)=>{const dx=LINE.x1-LINE.x0,dz=LINE.z1-LINE.z0,L=Math.hypot(dx,dz);return Math.abs((x-LINE.x0)*dz-(z-LINE.z0)*dx)/L};
// how far down the lake bed is, q = share of the radius in from the shore
const basin=(q,deep,p)=>deep*Math.pow(q,p);
export function rawH(x,z){if(MIN)return rawL(x,z,CABIN);if(JUR)return rawJ(x,z,CABIN);if(TEX)return rawT(x,z);if(SAV)return rawS(x,z);
 const e=fbm(x/760+9.3,z/760+4.1,3,1),r=1-Math.abs(2*fbm(x/430+3.7,z/430-8.2,3,7)-1);
 let h=22+64*smooth(.22,.82,e)+30*r*r*smooth(.3,.7,e)+7*(fbm(x/105,z/105,3,12)-.5)+1.7*(fbm(x/24,z/24,2,20)-.5)+.5*(noise2(x/6.5,z/6.5,31)-.5);
 if(AK){
  const ridge=(cx,cz,sx,sz)=>Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
  const far=smooth(OLD,OLD+190,Math.max(Math.abs(x),Math.abs(z))),foot=(far?far*RIDGES.reduce((a,q)=>a+q[4]*ridge(...q),0):0)+ridge(-705,-574,330,414)+ridge(835,-285,335,481)+ridge(152,990,415,262);
  // sharp crests and gullies on the high ground, softer swells below
  const rg=(s,k)=>{const q=1-Math.abs(2*fbm(x/s+k,z/s-k,3,130+k)-1);return q*q},hi=smooth(.10,.62,foot);
  h=24+(h-24)*.62+foot*(70+78*r*r)+hi*(34*(rg(170,3)-.42)+8*(rg(56,7)-.4))+18*(fbm(x/228+19,z/200-4,3,115)-.5);
  h=Math.max(21,h);
  const stream=427+.187*x+46*Math.sin((x-140)/165);
  h=lerp(20+Math.max(0,x+150)*.008+3.2*noise2(x/90,z/100,89),h,smooth(32,184,Math.abs(z-stream)));
 }
 const dx=x-LAKE.x,dz=z-LAKE.z,an=Math.atan2(dz,dx),R=LAKE.r*(1+.24*Math.sin(an*2+1)+.13*Math.sin(an*3+.4)+.07*Math.sin(an*7+2)),d=Math.hypot(dx,dz)/R;
 if(d<2){const shore=WL+.35+(h-WL)*.05;h=lerp(shore,h,smooth(1.04,1.9,d));if(d<1.03)h=WL+.35-basin(1.03-d,16,.85)-2.6*(fbm(x/44,z/44,2,83)-.42)*smooth(.02,.16,1.03-d)}
 const b=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r;if(b<1.9){const f=21+.5*(noise2(x/7,z/7,3)-.5);h=lerp(f,h,smooth(.8,1.8,b))}
 const c=Math.hypot(x-CABIN.x,z-CABIN.z);if(c<90)h=lerp(38+.2*noise2(x/5,z/5,9),h,smooth(26,88,c));
 return h}
export const cutAt=(x,z)=>{let m=0,rag=-1;for(const c of CUTS){const dx=x-c.x,dz=z-c.z,far=1.28*Math.max(c.a,c.b);/* out of reach whatever the ragged edge does: skip the costly part */if(dx*dx+dz*dz>far*far)continue;if(rag<0)rag=fbm(x/38,z/38,2,40);const q=Math.cos(c.r),s=Math.sin(c.r),u=(dx*q+dz*s)/c.a,v=(-dx*s+dz*q)/c.b,d=Math.hypot(u,v)+(rag-.5)*.42;m=Math.max(m,(1-smooth(.86,1.05,d))*(c.sh?.55:1))}
 const l=lineD(x,z)+(noise2(x/14,z/14,41)-.5)*5;m=Math.max(m,1-smooth(LINE.w-2,LINE.w+3,l));
 const b0=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r;if(b0<1.25)m=Math.max(m,1-smooth(.8,1,b0+(fbm(x/30,z/30,2,43)-.5)*.4));const u=(x-RANGE.x0)*RANGE.dx+(z-RANGE.z0)*RANGE.dz,w=Math.abs(-(x-RANGE.x0)*RANGE.dz+(z-RANGE.z0)*RANGE.dx);if(u>-12&&u<300)m=Math.max(m,1-smooth(8,11,w));return m};
const spline=(P,closed)=>{const out=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),n=Math.ceil(L/1.5);for(let k=0;k<n;k++){const t=k/n,f=(a,b,c,d)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}out.push(P.at(-1));return out};
export let ROAD=spline(ROADPTS),ROAD2=spline(SPUR),RIVER=null,ROADS=[];
// ---------- second map: dry-season savanna. Same grid and engine, different land.
export const KOPJES=[{x:-560,z:-420,r:95,h:30},{x:610,z:330,r:80,h:24},{x:-120,z:660,r:70,h:20},{x:380,z:-300,r:52,h:14},{x:-700,z:420,r:60,h:17}];
const RIVPTS=[...RIVERS3.savanna[0],[-1080,-160],[-860,-120],[-700,-10],[-560,40],[-450,150],[-330,170],[-230,200],[-90,250],[40,330],[180,350],[300,300],[430,210],[560,170],[700,60],[860,40],...RIVERS3.savanna[1]];
export const riverD=new Float32Array(N*N);
// ---------- third map: South Texas brush country. Straight clearings are cut through the brush so you can see game cross
export const SENDEROS=[[[-820,-250],[620,-470]],[[-300,-860],[-60,640]],[[-760,560],[860,250]],[[470,-820],[640,820]]];
const CREEK=[...RIVERS3.texas[0],[-1080,420],[-880,380],[-720,300],[-600,190],[-460,140],[-330,60],[-190,20],[-60,-60],[90,-90],[220,-40],[330,50],[470,90],[620,60],[760,-40],[900,-60],[1080,-150],...RIVERS3.texas[1]];
// corn feeders, and the box blinds that look at them (r: the way the window faces)
export const FEEDERS=[{x:-196,z:-372},{x:120,z:196},{x:-404,z:548}],BLINDS=[{x:-112,z:-318},{x:52,z:122},{x:-330,z:602}].map((b,i)=>({...b,r:Math.atan2(FEEDERS[i].x-b.x,FEEDERS[i].z-b.z)}));
const segD=(x,z,[a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
export const senderoAt=(x,z)=>{let d=99;for(const s of SENDEROS)d=Math.min(d,segD(x,z,s));return d>11.1?0:1-smooth(6.5,9.5,d+(noise2(x/9,z/9,45)-.5)*3)};
function setTexas(){Object.assign(LAKE,{x:-210,z:350,r:66});Object.assign(BOG,{x:360,z:330,r:52});LINE.w=-900;
 KOPJES.splice(0,KOPJES.length,{x:-620,z:-520,r:150,h:22},{x:650,z:-640,r:130,h:18},{x:690,z:520,r:120,h:16},{x:-700,z:760,r:140,h:20},{x:40,z:-330,r:80,h:9},...HILLS3.texas);SENDEROS.push(...LANES3);
 CUTS.splice(0,CUTS.length,{x:-180,z:-390,a:170,b:95,r:.3,n:'Axis flats'},{x:540,z:-300,a:200,b:120,r:-.2,n:'Pronghorn pasture'},{x:110,z:180,a:115,b:75,r:.7,n:'Quail flat'},{x:-640,z:-40,a:140,b:85,r:.2,n:'West pasture'},{x:560,z:690,a:170,b:100,r:.5,n:'South pasture'},{x:-430,z:560,a:120,b:80,r:-.4,n:'Hog thicket'},{x:150,z:-690,a:62,b:50,r:0,n:'Camp'});
 ROAD=spline([[1080,-740],[860,-730],[640,-700],[430,-715],[270,-722],[160,-712],[40,-660],[-90,-610],[-240,-600],[-400,-520],[-470,-370],[-500,-200],[-480,-40],[-420,120],[-360,260],[-300,440],[-220,600],[-60,720],[160,760],[400,720],[600,600],[760,430],[850,240],[1080,160]]);
 ROAD2=spline([[-480,-40],[-300,-120],[-120,-160],[60,-190],[260,-180],[430,-130],[600,-110],[780,-160],[930,-300],[960,-500],[860,-730]]);RIVER=spline(CREEK)}
let noB=0;const rawF=b=>{if(b.y===undefined){noB=1;b.y=rawT(b.x,b.z);noB=0}return b.y}; // level ground under each blind
function rawT(x,z){let h=30+19*smooth(.24,.82,fbm(x/900+5.2,z/900+1.4,3,1))+7*(fbm(x/230,z/230,3,12)-.5)+1.4*(fbm(x/52,z/52,2,20)-.5)+.28*(noise2(x/7,z/7,31)-.5);
 for(const k of KOPJES){const d0=Math.hypot(x-k.x,z-k.z)/k.r;if(d0>2.05)continue;const d=d0*(1+.5*(fbm(x/70,z/70,2,51)-.5));if(d<1.5)h+=k.h*(1-smooth(.05,1.2,d))}
 // limestone benches: the hillsides step up in ledges a few feet high
 const m=smooth(37,43,h)*.72,q=h/2.6+.35*(noise2(x/46,z/46,57)-.5),f=q-Math.floor(q);h=lerp(h,(Math.floor(q)+smooth(.36,.78,f))*2.6,m);
 const dx=x-LAKE.x,dz=z-LAKE.z,an=Math.atan2(dz,dx),R=LAKE.r*(1+.10*Math.sin(an*2+.6)+.05*Math.sin(an*5)),d=Math.hypot(dx,dz)/R;if(d<3.4){h=lerp(WL+.5+(d>1?(d-1)*3.4:0),h,smooth(1.02,3.4,d));if(d<1.04)h=Math.min(h,WL+.5-basin(1.04-d,5.6,.62)-.7*(fbm(x/17,z/17,2,83)-.5)*smooth(.03,.2,1.04-d));const dam=Math.exp(-Math.pow((d-1.32)/.16,2))*smooth(.2,.75,Math.cos(an-.9));h+=dam*3.0}
 const b=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r;if(b<2.4)h=lerp(29.6+.25*noise2(x/4,z/4,3),h,smooth(.7,2.4,b));
 const c=Math.hypot(x-CABIN.x,z-CABIN.z);if(c<90)h=lerp(38+.15*noise2(x/5,z/5,9),h,smooth(26,88,c));if(!noB)for(const b of BLINDS){const q=Math.hypot(x-b.x,z-b.z);if(q<9)h=lerp(rawF(b),h,smooth(2.2,9,q))}return Math.max(h,d<1.7?-99:WL+1.4)}
export function setMap(m){MIN=m==='minnesota';if(MIN){Object.assign(LAKE,{x:160,z:50,r:470});Object.assign(BOG,MARSH);LINE.w=-900;CUTS.splice(0,CUTS.length,...CUTS_MN);ROAD=spline(MAIN_MN[0]);ROAD2=spline(MAIN_MN[1])}JUR=m==='jurassic';if(JUR){Object.assign(LAKE,LAGOON);Object.assign(BOG,SWAMP);LINE.w=-900;CUTS.splice(0,CUTS.length,...CUTS_J);ROAD=spline(MAIN_J[0]);ROAD2=spline(MAIN_J[1])}AK=m==='alaska';if(AK){
 CUTS.splice(0,CUTS.length,...[
 [-240,-442,188,105,.3,'Caribou Flats'],[593,-90,210,105,-.53,'East Bench'],
 [85,165,125,86,.65,'Willow Bar'],[-664,-430,145,95,-.86,'Ram Ridge'],
 [710,722,178,125,.37,'Bison Meadow'],[150,-690,63,51,0,'Camp'],
 [-148,772,151,88,.41,'South Moraine']].map(([x,z,a,b,r,n])=>({x,z,a,b,r,n})));LINE.w=-900}TEX=m==='texas';SAV=m==='savanna'||TEX;if(!SAV)return;if(TEX){setTexas();return}
 KOPJES.push(...HILLS3.savanna);Object.assign(LAKE,{x:-300,z:178,r:98});Object.assign(BOG,{x:430,z:-60,r:88});LINE.w=-900;
 CUTS.splice(0,CUTS.length,{x:-120,z:-380,a:210,b:120,r:.4,n:'Zebra plain'},{x:520,z:-260,a:190,b:120,r:-.3,n:'Marula flats'},{x:120,z:80,a:150,b:95,r:.6,n:'Long grass'},{x:-640,z:-160,a:150,b:95,r:.1,n:'Kopje foot'},{x:620,z:700,a:180,b:110,r:.6,n:'South plain'},{x:-420,z:480,a:150,b:90,r:-.4,n:'Buffalo thickets'},{x:150,z:-690,a:62,b:50,r:0,n:'Camp'});
 ROAD=spline([[1080,-760],[860,-720],[620,-680],[420,-700],[260,-722],[160,-712],[40,-650],[-60,-560],[-150,-470],[-190,-330],[-170,-180],[-120,-40],[-70,110],[-20,300],[40,480],[-20,640],[-200,760],[-460,740],[-680,650],[-840,420],[-880,160],[-820,-90],[-760,-300],[-640,-560],[-440,-660],[-240,-600],[-60,-560]]);
 ROAD2=spline([[-170,-180],[20,-160],[220,-130],[400,-190],[600,-130],[780,-60],[930,140],[900,380],[760,520],[560,540],[330,520],[40,480]]);RIVER=spline(RIVPTS)}
function rawS(x,z){let h=31+15*smooth(.2,.85,fbm(x/980+2.2,z/980+7.4,3,1))+6*(fbm(x/250,z/250,3,12)-.5)+1.3*(fbm(x/58,z/58,2,20)-.5)+.30*(noise2(x/7,z/7,31)-.5);
 for(const k of KOPJES){const d0=Math.hypot(x-k.x,z-k.z)/k.r;if(d0>1.9)continue;const d=d0*(1+.35*(fbm(x/40,z/40,2,51)-.5));if(d<1.5){const t=1-smooth(.12,1.05,d);h+=k.h*(t*t*.65+t*.35)+(t>.05?3.2*(fbm(x/11,z/11,2,52)-.5)*Math.min(1,t*3):0)}}
 const dx=x-LAKE.x,dz=z-LAKE.z,an=Math.atan2(dz,dx),R=LAKE.r*(1+.16*Math.sin(an*2+.6)+.08*Math.sin(an*5)),d=Math.hypot(dx,dz)/R;if(d<3){h=lerp(WL+.5+(d>1?(d-1)*3.2:0),h,smooth(1.02,3,d));if(d<1.04)h=Math.min(h,WL+.5-basin(1.04-d,4.8,.60)-.8*(fbm(x/21,z/21,2,83)-.5)*smooth(.03,.2,1.04-d))}
 const b=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r;if(b<2.2)h=lerp(31.5+.12*noise2(x/9,z/9,3),h,smooth(.8,2.2,b));
 const c=Math.hypot(x-CABIN.x,z-CABIN.z);if(c<90)h=lerp(38+.15*noise2(x/5,z/5,9),h,smooth(26,88,c));return Math.max(h,d<1.5?-99:WL+1.4)}
// ---------- water you can fish. WET holds the height of the water surface in every cell that has any
export const WET=new Float32Array(N*N).fill(-99),edgeD=new Float32Array(N*N).fill(99),STREAMS=[],DECKS=[],STRUCT=[],SPOTS=[],PONDS=[],WATERS=[null],WID=new Uint8Array(N*N);
// which water is this? {n, fish:{kind: how many}, size, still} for the small ones, null for the main lake and river
export const waterId=(x,z)=>{const i=Math.round((x+HALF)/CELL),j=Math.round((z+HALF)/CELL);return i<0||j<0||i>=N||j>=N?0:WID[j*N+i]};
const BROOKS={alaska:[{n:'Silver Run',pts:[[940,550],[814,563],[700,543],[596,557],[490,545],[368,541],[275,505],[177,472],[83,421],[-30,380],[-106,358],[-182,343],[-263,330]],w:[6,12],dep:[.85,3.55],cut:1.1,lake:1,sp:.82}],maine:[{n:'Trout brook',pts:[[690,585],[610,560],[540,520],[470,505],[400,478],[330,466],[262,452],[210,425],[165,408],[112,392],[60,372],[8,345],[-40,322],[-92,306],[-150,296]],w:[2.6,5.2],dep:[.38,1.5],cut:.9,lake:1,sp:.55}],
 savanna:[{n:'River',pts:[[60,336],[180,350],[300,300],[430,210],[560,170],[700,60],[860,40],[1010,-35],...RIVERS3.savanna[1]],w:[8,13],dep:[1.1,2.9],cut:.8,sp:.35}],
 texas:[{n:'Spring creek',pts:[[-330,60],[-190,20],[-60,-60],[90,-90],[220,-40],[330,50],[470,90],[620,60]],w:[3.4,7.5],dep:[.5,2.3],cut:.7,sp:.22}]};
// st.lake: runs into the main lake. st.a, st.b: the height of the water it starts from and runs into, if any
function carve(st){const P=st.P=spline(st.pts),n=P.length,run=(a,r,k)=>{for(let q=0;q<k;q++)a=a.map((_,i)=>{let s=0,c=0;for(let j=-r;j<=r;j++){s+=a[clamp(i+j,0,n-1)];c++}return s/c});return a};
 const wet=P.map(p=>waterAt(...p)),join=!!(st.lake||st.from||st.to);let i0=0,i1=n-1;
 if(st.from){while(i0<n-1&&wet[i0]>-50)i0++;st.a=wet[Math.max(0,i0-1)]}if(st.to){while(i1>0&&wet[i1]>-50)i1--;st.b=wet[Math.min(n-1,i1+1)]}
 let y=[],c=st.a??1e9;run(P.map(p=>heightAt(...p)),10,3).forEach((h,i)=>{if(!st.from||i>=i0)c=Math.min(c,h-st.cut);y[i]=st.lake?Math.max(WL,c):st.to?Math.max(st.b,c):c});y=run(y,14,2);if(st.lake)y=y.map((v,i)=>lerp(v,WL,smooth(n-60,n-22,i)));
 if(st.from)y=y.map((v,i)=>lerp(st.a,v,smooth(i0+3,i0+32,i)));if(st.to)y=y.map((v,i)=>lerp(v,st.b,smooth(i1-32,i1-3,i)));st.i0=i0;st.i1=i1;
 const pool=P.map((_,i)=>smooth(.42,.62,noise2(i*1.5/26,3.7,st.seed||77))),tp=P.map((_,i)=>st.from||st.fed?1:smooth(0,30,i));st.y=y;st.pool=pool;st.w=run(P.map((_,i)=>lerp(st.w[0],st.w[1],pool[i])*lerp(.45,1,tp[i])),5,1);st.dep=run(P.map((_,i)=>lerp(st.dep[0],st.dep[1],pool[i])*tp[i]+.05),4,1);
 const R=32,at=p=>Math.round((p+HALF)/CELL),X=P.map(p=>at(p[0])),Z=P.map(p=>at(p[1])),ax=clamp(Math.min(...X)-R,0,N-1),bx=clamp(Math.max(...X)+R,0,N-1),az=clamp(Math.min(...Z)-R,0,N-1),bz=clamp(Math.max(...Z)+R,0,N-1),bw=bx-ax+1,bd=new Float32Array(bw*(bz-az+1)).fill(99),bk=new Int32Array(bd.length);
 st.box=[Math.min(...P.map(p=>p[0]))-20,Math.min(...P.map(p=>p[1]))-20,Math.max(...P.map(p=>p[0]))+20,Math.max(...P.map(p=>p[1]))+20];
 P.forEach((p,k)=>{for(let j=Math.max(az,Z[k]-R);j<=Math.min(bz,Z[k]+R);j++)for(let i=Math.max(ax,X[k]-R);i<=Math.min(bx,X[k]+R);i++){const d=Math.hypot(i*CELL-HALF-p[0],j*CELL-HALF-p[1]),o=(j-az)*bw+i-ax;if(d<bd[o]){bd[o]=d;bk[o]=k}}});
 for(let j=az;j<=bz;j++)for(let i=ax;i<=bx;i++){const q=(j-az)*bw+i-ax,o=j*N+i,d=bd[q];if(d>62)continue;const k=bk[q],W=st.w[k],Y=y[k],old=H[o];if(WET[o]>-50&&join)continue;let h;if(d<W)h=Y-st.dep[k]*(1-Math.pow(d/W,2.4));else if(d<W+2.4)h=Y+.62*(d-W)/2.4;else{const up=Math.abs(old-Y-.62),B=7+up*2.7;h=lerp(Y+.62,old,smooth(W+2.4,Math.min(62,W+2.4+B),d))}H[o]=st.lake&&old<WL?Math.min(old,h):h;if(d<W+3){WET[o]=Y;WID[o]=st.id}edgeD[o]=Math.min(edgeD[o],d-W)}}
// A pond: its surface lies just under the lowest ground around it, the bed drops away from the shore and the banks ease back into the land
export const cellAt=(x,z)=>clamp(Math.round((z+HALF)/CELL),0,N-1)*N+clamp(Math.round((x+HALF)/CELL),0,N-1);
export const lakeNear=(x,z)=>Math.max(0,lakeD(x,z)[0]);
// metres to the water's edge of the newer ponds and streams, and whether x,z lies in one of them
// a little standing room at the newer fishing spots
export const atSpot=(x,z)=>shore(x,z)<14&&SPOTS.some(s=>s.own&&Math.hypot(s.x-x,s.z-z)<5.5);
export const shore=(x,z)=>{const e=edgeD[cellAt(x,z)];return e<60&&(Math.max(Math.abs(x),Math.abs(z))>OLD-130)?e:99},small=(x,z)=>{const w=WATERS[waterId(x,z)];return!!w?.fish&&depthAt(x,z)>-.1};
export const pondD=(p,x,z)=>{const dx=x-p.x,dz=z-p.z,a=Math.atan2(dz,dx),s=p.seed;return Math.hypot(dx,dz)/(p.r*(1+.17*Math.sin(a*2+s)+.10*Math.sin(a*3+s*2.3)+.05*Math.sin(a*6+s*.7)))};
function dig(q){const p={...q,id:WATERS.length,still:1};WATERS.push(p);PONDS.push(p);let lo=1e9;for(let a=0;a<48;a++)for(const e of[1.35,1.6]){const t=a/48*6.2832,r=p.r*e;lo=Math.min(lo,heightAt(p.x+Math.cos(t)*r,p.z+Math.sin(t)*r))}p.y=Math.max(WL+.4,lo-.45);
 const R=Math.ceil(p.r*2.9/CELL),ci=Math.round((p.x+HALF)/CELL),cj=Math.round((p.z+HALF)/CELL);for(let j=Math.max(0,cj-R);j<=Math.min(N-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(N-1,ci+R);i++){const x=i*CELL-HALF,z=j*CELL-HALF,d=pondD(p,x,z),o=j*N+i;if(d>2.2)continue;const e=(d-1)*p.r;edgeD[o]=Math.min(edgeD[o],e);if(d<1.0)H[o]=p.y-p.deep*Math.pow(1-d,p.pw||.7)-.35*(fbm(x/15,z/15,2,83)-.5)*smooth(.03,.2,1-d);else H[o]=lerp(p.y+Math.min(.5,e*.16),H[o],smooth(1.06,2.2,d));if(e<3.2){WET[o]=p.y;WID[o]=p.id}}}
function floodAll(m){for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=j*N+i;if(H[o]<WL&&(MIN||Math.hypot(i*CELL-HALF-LAKE.x,j*CELL-HALF-LAKE.z)<LAKE.r*1.6))WET[o]=WL}
 for(const q of PONDS3[m])dig(q);for(const q of[...BROOKS[m]||[],...BROOKS3[m]]){const st={...q,w:q.w.slice(),dep:q.dep.slice(),id:WATERS.length};WATERS.push(st);carve(st);STREAMS.push(st)}
 // the lake's surface reaches a little past its edge so the shore line comes from the ground, not the grid
 const W2=WET.slice();for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const o=j*N+i;if(W2[o]<-50)for(const q of[o-1,o+1,o-N,o+N,o-N-1,o+N+1])if(W2[q]===WL){WET[o]=WL;break}}}
export function waterAt(x,z){const i=Math.round((x+HALF)/CELL),j=Math.round((z+HALF)/CELL);return i<0||j<0||i>=N||j>=N?-99:WET[j*N+i]}
export const depthAt=(x,z)=>{const w=waterAt(x,z);return w<-50?-1:w-heightAt(x,z)};
// Which way the water runs, and how fast (m/s)
export function flowAt(x,z){let b=null,bd=99;for(const s of STREAMS)if(x>s.box[0]&&z>s.box[1]&&x<s.box[2]&&z<s.box[3])for(let k=0;k<s.P.length-2;k+=3){const d=Math.hypot(s.P[k][0]-x,s.P[k][1]-z);if(d<bd){bd=d;b=[s,k]}}if(!b||bd>b[0].w[b[1]]+1)return[0,0];const [s,k]=b,p=s.P[k],q=s.P[Math.min(k+2,s.P.length-1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,v=s.sp*lerp(1.5,.5,s.pool[k])*(1-.6*Math.min(1,bd/s.w[k]));return[(q[0]-p[0])/l*v,(q[1]-p[1])/l*v]}
// Docks and the road bridge. A deck starts at x,z on the bank and runs L metres along dx,dz
export function deckAt(x,z){for(const d of DECKS){const u=(x-d.x)*d.dx+(z-d.z)*d.dz,v=-(x-d.x)*d.dz+(z-d.z)*d.dx;if(u>-.35&&u<d.L+.1&&Math.abs(v)<d.w/2+.1)return d.y;if(d.T&&u>d.L-1.6&&u<d.L+.1&&Math.abs(v)<d.T/2+.1)return d.y}return-99}
export const floorAt=(x,z)=>Math.max(heightAt(x,z),deckAt(x,z));
function decks(m){const shore=a=>{let r=LAKE.r*1.5;const c=Math.cos(a),s=Math.sin(a);while(r>5&&heightAt(LAKE.x+c*r,LAKE.z+s*r)>WL-.02)r-=.5;return[r,c,s]};
 const dock=(a,L,n,T)=>{const[r,c,s]=shore(a),x=LAKE.x+c*(r+3.2),z=LAKE.z+s*(r+3.2);DECKS.push({x,z,dx:-c,dz:-s,L,w:1.7,y:WL+.62,T,n});SPOTS.push({n,k:'dock',x,z,yaw:Math.atan2(c,s),d:'deep'})};
 if(MIN){for(const q of DOCKS_MN){const c=Math.cos(q.a),s=Math.sin(q.a);let r=0;while(r<400&&heightAt(q.x+c*r,q.z+s*r)<WL-.02)r+=.5;const x=q.x+c*(r+3.2),z=q.z+s*(r+3.2);DECKS.push({x,z,dx:-c,dz:-s,L:q.L,w:1.7,y:WL+.62,T:q.T,n:q.n});SPOTS.push({n:q.n,k:'dock',x,z,yaw:Math.atan2(c,s),d:'deep'})}for(const q of REEFS)SPOTS.push({n:q.n,k:'reef',x:q.x,z:q.z,boat:1});for(const q of WEEDS_MN)SPOTS.push({n:q.n,k:'weeds',x:q.x,z:q.z,boat:1})}else if(AK){dock(-.36,28,'Spruce Landing',5);dock(2.49,22,'West Narrows',3)}else if(m==='maine'){dock(-.34,25,'Lake dock',5);dock(2.55,16,'West landing')}else if(JUR){dock(-.75,24,'Lagoon dock',5);dock(2.5,18,'Boat landing',3.4)}else if(m==='texas')dock(-.42,15,'Tank pier',3.6);else dock(-.5,17,'Waterhole jetty',3.8);
 for(const p of PONDS){const t=p.at??0,c=Math.cos(t),s=Math.sin(t);let r=p.r*1.6;while(r>5&&heightAt(p.x+c*r,p.z+s*r)>p.y-.02)r-=.5;const x=p.x+c*(r+(p.dock?3.2:1.2)),z=p.z+s*(r+(p.dock?3.2:1.2));if(p.dock)DECKS.push({x,z,dx:-c,dz:-s,L:p.dock,w:1.5,y:p.y+.55,n:p.n+' dock',pond:1});SPOTS.push({n:p.n,k:'pond',own:1,x,z,yaw:Math.atan2(c,s),d:p.deep>6?'deep':''})}
 for(const s of STREAMS){for(const R of ROADS){let bi=-1,b=9;R.forEach((p,i)=>{if(waterId(...p)!==s.id)return;const d=edgeD[(Math.round((p[1]+HALF)/CELL))*N+Math.round((p[0]+HALF)/CELL)]??99;if(d<b){b=d;bi=i}});if(bi<0||b>1)continue;const p=R[bi],q=R[Math.min(R.length-1,bi+4)],o=R[Math.max(0,bi-4)],l=Math.hypot(q[0]-o[0],q[1]-o[1]),dx=(q[0]-o[0])/l,dz=(q[1]-o[1])/l,y=waterAt(...p)+1.15;let a=0,e=0;while(a<(MIN?27:17)&&heightAt(p[0]-dx*a,p[1]-dz*a)<y-.12)a+=.5;while(e<(MIN?27:17)&&heightAt(p[0]+dx*e,p[1]+dz*e)<y-.12)e+=.5;DECKS.push({x:p[0]-dx*(a+.6),z:p[1]-dz*(a+.6),dx,dz,L:a+e+1.2,w:3.6,y,bridge:1,n:'Bridge'})}
  if(s.lake&&(MIN||JUR||s.id<=PONDS.length+BROOKS[m].length))SPOTS.push({n:MIN||JUR?s.n+' mouth':'Brook mouth',k:'inlet',x:s.P.at(-26)[0],z:s.P.at(-26)[1]});let last=-200,c=0;for(let k=30;k<s.P.length-50&&c<(s.spots??4);k++)if(s.pool[k]>.97&&k-last>95&&k>(s.i0||0)+20&&k<(s.i1??1e9)-20&&Math.max(Math.abs(s.P[k][0]),Math.abs(s.P[k][1]))<LIMIT-10){last=k;c++;const t=s.P[Math.min(k+4,s.P.length-1)],p=s.P[k],l=Math.hypot(t[0]-p[0],t[1]-p[1]),nx=-(t[1]-p[1])/l,nz=(t[0]-p[0])/l,w=s.w[k]+2.6;SPOTS.push({n:c===1?s.n:MIN||JUR||s.id>PONDS.length+BROOKS[m].length?s.n+' '+c:'Pool '+c,k:'pool',own:s.fish?1:0,x:p[0]+nx*w,z:p[1]+nz*w,yaw:Math.atan2(nx,nz)})}}
 // where fish like to be: weed beds in the shallows, drowned timber, rock piles, the edge of the deep water
 let sd=5;const R=()=>hash2(sd++,17,901),kinds={alaska:['rocks','timber','rocks','reeds','rocks','timber'],maine:['pads','timber','rocks','pads','rocks','timber','rocks'],texas:['timber','pads','timber','reeds','pads'],savanna:['reeds','timber','reeds','rocks','reeds'],jurassic:['pads','timber','rocks','reeds','pads','timber','rocks']}[m];if(MIN)beds(R);else for(let i=0,t=0;i<(AK?30:m==='maine'||JUR?26:13)&&t<900;t++){const a=R()*6.283,q=Math.sqrt(R())*LAKE.r*1.3,x=LAKE.x+Math.cos(a)*q,z=LAKE.z+Math.sin(a)*q,d=depthAt(x,z),k=kinds[i%kinds.length];const ok=k==='pads'?d>.35&&d<1.5:k==='reeds'?d>.05&&d<.7:k==='timber'?d>.9&&d<4.5:d>1.2&&d<8;if(!ok||STRUCT.some(s=>Math.hypot(s.x-x,s.z-z)<14)||DECKS.some(s=>Math.hypot(s.x+s.dx*s.L/2-x,s.z+s.dz*s.L/2-z)<13))continue;STRUCT.push({k,x,z,r:k==='pads'?7+R()*6:k==='reeds'?5+R()*4:3.5,seed:sd});i++}
 // small waters keep their own: whatever grows in them, set about the bed
 for(const p of PONDS){const ks=p.cover;for(let i=0,t=0;i<(p.r>55?12:8)&&t<400;t++){const a=R()*6.283,q=Math.sqrt(R())*p.r*1.15,x=p.x+Math.cos(a)*q,z=p.z+Math.sin(a)*q,d=waterId(x,z)===p.id?depthAt(x,z):-1,k=ks[i%ks.length],ok=k==='pads'?d>.35&&d<1.6:k==='reeds'?d>.05&&d<.7:k==='timber'?d>.7&&d<4:d>.8&&d<7;if(!ok||STRUCT.some(s=>Math.hypot(s.x-x,s.z-z)<9)||DECKS.some(s=>Math.hypot(s.x+s.dx*s.L/2-x,s.z+s.dz*s.L/2-z)<s.L/2+4))continue;STRUCT.push({k,x,z,r:k==='pads'?4+R()*4:k==='reeds'?4+R()*3:3,seed:sd,s:k==='timber'||k==='rocks'?1:0});i++}}
 for(const s of STREAMS)for(let k=20;k<s.P.length-30;k+=24){const p=s.P[k],a=R()*6.283,w=s.w[k]*.6;if(s.pool[k]>.5)STRUCT.push({k:R()<.5?'rocks':'timber',x:p[0]+Math.cos(a)*w,z:p[1]+Math.sin(a)*w,r:2.2,seed:sd,s:1})}}
// The big lake of the Minnesota map: rock on every reef, weeds and rice in the shallow bays, drowned timber along the banks
function beds(R){const far=(x,z,q)=>!STRUCT.some(s=>Math.abs(s.x-x)<q&&Math.hypot(s.x-x,s.z-z)<q)&&!DECKS.some(s=>Math.hypot(s.x+s.dx*s.L/2-x,s.z+s.dz*s.L/2-z)<15);for(const r of REEFS)for(let i=0;i<3;i++){const a=i*2.1+r.x,q=i?r.r*.5:0;STRUCT.push({k:'rocks',x:r.x+Math.cos(a)*q,z:r.z+Math.sin(a)*q,r:4,seed:i+7})}
 for(const q of WEEDS_MN)for(let i=0,t=0;i<9&&t<160;t++){const a=R()*6.283,l=Math.sqrt(R())*95,x=q.x+Math.cos(a)*l,z=q.z+Math.sin(a)*l,d=depthAt(x,z),k=i%3?'pads':'reeds';if((k==='pads'?d>.35&&d<1.9:d>.05&&d<.8)&&far(x,z,12)){STRUCT.push({k,x,z,r:7+R()*5,seed:i+1});i++}}
 const kinds=['rocks','pads','timber','reeds','rocks','timber','pads'];for(let i=0,t=0;i<78&&t<9000;t++){const x=-1180+R()*2560,z=-760+R()*1900,d=depthAt(x,z),k=kinds[i%7];if(waterAt(x,z)!==WL||waterId(x,z)||!(k==='pads'?d>.35&&d<1.6:k==='reeds'?d>.05&&d<.7:k==='timber'?d>.9&&d<4.5:d>1.2&&d<6)||!far(x,z,26))continue;STRUCT.push({k,x,z,r:k==='pads'?7+R()*6:k==='reeds'?5+R()*4:3.5,seed:t});i++}}
// The fishing cabin: near the main dock, on dry level ground, porch to the water. x,z its middle, ry its turn, dx,dz the way the porch faces
export const LODGE={x:0,z:0,ry:0,dx:0,dz:1,y:0};
function lodge(){const k=DECKS.find(d=>!d.bridge);if(!k)return;let best=null,bs=1e9;for(let b=15;b<=30;b+=2.5)for(const s of[-14,-10,-7,7,10,14]){const x=k.x-k.dx*b-k.dz*s,z=k.z-k.dz*b+k.dx*s;let lo=1e9,hi=-1e9,wet=0,rd=99,ed=99;for(let a=0;a<12;a++)for(const r of[4,9]){const X=x+Math.cos(a*.524)*r,Z=z+Math.sin(a*.524)*r,h=heightAt(X,Z),o=clamp(Math.round((Z+HALF)/CELL),0,N-1)*N+clamp(Math.round((X+HALF)/CELL),0,N-1);lo=Math.min(lo,h);hi=Math.max(hi,h);wet+=depthAt(X,Z)>-.1?1:0;rd=Math.min(rd,roadD[o]);ed=Math.min(ed,edgeD[o])}const q=(hi-lo)+wet*4+(rd<5?20:0)+(ed<6?20:0)+b*.05;if(q<bs){bs=q;best=[x,z]}}
 const L=LODGE;[L.x,L.z]=best;const tx=k.x+k.dx*k.L*.8-L.x,tz=k.z+k.dz*k.L*.8-L.z,l=Math.hypot(tx,tz);L.dx=tx/l;L.dz=tz/l;L.ry=Math.atan2(L.dx,L.dz);let y=0;for(let a=0;a<8;a++)y+=heightAt(L.x+Math.cos(a*.785)*4,L.z+Math.sin(a*.785)*4)/8;y=L.y=Math.max(y,WL+1.25);
 const each=(R,f)=>{const ci=Math.round((L.x+HALF)/CELL),cj=Math.round((L.z+HALF)/CELL),n=Math.ceil(R/CELL);for(let j=cj-n;j<=cj+n;j++)for(let i=ci-n;i<=ci+n;i++)if(i>=0&&j>=0&&i<GN&&j<GN)f(i,j)};
 each(24,(i,j)=>{const d=Math.hypot(i*CELL-HALF-L.x,j*CELL-HALF-L.z),o=j*N+i;if(d<23&&WET[o]<-50)H[o]=lerp(y,H[o],smooth(9.5,22,d))});
 const px=L.x+L.dx*4,pz=L.z+L.dz*4,ex=k.x+k.dx,ez=k.z+k.dz,pl=Math.hypot(ex-px,ez-pz);
 each(46,(i,j)=>{const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,d=Math.hypot(x-L.x,z-L.z),o=(j*GN+i)*4,u=clamp(((x-px)*(ex-px)+(z-pz)*(ez-pz))/(pl*pl)),w=Math.hypot(x-px-(ex-px)*u,z-pz-(ez-pz)*u)+(hash2(i-OFF,j-OFF)-.5)*.6,t=Math.min(smooth(15,24,d),smooth(4,7.5,w));COVER[o]*=t;if(SAV)COVER[o+1]*=.2+.8*t;if(!SAV)COVER[o+2]=Math.max(COVER[o+2],(1-smooth(15,22,d))*150);const path=1-smooth(1,2.1,w);COVER[o+3]=Math.max(COVER[o+3],path*230*(WET[j*N+i]<-50?1:0));COVER[o+2]*=1-path;if(d<7)COVER[o+2]*=smooth(4,7,d)})}
// Cabins out along the roads, for the player to find. Each wanted spot goes to the best level ground beside the nearest stretch of road: a cleared pad, the porch to the road, a track out to it
export const HUTS=[];
const WANT={maine:[[-800,90],[130,620],[620,-130]],alaska:[[-811,85],[128,604],[690,-215]],texas:[[-480,-60],[300,735],[930,-300]],savanna:[[-860,140],[900,330],[30,470]],minnesota:WANT_MN,jurassic:WANT_J};
function huts(m){HUTS.length=0;const all=ROADS.flat();for(const[wx,wz]of WANT[m]||[]){let best=null,bs=1e9;for(const R of MIN?ROADS:[ROAD,ROAD2])for(let i=6;i<R.length-6;i+=3){const p=R[i],far=Math.hypot(p[0]-wx,p[1]-wz);if(far>170||Math.max(Math.abs(p[0]),Math.abs(p[1]))>(MIN?1500:915))continue;const a=R[i-5],b=R[i+5],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;for(const s of[1,-1])for(const o of[15,19]){const x=p[0]+nx*s*o,z=p[1]+nz*s*o;let lo=1e9,hi=-1e9,bad=0;for(let q=0;q<12;q++)for(const r of[4,9]){const X=x+Math.cos(q*.524)*r,Z=z+Math.sin(q*.524)*r,h=heightAt(X,Z);lo=Math.min(lo,h);hi=Math.max(hi,h);if(depthAt(X,Z)>-.4)bad+=3}
    if(!(bad>30))for(const q of all)if(Math.abs(q[0]-x)<11&&Math.hypot(q[0]-x,q[1]-z)<11)bad+=6;const q=(hi-lo)*1.4+bad+far*.075+Math.abs(heightAt(p[0],p[1])-(lo+hi)/2);if(q<bs){bs=q;best={x,z,rx:p[0],rz:p[1]}}}}
  if(!best||HUTS.some(h=>Math.hypot(h.x-best.x,h.z-best.z)<200))continue;const L=best,l=Math.hypot(L.rx-L.x,L.rz-L.z);L.dx=(L.rx-L.x)/l;L.dz=(L.rz-L.z)/l;L.ry=Math.atan2(L.dx,L.dz);L.q=bs;let y=0;for(let a=0;a<8;a++)y+=heightAt(L.x+Math.cos(a*.785)*4,L.z+Math.sin(a*.785)*4)/8;y=L.y=lerp(y,heightAt(L.rx,L.rz),.5);
  const near=CUTS.filter(c=>c.n!=='Camp'&&(MIN||!CUTS3[m].includes(c))&&!HUTS.some(h=>h.c===c)).sort((a,b)=>Math.hypot(a.x-L.x,a.z-L.z)-Math.hypot(b.x-L.x,b.z-L.z))[0];L.c=near;L.n=near.n+(m==='savanna'?' camp':' cabin');
  const each=(R,f)=>{const ci=Math.round((L.x+HALF)/CELL),cj=Math.round((L.z+HALF)/CELL),n=Math.ceil(R/CELL);for(let j=cj-n;j<=cj+n;j++)for(let i=ci-n;i<=ci+n;i++)if(i>=0&&j>=0&&i<GN&&j<GN)f(i,j)};
  each(30,(i,j)=>{const o=j*N+i,d=Math.hypot(i*CELL-HALF-L.x,j*CELL-HALF-L.z);if(d<29&&WET[o]<-50)H[o]=lerp(lerp(y,H[o],smooth(9,28,d)),H[o],1-smooth(2.5,6,roadD[o]))});
  const px=L.x+L.dx*3.6,pz=L.z+L.dz*3.6,pl=Math.hypot(L.rx-px,L.rz-pz);
  each(28,(i,j)=>{const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,d=Math.hypot(x-L.x,z-L.z),o=(j*GN+i)*4,u=clamp(((x-px)*(L.rx-px)+(z-pz)*(L.rz-pz))/(pl*pl)),w=Math.hypot(x-px-(L.rx-px)*u,z-pz-(L.rz-pz)*u)+(hash2(i-OFF,j-OFF)-.5)*.6,t=Math.min(smooth(12,20,d),smooth(4,7.5,w));COVER[o]*=t;if(SAV)COVER[o+1]*=.2+.8*t;else COVER[o+2]=Math.max(COVER[o+2],(1-smooth(12,18,d))*140);const path=1-smooth(1,2.2,w);COVER[o+3]=Math.max(COVER[o+3],path*230);COVER[o+2]*=1-path;if(d<7)COVER[o+2]*=smooth(4,7,d)});HUTS.push(L)}}
export const nearHut=(x,z,r)=>HUTS.some(h=>Math.hypot(h.x-x,h.z-z)<r);
export function generate(m='maine'){ROADS=[ROAD,ROAD2,...ROADS3[m].map(p=>spline(p))];CUTS.push(...CUTS3[m]);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=rawH(i*CELL-HALF,j*CELL-HALF);
 // roads: smooth grade, then blend the banks
 const rh=new Float32Array(N*N);
 for(const R of ROADS){let hs=R.map(p=>rawH(...p));for(let k=0;k<(JUR?18:5);k++)hs=hs.map((h,i)=>{let s=0,n=0;for(let q=-9;q<=9;q++){const v=hs[clamp(i+q,0,hs.length-1)];s+=v;n++}return s/n});
  if(JUR){/* camp keeps its own level, and where one road meets another both are at the same height */hs=hs.map((h,i)=>lerp(rawH(...R[i]),h,smooth(45,120,Math.hypot(R[i][0]-CABIN.x,R[i][1]-CABIN.z))));for(const e of[0,R.length-1]){let b=null,bd=5;for(const Q of ROADS){if(Q===R)break;Q.forEach((q,k)=>{const d=Math.hypot(q[0]-R[e][0],q[1]-R[e][1]);if(d<bd){bd=d;b=Q.hs[k]}})}if(b!==null){const o=b-hs[e];hs=hs.map((h,i)=>h+o*(1-smooth(0,70,Math.abs(i-e))))}}R.hs=hs}
  R.forEach((p,k)=>{const ci=Math.round((p[0]+HALF)/CELL),cj=Math.round((p[1]+HALF)/CELL);for(let j=cj-8;j<=cj+8;j++)for(let i=ci-8;i<=ci+8;i++){if(i<0||j<0||i>=N||j>=N)continue;const d=Math.hypot(i*CELL-HALF-p[0],j*CELL-HALF-p[1]),o=j*N+i;if(d<roadD[o]){roadD[o]=d;rh[o]=hs[k]}}})}
 for(let o=0;o<N*N;o++)if(roadD[o]<15)H[o]=lerp(Math.max(rh[o],WL+.8),H[o],smooth(3.2,14,roadD[o]));
 {const a=H[Math.round((RANGE.z0+HALF)/CELL)*N+Math.round((RANGE.x0+HALF)/CELL)],e=H[Math.round((RANGE.z1+HALF)/CELL)*N+Math.round((RANGE.x1+HALF)/CELL)];const b=clamp(e,a-7,a+7);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*CELL-HALF-RANGE.x0,z=j*CELL-HALF-RANGE.z0,u=x*RANGE.dx+z*RANGE.dz,w=Math.abs(-x*RANGE.dz+z*RANGE.dx);if(u<-14||u>312||w>30)continue;const t=clamp(u/290);const h=lerp(a,b,t)-.5+3.2*smooth(283,291,u)*(1-smooth(9,16,w));H[j*N+i]=lerp(h,H[j*N+i],Math.max(smooth(9,28,w),smooth(296,312,u),1-smooth(-14,-2,u)))}}
 if(SAV){coverS(m);decks(m);lodge();huts(m);return}
 floodAll(m);
 // cover: R canopy density, G conifer share, B grass, A road
 for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,h=H[j*N+i],o=(j*GN+i)*4,rd=roadD[j*N+i]+(hash2(i-OFF,j-OFF)-.5)*.8;
  const cut=cutAt(x,z),wet=1-smooth(WL+.2,WL+2.2,h);let den=(1-cut)*(1-wet)*smooth(3.6,7,rd)*(.62+.6*fbm(x/60,z/60,2,50));
  if(AK){ // spruce and gold birch in stands with open tundra between them, thinning out up the slopes. Gravel bars along the river
   const ed=edgeD[j*N+i]+(hash2(j-OFF,i-OFF)-.5)*.8,line=1-smooth(58,98,h+16*(noise2(x/40,z/40,92)-.5)),stand=smooth(.40,.60,fbm(x/118,z/118,3,50)),bar=ed<26?8*smooth(.42,.66,fbm(x/44+7,z/44,2,95)):0,
    gr=Math.max(1-smooth(1.9,3.3,rd),1-smooth(bar-.1,bar+1.6,ed),(1-smooth(WL-.1,WL+1.1+.8*noise2(x/20,z/20,96),h)));
   den=(1-cut)*(1-wet)*smooth(3.6,7,rd)*(.10+.88*stand)*(.75+.4*noise2(x/17,z/17,97))*line*smooth(bar+2,bar+7,ed);
   const mead=smooth(.40,.60,fbm(x/52,z/52,3,98)),low=1-smooth(52,86,h);
   COVER[o]=clamp(den)*255;COVER[o+1]=smooth(.10,.42,den)*255;COVER[o+2]=clamp((cut*(.10+.85*mead)*(.35+.65*low)+.14*low*mead*(1-den)+.7*wet+.6*(1-smooth(bar+2,bar+10,ed)))*(1-gr)*smooth(1.6,3.6,rd))*255;COVER[o+3]=gr*255;continue}
  if(JUR){ // jungle: closed canopy with thinner glades in it, tall grass in the old enclosures, ferns everywhere between
   const ed=edgeD[j*N+i]+(hash2(j-OFF,i-OFF)-.5)*.8,glade=smooth(.56,.70,fbm(x/92+4,z/92,3,161)),con=clamp(smooth(.38,.64,fbm(x/180,z/180,3,60))),steep=1-smooth(.72,.86,2/Math.hypot(H[j*N+i+1]-h,H[(j+1)*N+i]-h,2));
   den=(1-cut)*(1-wet)*smooth(3.4,7,rd)*(.66+.55*fbm(x/60,z/60,2,50))*(1-.72*glade)*(1-.55*steep)*smooth(1.6,5.5,ed);
   COVER[o]=clamp(den)*255;COVER[o+1]=con*255;COVER[o+2]=clamp((cut*(.55+.6*smooth(.30,.55,fbm(x/36,z/36,2,163)))*(1-wet)+.5*glade*(1-cut)+.35*(1-smooth(4,10,rd))+.3*wet+.7*(1-smooth(3,9,ed)))*smooth(.2,1.6,ed)*(1-.7*steep)*smooth(1.6,3.6,rd))*255;COVER[o+3]=Math.max(1-smooth(1.9,3.3,rd),1-smooth(-.1,.9,ed))*255;continue}
  const con=clamp(smooth(.40,.62,fbm(x/210,z/210,3,60)+(h>86?.12:0)+(h<27?.13:0)+(MIN?.10+.22*(1-smooth(22,34,h)):0)));
  const ed=edgeD[j*N+i]+(hash2(j-OFF,i-OFF)-.5)*.8;den*=smooth(1.6,5.5,ed);COVER[o]=clamp(den)*255;COVER[o+1]=con*255;COVER[o+2]=clamp((cut*(1-wet)+.35*(1-smooth(4,10,rd))+.25*wet+.7*(1-smooth(3,9,ed)))*smooth(.2,1.6,ed))*255;COVER[o+3]=Math.max(1-smooth(1.9,3.3,rd),1-smooth(-.1,.9,ed))*255}
 decks(m);lodge();huts(m)}
// River bed cut into the plain, then trees along water and scattered in clumps, grass nearly everywhere, sand on tracks and in the bed
function coverS(m){riverD.fill(99);for(const p of RIVER){const ci=Math.round((p[0]+HALF)/CELL),cj=Math.round((p[1]+HALF)/CELL);for(let j=cj-26;j<=cj+26;j++)for(let i=ci-26;i<=ci+26;i++){if(i<0||j<0||i>=N||j>=N)continue;const d=Math.hypot(i*CELL-HALF-p[0],j*CELL-HALF-p[1]),o=j*N+i;if(d<riverD[o])riverD[o]=d}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=j*N+i;if(riverD[o]>48)continue;const x=i*CELL-HALF,z=j*CELL-HALF,w=7.5+3*(noise2(x/40,z/40,61)-.5)*2,cut=(1-smooth(w,w+6.5,riverD[o]))*2.7+(1-smooth(w+6,46,riverD[o]))*.8;const near=1-smooth(3,8,roadD[o])*1;if(H[o]>WL+.35)H[o]=Math.max(WL+.35,H[o]-cut*(1-.45*Math.max(0,near)))}
 floodAll(m);
 for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,h=H[j*N+i],o=(j*GN+i)*4,rd=roadD[j*N+i]+(hash2(i-OFF,j-OFF)-.5)*.8,rv=riverD[j*N+i]+(hash2(j-OFF,i-OFF)-.5)*1.4;
  const cut=cutAt(x,z),wt=Math.hypot(x-LAKE.x,z-LAKE.z)/LAKE.r,pan=1-smooth(.7,1.0,Math.hypot(x-BOG.x,z-BOG.z)/BOG.r+(fbm(x/22,z/22,2,43)-.5)*.35),bare=Math.max(pan,(1-smooth(1.25,2.0,wt))*.85),clump=smooth(.50,.72,fbm(x/84,z/84,3,50)),bank=smooth(8,12,rv)*(1-smooth(24,44,rv));
  if(TEX){coverT(x,z,h,o,rd,rv,cut,wt,bare,clump,bank,edgeD[j*N+i]+(hash2(j-OFF,i-OFF)-.5)*.8);continue}
  let koz=0;for(const k of KOPJES)koz=Math.max(koz,1-smooth(.7,1.15,Math.hypot(x-k.x,z-k.z)/k.r));
  let den=(.09+.62*clump)*(1-cut*.86)+bank*.55+koz*.18;den*=(1-bare)*smooth(4,8,rd)*smooth(8,11,rv)*(h>WL+.6?1:0);
  const scrub=clamp(smooth(.50,.70,fbm(x/70+5,z/70,3,60))*(1-cut*.7)+bank*.35+.25*(CUTS[5]&&Math.hypot(x-CUTS[5].x,z-CUTS[5].z)<150?1:0))*(1-bare);
  const patchy=smooth(.28,.46,fbm(x/27,z/27,2,71));
  const ed=edgeD[j*N+i]+(hash2(j-OFF,i-OFF)-.5)*.8,eg=smooth(.2,1.8,ed);den*=smooth(1.5,4.5,ed);COVER[o]=clamp(den)*255;COVER[o+1]=clamp(Math.max(scrub,pan))*255;COVER[o+2]=clamp((.42+.58*patchy)*(1-bare*.92)*(1-koz*.45)*smooth(1.6,4.2,rd)*(ed<22?eg:smooth(7,11,rv)))*255;COVER[o+3]=Math.max(1-smooth(1.7,2.9,rd),ed<22?1-smooth(-.1,1.1,ed):1-smooth(6.5,9,rv))*255}}
// Brush in thick patches with open lanes, juniper on the stony hills, oaks and elms down the creek, bare tank edges and wallows
function coverT(x,z,h,o,rd,rv,cut,wt,bare,clump,bank,ed){let se=senderoAt(x,z);for(let i=0;i<3;i++)se=Math.max(se,1-smooth(7,12,segD(x,z,[[BLINDS[i].x,BLINDS[i].z],[FEEDERS[i].x,FEEDERS[i].z]])));const thick=smooth(.42,.62,fbm(x/76+9,z/76,3,50)),hill=smooth(39,46,h);
 let den=(.22+.74*thick)*(1-cut*.90)+bank*.62+hill*.22*(1-cut);den*=(1-bare)*smooth(4,8,rd)*(ed<22?smooth(1.5,4.5,ed):smooth(8,11,rv))*(1-se)*(h>WL+.6?1:0);
 const hog=1-smooth(110,170,Math.hypot(x-CUTS[5].x,z-CUTS[5].z)),scrub=clamp((.25+.85*smooth(.38,.60,fbm(x/58+5,z/58,3,60)))*(1-cut*.80)+hog*.4+hill*.15)*(1-bare)*(1-se);
 const patchy=smooth(.30,.52,fbm(x/23,z/23,2,71));
 COVER[o]=clamp(den)*255;COVER[o+1]=clamp(Math.max(scrub,bare*.9))*255;COVER[o+2]=clamp((.42+.50*patchy)*(1-bare*.95)*(1-hill*.36)*(1-se*.18)*smooth(1.6,4.2,rd)*(ed<22?smooth(.2,1.8,ed):smooth(7,11,rv)))*255;COVER[o+3]=Math.max(1-smooth(1.7,2.9,rd),ed<22?1-smooth(-.1,1.1,ed):1-smooth(6.5,9,rv))*255}
// How tall the grass stands, 0..1: broad grazed lawns between stands of tall grass
export const sward=(x,z)=>TEX?lerp(.66,1.12,smooth(.46,.64,fbm(x/84+3,z/84,2,90)))*(1-.30*senderoAt(x,z)):SAV?lerp(.34,1,smooth(.44,.60,fbm(x/130+3,z/130,2,90))):1;
export const bareAt=(x,z)=>SAV?1-smooth(.7,1.05,Math.hypot(x-BOG.x,z-BOG.z)/BOG.r):0;
const at=(i,j)=>H[clamp(j,0,N-1)*N+clamp(i,0,N-1)];
export function heightAt(x,z){const u=(x+HALF)/CELL,v=(z+HALF)/CELL,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;if(i<0||j<0||i>=N-1||j>=N-1)return rawH(x,z);const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1);return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
export function normalAt(x,z,o={}){const e=1.2,a=heightAt(x+e,z)-heightAt(x-e,z),b=heightAt(x,z+e)-heightAt(x,z-e),l=Math.hypot(a,b,2*e);o.x=-a/l;o.y=2*e/l;o.z=-b/l;return o}
export const coverAt=(x,z,k)=>{const i=clamp((x+HALF)/CELL|0,0,GN-1),j=clamp((z+HALF)/CELL|0,0,GN-1);return COVER[(j*GN+i)*4+k]/255};
// March a ray to the ground. Returns distance or null.
export function rayGround(o,d,max=1500){let t=0,p=0;while(t<max){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,h=y-heightAt(x,z);if(h<0){let a=p,b=t;for(let k=0;k<12;k++){const m=(a+b)/2;if(o.y+d.y*m-heightAt(o.x+d.x*m,o.z+d.z*m)<0)b=m;else a=m}return b}p=t;t+=Math.max(.4,Math.min(h*.6,t*.02+3))}return null}

// The slowest any color fades per metre of water on this map (the smallest k in CLARITY, water.js)
const BEDK=TEX?'.80':SAV?'1.25':AK?'.20':MIN?'.38':JUR?'.42':'.40';
// Depth of water everywhere; water.js fills it in
export const BEDT={value:null};
const CH=64,NC=2*HALF/CH,RSZ=13000;
// Alaska ground: heath of blueberry and dwarf birch, duff under the spruce, gravel by water and on the high slopes, bare rock where it is steep
const AKW=`float alp=vWP.y+34.*(nA-.5)+16.*(nB-.5); w[0]=(1.-grass)*(1.-con)*(1.02+.4*(nB-.5)); w[1]=(1.-grass)*(.55*con+.34)*(.55+.9*smoothstep(.40,.66,nA*.6+nC*.4)); w[2]=(1.-grass)*con*(1.0+.5*(nA-.5)); w[3]=grass*(1.15+.4*(nB-.5));
 w[4]=max(road*2.4,shore*2.2)+smoothstep(84.,122.,alp)*(.55+.9*nC)*1.15; slope=smoothstep(.86,.70,n0.y+(nB-.5)*.16); w[5]=(slope*2.8+smoothstep(104.,140.,alp)*(.5+.9*nB))*(1.-road)+smoothstep(.86,.95,nB*.6+nC*.4)*.8*(1.-road)*(1.-grass)*(1.-con);`;
// Beyond the map: spruce valleys, red and gold tundra above them, then scree, rock and snow. Slopes come from the baked picture
const AKFAR=`float mq=max(abs(P.x),abs(P.y)),mk=smoothstep(${HALF+126}.,${HALF+676}.,mq); vec3 rt=texture2D(rT,P*max(0.,1.-${HALF-OLD}./max(mq,1.))/${RSZ.toFixed(1)}+.5).xyz; vec2 rn=rt.xy*2.-1.;
 float r1=vt(P*.021),r2=vt(P*.057+9.),r3=vt(P*.13+3.),e1=.9; vec2 dn=vec2(vt((P+vec2(6.,0.))*.045)-vt((P-vec2(6.,0.))*.045),vt((P+vec2(0.,6.))*.045)-vt((P-vec2(0.,6.))*.045));
 vec3 mn=normalize(vec3(rn.x-dn.x*.34,sqrt(max(.04,1.-dot(rn,rn))),rn.y-dn.y*.34)); n0=normalize(mix(n0,mn,mk));
 float mel=vWP.y+(rt.z-.5)*210.*mk+70.*(r1-.5)+34.*(r2-.5),st=n0.y;
 vec3 fo=mix(vec3(.018,.030,.021),vec3(.034,.050,.030),r3),bi=vec3(.20,.125,.025),tu=mix(vec3(.105,.050,.026),vec3(.115,.090,.040),smoothstep(.35,.65,r2)),rk=mix(vec3(.085,.085,.090),vec3(.155,.148,.140),r2*.6+r3*.5);
 fo=mix(fo,bi,smoothstep(.60,.72,r1*.6+r3*.45)*.75); vec3 canopy=mix(fo*(.7+.6*r3),tu,smoothstep(95.,190.,mel+60.*(r3-.5)));
 canopy=mix(canopy,rk,max(smoothstep(230.,390.,mel),smoothstep(.80,.66,st)*smoothstep(130.,230.,mel)));
 float sn=smoothstep(400.,590.,mel+150.*(st-.75))*smoothstep(.50,.66,st+.10*(r3-.5)); canopy=mix(canopy,vec3(.66,.72,.80),sn);`;
// A first dusting of snow up high. It lies on the level and in the hollows between stones, and leaves steep rock bare
// Jungle seen from far off: broken crowns in several greens, bare lava where the walls are too steep to hold any
const JFAR=`float crag=smoothstep(.62,.44,n0.y+.16*(c1-.5)); vec3 canopy=mix(mix(vec3(.020,.042,.014),vec3(.052,.082,.022),smoothstep(.35,.65,c1*.6+c3*.5)),vec3(.082,.108,.030),smoothstep(.58,.80,c2)*.7)*(.50+.95*c2); canopy=mix(canopy,mix(vec3(.050,.046,.040),vec3(.10,.085,.068),c2),crag*.85);`;
const AKSNOW=`{float lum=dot(g,vec3(.35,.5,.15)),f=smoothstep(122.,190.,vWP.y+40.*(nA-.5)+18.*(nB-.5))*smoothstep(.66,.90,n0.y)*(1.-far); f=smoothstep(.36,.62,f*1.05+(.16-lum)*1.1+(nC-.5)*.28*step(.001,f)); g=mix(g,vec3(.66,.72,.79)*(.82+.24*nB),f*.94); nn.xy*=1.-.7*f;}`;
export class Terrain{
 constructor(tex){this.tex=tex;
  this.group=new THREE.Group();const cov=new THREE.DataTexture(COVER,GN,GN,THREE.RGBAFormat);cov.magFilter=cov.minFilter=THREE.LinearFilter;cov.needsUpdate=true;this.cover=cov;
  this.mat=patch(new THREE.MeshLambertMaterial({color:0xffffff}),'terrain6'+(TEX?'t':SAV?'s':AK?'a':JUR?'j':''),s=>{
   Object.assign(s.uniforms,{bdT:BEDT,gA:{value:tex.ground},gN:{value:tex.groundN},cov:{value:cov}});if(AK)s.uniforms.rT={value:tex.rangeT};
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vN3;').replace('#include <begin_vertex>','#include <begin_vertex>\nvN3=normal;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#include <packing>
precision highp sampler2DArray; uniform sampler2DArray gA,gN; uniform sampler2D cov,bdT; varying vec3 vN3;${AK?' uniform sampler2D rT;':''}`)
   .replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+DAPPLE+`\nvec3 gNrm; float gCan; const float HM[6]=float[6](${SAV?'.48,.29,.33,.77,.67,.48':'.57,.43,.28,.70,.21,.47'});`)
   .replace('#include <map_fragment>',`
 // a lake bed too deep to make out through the water above it gets one plain color in the same light, and the real bed fades into it.
 // The depth that counts is the one where the line of sight meets the surface, read from the same picture the water uses (water.js)
 float bdK=0.; vec3 bdC=vec3(0.); if(vWP.y<${WL.toFixed(2)}-1.5&&uE[4].y>${WL.toFixed(2)}&&max(abs(vWP.x),abs(vWP.z))<${HALF}.-4.){vec3 e=uE[4].xyz; vec2 sp=mix(e.xz,vWP.xz,(e.y-${WL.toFixed(2)})/(e.y-vWP.y));
  float q=(texture2D(bdT,(sp+${HALF}.+${CELL/2}.)/${(N*CELL).toFixed(1)}).r*10.2-1.)*(1.+.75/max(.30,normalize(e-vWP).y/.82))*${BEDK}; bdK=smoothstep(4.2,6.,q); if(bdK>0.)bdC=airlight(vec3(.10,.085,.06)*(uE[8].rgb+uE[7].rgb*.4),vWP); if(bdK>=1.){gl_FragColor=vec4(bdC,1.);return;}}
 vec2 P=vWP.xz; vec4 cv=texture2D(cov,(P+(vt2(P*1.1)-.5)*2.6+${HALF}.)/${2*HALF}.); vec3 n0=normalize(vN3);
 float dist=distance(vWP,uE[4].xyz);
 float far=smoothstep(${HALF-124}.,${HALF+76}.,max(abs(P.x),abs(P.y)));
 vec2 nq=vt2(P*.31+3.7); float nA=vt(P*.055),nB=nq.x,nC=vt(P*1.7);
 float con=cv.g,grass=cv.b,road=cv.a; float slope=smoothstep(.80,.66,n0.y+(nB-.5)*.14);
 float shore=1.-smoothstep(17.7,18.9,vWP.y+(nB-.5)*.8);
 float w[6]; 
 w[0]=(1.-grass)*(1.-con)*(1.05+.5*(nB-.5)); w[1]=(1.-grass)*(.42*con+.30*smoothstep(.55,.8,nA)); w[2]=(1.-grass)*con*(.9+.7*(nA-.5));
 w[3]=grass*(1.1+.4*(nB-.5)); w[1]+=grass*smoothstep(.50,.72,nA*.7+nB*.3)*1.25; w[4]=max(road*2.4,shore*2.2)+.0; w[5]=slope*2.6*(1.-road)+smoothstep(.80,.92,nB*.6+nC*.4)*.9*(1.-road)*(1.-grass);
 ${SAV?`w[0]=(1.-grass)*(.55+.5*(nB-.5))+cv.r*.75; w[1]=(1.-grass)*1.15+.30*smoothstep(.45,.75,nA); w[2]=smoothstep(.75,1.,con)*(1.-smoothstep(.10,.35,grass))*2.6+shore*1.5; w[3]=grass*(1.05+.5*(nB-.5)); w[4]=road*2.4; w[5]=slope*3.6*(1.-road);`:''}
 ${TEX?'w[5]+=smoothstep(41.,47.,vWP.y)*(1.-road)*smoothstep(.45,.75,nB*.7+nC*.3)*1.5*(1.-grass*.6)+smoothstep(.93,.82,n0.y)*2.2*(1.-road);':''}
 ${AK?AKW:''}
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
 if(far>0.){ ${AK?AKFAR:''} float c1=vt(P*.05+.5),c2=vt(P*.17+5.),c3=vt(P*.013+2.); ${TEX?'vec3 canopy=mix(vec3(.17,.145,.085),vec3(.062,.074,.038),smoothstep(.40,.58,c1*.55+c2*.5))*(.75+.5*c3);':SAV?'vec3 canopy=mix(vec3(.21,.155,.075),vec3(.085,.085,.045),smoothstep(.52,.66,c1*.55+c2*.5))*(.75+.5*c3);':AK?'':JUR?JFAR:'vec3 canopy=mix(mix(vec3(.030,.044,.024),vec3(.15,.078,.022),smoothstep(.42,.62,c1*.6+c3*.55)),vec3(.19,.12,.03),smoothstep(.6,.8,c2)*.6)*(.55+.9*c2);'}
 g=mix(g,canopy,far); }
 ${AK?AKSNOW:''}
 diffuseColor.rgb=g; gCan=cv.r*(1.-far); 
 gNrm=normalize(n0+vec3(nn.x*nk,0.,-nn.y*nk));
 diffuseColor.rgb*=1.-.38*gCan;
${SAV?'':` // sunlight that finds its way through the leaves, drawn out along the sun's direction like the real gaps are, on top of the far tree shadows
 if(gCan>.05&&distance(vWP,uE[6].xyz)>uE[6].w*.6){vec2 sh=normalize(uE[0].xz),q=vec2(dot(P,vec2(-sh.y,sh.x)),dot(P,sh)*uE[0].y); gFleck=smoothstep(.62,.84,vt(q*.62)*.5+vt(q*1.9+7.)*.5)*.65*smoothstep(.05,.3,gCan);}`}`)
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(gNrm,0.)).xyz); vec3 nonPerturbedNormal=normal;')
   .replace('#include <fog_fragment>','#include <fog_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,bdC,bdK);');
   shadeSun(s,'dapple(vWP,gCan)');
  });
  const idx=new Map();const index=s=>{if(!idx.has(s)){const n=CH/CELL/s+1,a=[],W=n+2;for(let j=0;j<W-1;j++)for(let i=0;i<W-1;i++){const p=j*W+i;a.push(p,p+W,p+1,p+1,p+W,p+W+1)}idx.set(s,new THREE.BufferAttribute(new Uint16Array(a),1))}return idx.get(s)};this.index=index;
  // A tree of ground tiles: 64 m tiles at full detail near you, up to 512 m tiles at one eighth detail far off, all with the same 32 x 32 grid.
  // The far ground looks as it did with 64 m tiles but takes a fraction of the drawing calls
  this.pool=[];const mk=(cx,cz,k)=>{const n={cx,cz,k,x:cx*CH-HALF,z:cz*CH-HALF,w:k*CH,m:null,kids:null};if(k>1){const h=k/2;n.kids=[mk(cx,cz,h),mk(cx+h,cz,h),mk(cx,cz+h,h),mk(cx+h,cz+h,h)]}return n};this.roots=[];/* 512 m pieces, and 256 m ones along two sides where those do not fit */const M8=NC-NC%8;for(let z=0;z<NC;z+=4)for(let x=0;x<NC;x+=4){if(x<M8&&z<M8){if(!(x%8)&&!(z%8))this.roots.push(mk(x,z,8))}else this.roots.push(mk(x,z,4))}this.on=[];
  this.outer();
 }
 mesh(c){if(c.m)return c.m;const s=c.k,n=33,W=n+2,p=new Float32Array(W*W*3),q=new Int8Array(W*W*4);let k=0,lo=1e9,hi=-1e9;for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++,k++){const ii=clamp(i,0,n-1),jj=clamp(j,0,n-1),sk=i!==ii||j!==jj,gx=c.cx*32+ii*s,gz=c.cz*32+jj*s,h=at(gx,gz)-(sk?1.2*s:0);lo=Math.min(lo,h);hi=Math.max(hi,h);p[k*3]=gx*CELL-HALF;p[k*3+1]=h;p[k*3+2]=gz*CELL-HALF;const a=at(gx+1,gz)-at(gx-1,gz),b=at(gx,gz+1)-at(gx,gz-1),l=Math.hypot(a,b,4);q[k*4]=-a/l*127;q[k*4+1]=4/l*127;q[k*4+2]=-b/l*127}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,4,true));g.setIndex(this.index(1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(c.x+c.w/2,(lo+hi)/2,c.z+c.w/2),Math.hypot(c.w*.71,(hi-lo)/2+2));const m=c.m=new THREE.Mesh(g,this.mat);m.matrixAutoUpdate=false;m.receiveShadow=true;m.visible=false;this.group.add(m);return m}
 update(cam,zoom,dir){const need={2:84,4:230,8:560},on=[];let left=this.on.length?4:1e9;const dl=dir?Math.hypot(dir.x,dir.z)||1:1,fx=dir?dir.x/dl:0,fz=dir?dir.z/dl:0;
  // ready: this piece can be drawn now, itself or through its parts. Counting a split piece as missing once used up the whole allowance every frame, and ground away from camp never sharpened
  const ready=n=>!!n.m||!!n.kids&&n.kids.every(ready);
  const go=n=>{if(n.k>1){const h=n.w/2-32,dx=Math.max(0,Math.abs(n.x+n.w/2-cam.x)-h),dz=Math.max(0,Math.abs(n.z+n.w/2-cam.z)-h),d=Math.max(0,Math.hypot(dx,dz)-40);let z=zoom;if(zoom>1.3&&dir){const ox=n.x+n.w/2-cam.x,oz=n.z+n.w/2-cam.z,o=Math.hypot(ox,oz),r=n.w*.75;if(o>r&&(ox*fx+oz*fz)/o<.86-r/o)z=1}
    if(d/z<need[n.k]){const miss=n.kids.filter(c=>!ready(c)).length;if(!miss||left>0){left-=miss;n.kids.forEach(go);return}}}this.mesh(n);on.push(n)};
  this.roots.forEach(go);const S=new Set(on);for(const n of this.on)if(!S.has(n))n.m.visible=false;for(const n of on)n.m.visible=true;this.on=on}
 outer(){if(AK)return this.range(); // rolling hills to the horizon
  const p=[],n=[],ix=[],rings=JUR?46:26,seg=JUR?288:128;for(let r=0;r<=rings;r++){const R=HALF-64+Math.pow(r/rings,1.7)*(6160-HALF+64);for(let a=0;a<seg;a++){let x=Math.cos(a/seg*6.28318)*R,z=Math.sin(a/seg*6.28318)*R;const m=Math.max(Math.abs(x),Math.abs(z));if(r<3){const k=(HALF-6+r*40)/m;x*=k;z*=k}else if(m<HALF+136){const k=(HALF+136+r*8)/m;x*=k;z*=k}
   const f=(x,z)=>{const h=rawH(x,z),d=Math.max(Math.abs(x),Math.abs(z))-HALF;if(JUR)return h+(d>0?smooth(0,130,d)*14:-1.5);return h+(d>0?smooth(0,130,d)*(SAV?3:10)+smooth(700,4000,d)*((TEX?55:SAV?80:120)*fbm(x/1500+3,z/1500,3,77)-10):-1.5)};const h=f(x,z);p.push(x,h,z);const e=22,A=f(x+e,z)-f(x-e,z),B=f(x,z+e)-f(x,z-e),l=Math.hypot(A,B,2*e);n.push(-A/l,2*e/l,-B/l)}}
  for(let r=0;r<rings;r++)for(let a=0;a<seg;a++){const b=(a+1)%seg,o=r*seg,q=o+seg;ix.push(o+a,o+b,q+a,q+a,o+b,q+b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);const m=new THREE.Mesh(g,this.mat);m.frustumCulled=false;this.group.add(m);this.outerMesh=m}
 // Alaska: a range grown with a river-erosion model and baked to a height table and a picture of its slopes. Eight wedges, so only the ones in view are drawn
 range(){const T=this.tex.rangeH,M=257,S=RSZ,cell=S*(1-1/1024)/(M-1),x0=-S/2+S/2048,g=(i,j)=>T[clamp(j,0,M-1)*M+clamp(i,0,M-1)]*.1,mt=(x,z)=>{const u=(x-x0)/cell,v=(z-x0)/cell,i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j;return(g(i,j)*(1-f)+g(i+1,j)*f)*(1-q)+(g(i,j+1)*(1-f)+g(i+1,j+1)*f)*q};
  const f=(x,z)=>{const m=Math.max(Math.abs(x),Math.abs(z)),d=m-HALF,k=1-(HALF-OLD)/Math.max(m,HALF);return lerp(rawH(x,z),40,smooth(300,1500,d))+(d>0?mt(x*k,z*k)+smooth(0,130,d)*6:-1.5)};
  const seg=320,rings=50,P=[],Q=[];for(let r=0;r<=rings;r++){const R=HALF-64+Math.pow(r/rings,1.45)*(6260-HALF+64);for(let a=0;a<seg;a++){let x=Math.cos(a/seg*6.2831853)*R,z=Math.sin(a/seg*6.2831853)*R;const m=Math.max(Math.abs(x),Math.abs(z));if(r<3){const k=(HALF-6+r*40)/m;x*=k;z*=k}else if(m<HALF+136){const k=(HALF+136+r*8)/m;x*=k;z*=k}const e=22,A=f(x+e,z)-f(x-e,z),B=f(x,z+e)-f(x,z-e),l=Math.hypot(A,B,2*e);P.push(x,f(x,z),z);Q.push(-A/l,2*e/l,-B/l)}}
  this.outerMesh=[];const W=8,n=seg/W;for(let w=0;w<W;w++){const p=[],q=[],ix=[];for(let r=0;r<=rings;r++)for(let a=0;a<=n;a++){const o=(r*seg+(w*n+a)%seg)*3;p.push(P[o],P[o+1],P[o+2]);q.push(Q[o],Q[o+1],Q[o+2])}for(let r=0;r<rings;r++)for(let a=0;a<n;a++){const o=r*(n+1)+a,b=o+n+1;ix.push(o,o+1,b,b,o+1,b+1)}
   const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(q,3));G.setIndex(ix);G.computeBoundingSphere();const m=new THREE.Mesh(G,this.mat);m.matrixAutoUpdate=false;this.group.add(m);this.outerMesh.push(m)}}
}
