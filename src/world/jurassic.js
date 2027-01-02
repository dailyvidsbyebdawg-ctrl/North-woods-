// The Jurassic facility: an inland valley on a volcanic island where a dinosaur park was built, failed, and grew over.
// A lagoon fed by a river, a crater lake on the old volcano, steep green walls all around, and the clearings that used to be enclosures.
// The buildings and fences that stand on it are in game/park.js. All metres.
import {clamp,lerp,smooth,fbm,noise2} from '../core/util.js';
import {ROADS3,BROOKS3,PONDS3,CUTS3} from './outland.js';
const WL=17.5;
export const LAGOON={x:-430,z:330,r:225},SWAMP={x:140,z:690,r:60};
// flat: how much of the land's own shape is pressed out of it (1 = level). y: a height of its own. sh: some trees stay
export const CUTS_J=[
 {x:600,z:-230,a:130,b:100,r:.15,n:'Rex paddock',flat:.82,y:50},
 {x:-650,z:-300,a:150,b:100,r:-.08,n:'Triceratops flats',flat:.86},
 {x:300,z:355,a:130,b:82,r:-.10,n:'Hadrosaur valley',flat:.86,y:22.5},
 {x:640,z:840,a:180,b:55,r:.08,n:'Gallimimus run',flat:.88,y:48},
 {x:-180,z:860,a:90,b:70,r:.3,n:'Stegosaurus meadow',flat:.8},
 {x:-980,z:640,a:80,b:65,r:-.3,n:'Ankylosaurus basin',flat:.8},
 {x:230,z:-150,a:55,b:45,r:0,n:'Raptor pen',flat:.95,y:46},
 {x:-1030,z:-880,a:60,b:45,r:.5,n:'Pachy ridge',flat:.45,y:84},
 {x:140,z:690,a:95,b:78,r:0,n:'Dilophosaurus swamp',sh:1},
 {x:-150,z:-300,a:62,b:50,r:0,n:'Visitor center',flat:1,y:50},
 {x:150,z:-690,a:62,b:50,r:0,n:'Camp'}];
// smaller workings of the park, all beside a road
CUTS3.jurassic=[{x:-420,z:-500,a:38,b:32,r:.1,n:'Power station',flat:1,y:50},{x:1235,z:-170,a:58,b:46,r:0,n:'Hatchery lab',flat:1},{x:330,z:-1170,a:235,b:38,r:.06,n:'Airstrip',flat:.97,y:66},
 {x:-520,z:1310,a:140,b:80,r:-.15,n:'Fern prairie',flat:.5},{x:1330,z:880,a:120,b:80,r:.4,n:'Lava meadow',flat:.45},{x:-1330,z:60,a:110,b:75,r:1.2,n:'West valley',flat:.55},{x:880,z:-1230,a:110,b:75,r:-.3,n:'Cycad glade',flat:.55,y:80}];
PONDS3.jurassic=[{n:'Crater Lake',x:-880,z:-1300,r:84,deep:18,seed:2.4,at:-1.1,dock:12,pw:.75,cover:['rocks','timber','rocks'],size:.95,fish:{nilePerch:.5,blueCatfish:.35,largemouthBass:.8,bluegill:.8}},
 {n:'Dilophosaurus swamp',x:SWAMP.x,z:SWAMP.z,r:SWAMP.r,deep:2.1,seed:1.3,at:-2,cover:['pads','timber','reeds','pads','timber'],size:.8,fish:{sharptoothCatfish:1.2,threespotTilapia:1,alligatorGar:.14}},
 {n:'Reservoir',x:1290,z:-640,r:72,deep:9,seed:4.2,at:2.6,dock:12,cover:['rocks','timber','reeds'],size:.9,fish:{largemouthBass:1.3,bluegill:1.4,channelCatfish:.8,threespotTilapia:.6}},
 {n:'Lily Pool',x:1150,z:1300,r:58,deep:4.4,seed:5.6,at:-2.4,dock:9,cover:['pads','pads','reeds','timber'],size:.75,fish:{threespotTilapia:1.3,redbreastTilapia:1.2,sharptoothCatfish:.5}}];
