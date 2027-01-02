// Minnesota lake country: one big lake of joined basins with islands and reefs, small lakes back in the woods, and the roads around it.
// Shape of the big lake: basins are ellipses, narrows are thick lines, islands are taken out again. All metres.
import {clamp,lerp,smooth,fbm,noise2} from '../core/util.js';
import {ROADS3,BROOKS3,PONDS3,CUTS3} from './outland.js';
import {ROADS_MN} from './lakeroads.js';
const WL=17.5; // the same water level as every map's main lake
// x, z, half width, half height, turn, deepest water
export const BASINS=[
 {n:'Loon Lake',x:160,z:50,a:600,b:375,r:-.12,deep:19},
 {n:'West Arm',x:-800,z:170,a:300,b:450,r:.10,deep:12},
 {n:'South Bay',x:400,z:890,a:470,b:235,r:.08,deep:8.5},
 {n:'Pine Bay',x:1040,z:250,a:225,b:390,r:-.10,deep:14},
 {n:'Sturgeon Bay',x:-520,z:850,a:250,b:175,r:.25,deep:10},
 {n:'Rice Bay',x:-290,z:-430,a:190,b:140,r:-.5,deep:3.2}];
// [x0,z0,x1,z1,half width,depth]
const NARROWS=[[-400,110,-560,140,52,7],[330,380,360,720,58,6.5],[700,120,870,190,46,7.5],[-740,540,-620,730,54,6],[-170,-250,-250,-360,70,3.4]];
// x, z, radius, length against width, turn
export const ISLES=[{n:'Big Island',x:30,z:95,r:84,k:1.5,t:.4},{n:'Blueberry Island',x:345,z:-95,r:52,k:1.3,t:-.5},{n:'Gull Rock',x:-205,z:-70,r:24,k:1.2,t:.2},{n:'Birch Island',x:500,z:165,r:40,k:1.6,t:1},{n:'',x:150,z:285,r:17,k:1.3,t:0},{n:'',x:-90,z:215,r:13,k:1.1,t:0},
 {n:'Cedar Island',x:-850,z:40,r:62,k:1.5,t:1.2},{n:'',x:-715,z:330,r:28,k:1.2,t:.6},{n:'Raspberry Island',x:545,z:905,r:54,k:1.5,t:.1},{n:'',x:235,z:850,r:22,k:1.4,t:.8},{n:'Norway Island',x:1060,z:330,r:46,k:1.6,t:1.3},{n:'',x:990,z:30,r:18,k:1.2,t:0},{n:'',x:-470,z:850,r:26,k:1.5,t:.3}];
// Rock humps that come up out of deep water: x, z, radius, depth over the top. Walleye, smallmouth and the big fish hold on them
export const REEFS=[{n:'Sunken reef',x:215,z:-25,r:34,top:2.2},{n:'Gull reef',x:-150,z:20,r:30,top:1.8},{n:'South hump',x:330,z:160,r:38,top:3},{n:'East hump',x:560,z:20,r:30,top:2.6},{n:'Cedar reef',x:-880,z:250,r:32,top:2},{n:'West hump',x:-690,z:90,r:28,top:2.8},{n:'Pine Bay reef',x:1000,z:190,r:30,top:2.3},{n:'Long bar',x:1095,z:470,r:34,top:2.8},{n:'Mid bay rocks',x:390,z:950,r:28,top:1.7},{n:'Sturgeon hump',x:-600,z:870,r:26,top:3.2}];
const ell=(x,z,e)=>{const c=Math.cos(e.r),s=Math.sin(e.r),dx=x-e.x,dz=z-e.z,u=(dx*c+dz*s)/e.a,v=(-dx*s+dz*c)/e.b,q=Math.hypot(u,v);return(q-1)*Math.min(e.a,e.b)*(q>1?1.15:1)};
const seg=(x,z,a)=>{const dx=a[2]-a[0],dz=a[3]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-a[4]};
const isle=(x,z,i)=>{const c=Math.cos(i.t),s=Math.sin(i.t),dx=x-i.x,dz=z-i.z,a=Math.atan2(dz,dx);return(Math.hypot((dx*c+dz*s)/i.k,-dx*s+dz*c)/(1+.14*Math.sin(a*3+i.x)+.09*Math.sin(a*5+i.z))-i.r)};
// [metres to the shore (under 0 in the water), deepest the water gets around here, metres to the nearest island shore]
const AWAY=[400,10,1e9];
export function lakeD(x,z){if(z<-1115||z>1600)return AWAY;/* too far for the lake to matter */let d=1e9,w=0,dp=0;/* points and coves of every size */const q=x+330*(fbm(x/400+6.2,z/400+1.3,2,305)-.5)+150*(fbm(x/150+3.1,z/150,3,301)-.5)+18*(noise2(x/31,z/31,303)-.5),v=z+330*(fbm(x/400-2.7,z/400+9.1,2,306)-.5)+150*(fbm(x/150,z/150+8.4,3,302)-.5)+18*(noise2(x/31,z/31+5,304)-.5);
 const add=(e,D)=>{const k=26,h=clamp(.5+.5*(d-e)/k);d=lerp(d,e,h)-k*h*(1-h);const g=Math.exp(-Math.max(-40,e)/34);w+=g;dp+=g*D};
 for(const b of BASINS)add(ell(q,v,b),b.deep);for(const n of NARROWS)add(seg(q,v,n),n[5]);
 let is=1e9;if(d<20)for(const i of ISLES){const e=isle(x,z,i);if(e<is)is=e}return[Math.max(d,-is),dp/w,is]}
const low=(a,b,k=7)=>{const t=clamp(.5+.5*(a-b)/k);return lerp(a,b,t)-k*t*(1-t)};
// Ground height. Hills are low and rolling with rock showing through. They come down to the water steeply in some places and gently in others
export function rawL(x,z,camp){const[d,deep,is]=lakeD(x,z);
 if(d<0){const q=-d,st=smooth(.36,.64,fbm(x/120+4,z/120,2,311)),run=lerp(62,20,st)*(.55+deep/16);let w=deep*(.86+.28*(fbm(x/90,z/90,2,312)-.5)*2)*Math.pow(1-Math.exp(-q/run),1.15);
  for(const r of REEFS){const e=Math.hypot(x-r.x,z-r.z)/r.r;if(e<2.4){const t=Math.exp(-e*e*1.1);w=Math.min(w,lerp(w,r.top,t))}}
  return WL+.04-w-.5*(fbm(x/17,z/17,2,83)-.5)*smooth(3,14,q)}
 const e=fbm(x/620+4.3,z/620+2.1,3,1),r=1-Math.abs(2*fbm(x/330+1.7,z/330-6.2,3,7)-1);
 let h=WL+5+30*smooth(.25,.80,e)+15*r*r*smooth(.25,.65,e)+5*(fbm(x/95,z/95,3,12)-.5)+1.7*(fbm(x/24,z/24,2,20)-.5)+.5*(noise2(x/6.5,z/6.5,31)-.5);
 const st=smooth(.40,.66,fbm(x/120+4,z/120,2,311)),reach=lerp(240,105,st);
 if(is>-500&&-is>=d-.01)h=WL+Math.min(d,46)*(.13+.07*st)+1.5*(fbm(x/24,z/24,2,20)-.1)*smooth(4,18,d); // an island is a low hump
 else h=lerp(WL+.3+Math.min(d,30)*.035,Math.max(h,WL+1.6),smooth(1,reach,d));
 h=Math.max(h,WL+.1+Math.min(d,5)*.10);
 // land eases down to the marsh, to the lodge and along the streams instead of being cut through
 const wob=90*(fbm(x/130-3.7,z/130+6.1,2,317)-.5),b=Math.hypot(x-MARSH.x,z-MARSH.z)+wob;if(b<420)h=low(h,26+.5*(noise2(x/7,z/7,3)-.5)+Math.max(0,b-MARSH.r*.85)*.11+Math.max(0,b-MARSH.r*1.7)*.10);
 const lo=Math.hypot(x-LODGE_MN[0],z-LODGE_MN[1])+wob*.5;if(lo<260)h=low(h,WL+3.4+Math.max(0,lo-34)*.10);
 for(const q of BROOKS3.minnesota){const P=q.pts,B=q.bb??=[Math.min(...P.map(p=>p[0]))-260,Math.min(...P.map(p=>p[1]))-260,Math.max(...P.map(p=>p[0]))+260,Math.max(...P.map(p=>p[1]))+260];if(x<B[0]||z<B[1]||x>B[2]||z>B[3])continue;let m=1e9;for(let k=1;k<P.length;k++){const ax=P[k-1][0],az=P[k-1][1],bx=P[k][0]-ax,bz=P[k][1]-az,u=clamp(((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz)),D=Math.hypot(x-ax-bx*u,z-az-bz*u),E=Math.max(0,D-16+wob*.6*Math.min(1,D/60));m=Math.min(m,(1-(k-1+u)/(P.length-1))*q.up+E*.10+Math.max(0,E-70)*.12)}h=low(h,WL+1.6+m)}
 h=Math.max(h,WL+.1+Math.min(d,5)*.10);
 const c=Math.hypot(x-camp.x,z-camp.z);if(c<90)h=lerp(38+.2*noise2(x/5,z/5,9),h,smooth(26,88,c));return h}
const LODGE_MN=[190,-430];
export const MARSH={x:-1160,z:-960,r:120};
export const CUTS_MN=[{x:-60,z:-900,a:150,b:85,r:.3,n:'Camp cut'},{x:760,z:-560,a:170,b:95,r:-.25,n:'Ridge cut'},{x:-760,z:-620,a:140,b:90,r:.4,n:'Old burn'},{x:-60,z:640,a:110,b:70,r:.2,n:'Point meadow'},{x:150,z:-690,a:62,b:50,r:0,n:'Camp'}];
// Docks and landings: a point in open water, and which way to go from it to find the shore
export const DOCKS_MN=[{n:'Loon Lodge dock',x:190,z:-180,a:-1.57,L:28,T:5},{n:'Narrows landing',x:-500,z:125,a:-1.3,L:16,T:3},{n:'West Arm dock',x:-960,z:200,a:3.1,L:20,T:4},{n:'Pine Bay dock',x:1100,z:220,a:.1,L:22,T:4},{n:'South Bay dock',x:430,z:960,a:1.5,L:20,T:4},{n:'Sturgeon Bay landing',x:-560,z:900,a:1.9,L:18,T:3.6},{n:'Rice Bay landing',x:-320,z:-450,a:-1.9,L:15}];
// Spots that mean something to an angler but have no dock
export const WEEDS_MN=[{n:'Rice beds',x:-330,z:-400},{n:'Lily cove',x:150,z:790},{n:'Cabbage flat',x:-930,z:440}];
// The three cabins stand by the road, far enough out to be worth a drive
export const WANT_MN=[[-1130,300],[880,-560],[330,1260]];
CUTS3.minnesota=[{x:-1330,z:-560,a:140,b:85,r:.5,n:'Aspen cut'},{x:330,z:-1290,a:150,b:90,r:-.2,n:'North cut'},{x:1290,z:-1010,a:140,b:90,r:.4,n:'Granite cut'},{x:1390,z:760,a:110,b:80,r:-.5,n:'East burn'},{x:900,z:1360,a:150,b:85,r:.1,n:'South cut'},{x:-180,z:1330,a:140,b:80,r:-.2,n:'Hay meadow'},{x:-1200,z:1190,a:150,b:90,r:.3,n:'Tamarack cut'}];
PONDS3.minnesota=[{n:'Trout Lake',x:-420,z:-1270,r:104,deep:16,seed:3.1,at:1.2,dock:14,pw:.8,cover:['rocks','timber','rocks'],size:.9,fish:{lakeTrout:1.1,brookTrout:.6,rainbowTrout:1,burbot:.25}},
 {n:'Lily Lake',x:830,z:-1130,r:92,deep:5.6,seed:1.7,at:2.4,dock:11,cover:['pads','reeds','timber','pads','pads'],size:.95,fish:{bigmouthBuffalo:.38,commonCarp:.41,bowfin:.36,whiteCrappie:.68,largemouthBass:1.3,bluegill:1.8,pumpkinseed:1.1,blackCrappie:.9,northernPike:.25}},
 {n:'Perch Lake',x:-1330,z:690,r:78,deep:6.5,seed:4.6,at:0,dock:10,cover:['reeds','timber','rocks','pads'],size:.85,fish:{greenSunfish:.66,whiteSucker:.43,yellowPerch:1.8,walleye:.5,northernPike:.5,rockBass:.5}},
 {n:'Beaver Flowage',x:1130,z:1090,r:66,deep:3.6,seed:2.2,at:-2.2,cover:['timber','timber','pads','reeds'],size:.8,fish:{bowfin:.56,brownBullhead:.88,whiteCrappie:.93,blackCrappie:1.2,bluegill:1,northernPike:.5,largemouthBass:.4}}];
BROOKS3.minnesota=[
 {n:'Cedar Creek',up:14,from:1,lake:1,w:[1.8,3.8],dep:[.45,1.5],cut:.7,sp:.6,spots:3,size:.6,seed:81,fish:{brookTrout:1.2,rainbowTrout:.3},pts:[[-420,-1262],[-395,-1180],[-430,-1110],[-400,-1030],[-440,-950],[-415,-870],[-450,-790],[-420,-710],[-400,-640],[-360,-570],[-330,-510],[-300,-450]]},
 {n:'Pike River',up:6,w:[6,11],dep:[.8,2.8],cut:1,sp:.4,lake:1,spots:4,seed:82,size:.9,fish:{longnoseGar:.28,commonCarp:.32,freshwaterDrum:.81,whiteSucker:.65,walleye:1,northernPike:.8,smallmouthBass:.9,rockBass:.6,lakeSturgeon:.05,channelCatfish:.3},pts:[[1710,-300],[1640,-270],[1560,-250],[1480,-200],[1420,-120],[1370,-40],[1320,40],[1270,90],[1210,130],[1140,170]]},
 {n:'Lily Creek',up:8,from:1,lake:1,w:[1.6,3.4],dep:[.4,1.4],cut:.6,sp:.35,spots:2,size:.55,seed:83,fish:{greenSunfish:.57,whiteSucker:.81,rockBass:.8,bluegill:.7,yellowPerch:1,northernPike:.3},pts:[[826,-1122],[800,-1030],[840,-950],[810,-870],[850,-790],[900,-700],[960,-620],[1000,-530],[1010,-440],[1030,-350],[1040,-260],[1050,-170],[1050,-90],[1050,-20]]}];
ROADS3.minnesota=ROADS_MN.slice(2);
export const MAIN_MN=ROADS_MN.slice(0,2);