// up: how far the land along it rises above the lagoon at its top end
BROOKS3.jurassic=[{n:'Big River',up:9,lake:1,w:[6.5,11.5],dep:[.9,3.1],cut:1,sp:.5,spots:4,size:.95,seed:91,fish:{tigerfish:1.1,nembwe:.6,sharptoothCatfish:.7,vundu:.07,threespotTilapia:.6,alligatorGar:.08},pts:[[1712,40],[1600,70],[1480,40],[1350,90],[1230,70],[1130,110],[1000,90],[880,150],[760,120],[640,150],[520,195],[400,205],[280,235],[160,250],[40,290],[-60,300],[-150,310],[-230,322],[-300,330]]},
 {n:'Crater Creek',up:64,from:1,lake:1,w:[1.9,4],dep:[.45,1.6],cut:.8,sp:.85,spots:3,size:.6,seed:92,fish:{redbreastTilapia:1,largemouthBass:.5,bluegill:.8},pts:[[-884,-1292],[-905,-1200],[-865,-1100],[-885,-1000],[-835,-900],[-860,-800],[-830,-700],[-880,-610],[-960,-520],[-1010,-400],[-1000,-250],[-980,-100],[-940,40],[-860,150],[-740,220],[-650,270],[-570,300]]},
 {n:'Swamp Run',up:5,from:1,lake:1,w:[1.7,3.6],dep:[.4,1.4],cut:.6,sp:.25,spots:2,size:.6,seed:93,fish:{threespotTilapia:1,sharptoothCatfish:.5,bluegill:.6},pts:[[134,686],[70,655],[10,625],[-50,590],[-110,560],[-170,510],[-230,460],[-290,420]]}];
// The first is the way in and the western loop, the second closes the loop past the rex paddock
export const MAIN_J=[[[1712,-850],[1560,-815],[1400,-800],[1240,-790],[1080,-775],[940,-750],[820,-735],[660,-728],[520,-722],[300,-730],[190,-712],[100,-655],[50,-580],[25,-520],[-20,-450],[-85,-392],[-165,-378],[-270,-392],[-400,-430],[-530,-445],[-700,-450],[-850,-400],[-925,-260],[-900,-70],[-830,110],[-790,290],[-800,450],[-750,600],[-600,715],[-420,705],[-270,650],[-150,600],[-40,560],[80,540],[200,500],[330,500],[450,480],[560,430]],
 [[560,430],[615,300],[605,190],[575,90],[500,0],[430,-90],[385,-210],[290,-310],[170,-370],[60,-420],[-20,-450]]];
ROADS3.jurassic=[[[820,-735],[935,-650],[1040,-490],[1090,-330],[1140,-180],[1150,-40],[1135,110],[1150,260],[1120,450],[1010,620],[880,715],[740,720],[620,640],[575,540],[560,430]],
 [[-850,-400],[-990,-470],[-1110,-610],[-1175,-780],[-1140,-960],[-1040,-1060],[-900,-1110],[-740,-1130],[-560,-1120],[-360,-1090],[-180,-1075],[0,-1090],[90,-1000],[140,-880],[165,-790],[190,-712]],
 [[-750,600],[-850,780],[-870,960],[-760,1110],[-560,1185],[-340,1165],[-120,1120],[100,1130],[320,1185],[560,1210],[800,1160],[1000,1050],[1110,900],[1140,700],[1120,450]],
 [[-900,-70],[-1060,-40],[-1180,40],[-1260,160],[-1290,330],[-1240,520],[-1130,690],[-1010,790],[-870,870]]];
// The three cabins to find
export const WANT_J=[[-810,230],[330,530],[395,-230]];
// Trees keep off the gate
export const KEEP_J=[[36,-548,17]];
const bump=(x,z,cx,cz,sx,sz)=>Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2)),low=(a,b,k=7)=>{const t=clamp(.5+.5*(a-b)/k);return lerp(a,b,t)-k*t*(1-t)};
const CRATER=PONDS3.jurassic[0];
// the land before people: knife ridges over rolling ground, walls around the valley, the old crater in the northwest
function wild(x,z){const e=fbm(x/680+3.3,z/680+8.1,3,1),q=1-Math.abs(2*fbm(x/360+5.7,z/360-2.2,3,7)-1),R=Math.hypot(x,z),gap=x>700?1-.94*Math.exp(-Math.pow((z+812)/150,2))*smooth(700,1150,x):1,rim=smooth(1180,2150,R)*gap*(1-.72*bump(x,z,1200,1120,380,420));
 let h=WL+9+34*smooth(.24,.80,e)+30*q*q*smooth(.25,.7,e)+6*(fbm(x/95,z/95,3,12)-.5)+1.8*(fbm(x/24,z/24,2,20)-.5)+.5*(noise2(x/6.5,z/6.5,31)-.5);
 // fluted green walls
 if(rim>0){const f=1-Math.abs(2*fbm(x/620+1.9,z/620+4.4,3,140)-1),g=1-Math.abs(2*fbm(x/190+7,z/190-3,2,146)-1);h+=rim*(40+210*f*f+46*g*g*f)*(R>1900?1+Math.min(1,(R-1900)/900):1)}
 h+=74*bump(x,z,-980,-1080,330,360)+52*bump(x,z,-880,-1300,300,240)+34*bump(x,z,980,-420,260,180)+30*bump(x,z,-120,1420,420,170);
 // the crater: a level floor inside a broken rim
 const c=Math.hypot(x-CRATER.x,z-CRATER.z)+14*(noise2(x/40,z/40,151)-.5);if(c<330)h=lerp(96,h+14*Math.exp(-Math.pow((c-215)/42,2)),smooth(118,205,c));
 // the volcano that made the island, far off to the northwest
 const v=Math.hypot(x+3000,z+2900);if(v<2300){const t=v/2300;h+=720*Math.pow(1-t,1.55)-(v<230?150*(1-smooth(60,230,v)):0)}
 return h}
const site=c=>c.y??=wild(c.x,c.z);
export function rawJ(x,z,camp){let h=wild(x,z);
 // water first: the land comes down to the river and the creeks
 const wob=90*(fbm(x/130-3.7,z/130+6.1,2,317)-.5);
 for(const q of BROOKS3.jurassic){const P=q.pts,B=q.bb??=[Math.min(...P.map(p=>p[0]))-340,Math.min(...P.map(p=>p[1]))-340,Math.max(...P.map(p=>p[0]))+340,Math.max(...P.map(p=>p[1]))+340];if(x<B[0]||z<B[1]||x>B[2]||z>B[3])continue;let m=1e9;for(let k=1;k<P.length;k++){const ax=P[k-1][0],az=P[k-1][1],bx=P[k][0]-ax,bz=P[k][1]-az,u=clamp(((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz)),D=Math.hypot(x-ax-bx*u,z-az-bz*u),E=Math.max(0,D-15+wob*.6*Math.min(1,D/60)),t=1-(k-1+u)/(P.length-1);m=Math.min(m,Math.pow(t,1.5)*q.up+E*.12+Math.max(0,E-60)*.22+Math.max(0,E-130)*.95)}h=low(h,WL+1.8+m)}
 const sw=Math.hypot(x-SWAMP.x,z-SWAMP.z)+wob*.4;if(sw<330)h=low(h,WL+6.5+Math.max(0,sw-95)*.13+Math.max(0,sw-150)*.42+.3*(noise2(x/7,z/7,3)-.5));
 for(const L of[CUTS_J,CUTS3.jurassic])for(const c of L){if(!c.flat)continue;const dx=x-c.x,dz=z-c.z,far=1.75*Math.max(c.a,c.b);if(dx*dx+dz*dz>far*far)continue;const k=Math.cos(c.r),s=Math.sin(c.r),d=Math.hypot((dx*k+dz*s)/c.a,(-dx*s+dz*k)/c.b),y=site(c);if(d<1.75)h=lerp(y+(1-c.flat)*(h-y),h,smooth(.98,1.75,d))}
 const dx=x-LAGOON.x,dz=z-LAGOON.z,an=Math.atan2(dz,dx),R=LAGOON.r*(1+.22*Math.sin(an*2+1.6)+.12*Math.sin(an*3+2.4)+.06*Math.sin(an*7+1)),d=Math.hypot(dx,dz)/R;
 if(d<2){const shore=WL+.35+(h-WL)*.05;h=lerp(shore,h,smooth(1.04,1.9,d));if(d<1.03)h=WL+.35-14*Math.pow(1.03-d,.85)-2.4*(fbm(x/44,z/44,2,83)-.42)*smooth(.02,.16,1.03-d)}
 const c=Math.hypot(x-camp.x,z-camp.z);if(c<90)h=lerp(38+.2*noise2(x/5,z/5,9),h,smooth(26,88,c));
 return d<1.7?h:Math.max(h,WL+1.4)}
