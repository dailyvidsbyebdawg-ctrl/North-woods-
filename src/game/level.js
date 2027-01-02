// Career level: experience from clean, legal kills opens up heavier rifles and better glass.
import {S} from './save.js';
import {SPECIES} from '../sim/species.js';
import {pick} from '../sim/dinos.js';
import {RIFLES,OPTICS,LOADS,CART,byId} from '../sim/data.js';
import {PARTS} from '../sim/build.js';
import {RODS,LINES,LURES} from '../fish/data.js';
export const NEED=[0,100,260,500,820,1240,1780,2460,3300,4320,5540,7000];
export const RANK=['Greenhorn','Camp hand','Stalker','Tracker','Still hunter','Woodsman','Marksman','Guide','Master guide','Professional hunter','Big-bore hand','Old master'];
const XP={akmoose:260,bison:320,caribou:135,dall:180,grizzly:220,wolf:96,arcticfox:45,ptarmigan:25,snowshoe:20,scrub:20,guinea:20,turkey:40,fox:40,duiker:45,deer:80,bear:130,kudu:160,moose:220,buffalo:340,elephant:700,rhino:620,coyote:45,hog:75,axis:95,pronghorn:110,javelina:55,bobcat:70,jackrabbit:20,bobwhite:20,mallard:22,blackduck:26,woodduck:22,pintail:24,teal:18,yellowbill:22,canada:38,snow:32,egyptian:34,grouse:24,dove:12,...pick('xp')};
export const levelAt=x=>{let l=1;while(l<NEED.length&&x>=NEED[l])l++;return l};
export const level=()=>levelAt(S.xp||0);
// park: the level that opens it while you hunt the Jurassic facility, whose own armory stocks it
export const lockOf=o=>o.park&&S.map==='jurassic'?o.park:o.lv||1;
export const open=o=>level()>=lockOf(o)||!!S.rifles[o.id]||S.optics.includes(o.id)||S.ammo[o.id]!==undefined;
const PN={barrel:{long:'Long barrels',short:'Short barrels',heavy:'Heavy barrels',carbon:'Carbon barrels'},muzzle:{brake:'Muzzle brakes',can:'Suppressors'},trigger:{tuned:'Tuned triggers',match:'Match triggers'},stock:{syn:'Synthetic stocks',lam:'Laminated stocks',carb:'Carbon stocks',prec:'Precision stocks'},bipod:{fold:'Bipods',light:'Carbon bipods'}};
export const opensAt=l=>{const own=LOADS.filter(q=>q.lv===l),pr=l>1?Object.entries(PARTS).flatMap(([s,a])=>a.filter(p=>(typeof p.lv==='function'?6:p.lv)===l&&PN[s]?.[p.id]).map(p=>PN[s][p.id])):[];return[...RIFLES.filter(r=>r.lv===l).map(r=>`${r.n}, ${CART[r.c].n}`),...OPTICS.filter(o=>o.lv===l).map(o=>o.n+' scope'),...pr,...RODS.filter(r=>l>1&&r.lv===l).map(r=>r.n.split(',')[0]+' rod'),...LINES.filter(r=>l>1&&r.lv===l).map(r=>r.n),...LURES.filter(r=>r.lv===l).map(r=>r.n.split(',')[0]),...(own.length?[own.length>2?own.length+' premium loads':own.map(q=>q.n).join(', ')]:[])]};
export const progress=()=>{const l=level(),a=NEED[l-1],b=NEED[l];return{l,rank:RANK[l-1],x:S.xp||0,a,b,f:b===undefined?1:((S.xp||0)-a)/(b-a)}};
// What a tagged animal is worth. h = the journal entry
export function earn(h,{first=false,jobs=0,pace='balanced'}={}){const b=XP[h.sp]||30,o=[[SPECIES[h.sp].n,b]],k={action:.85,balanced:1,real:1.25}[pace],g={'A+':.5,A:.35,B:.2,C:.05}[h.grade]||0;if(g)o.push(['Clean kill',b*g]);if(h.yd>150)o.push(['Long shot',b*Math.min(.5,(h.yd-150)/50*.1)]);if(h.run>70)o.push(['Tracked it down',b*.2]);if(h.dq>=.84)o.push(['Clean knife work',b*.15]);if(first)o.push(['First one',b*.6]);if(jobs)o.push([jobs>1?'Lodge jobs':'Lodge job',40*jobs]);return o.map(([n,v])=>[n,Math.max(1,Math.round(v*k))])}
// Career from before levels existed: worked out from the animals already in the journal
export const fromLog=log=>(log||[]).reduce((a,h)=>a+(XP[h.sp]||30)*(1+({'A+':.5,A:.35,B:.2}[h.grade]||0)),0)|0;
// Is this enough gun? Rough power of the load against what the animal takes
const TAKES={akmoose:2650,bison:3650,caribou:1360,dall:940,grizzly:2190,wolf:420,arcticfox:120,ptarmigan:60,snowshoe:60,scrub:60,guinea:60,turkey:90,fox:150,duiker:450,deer:900,bear:1500,kudu:2100,moose:2400,buffalo:3900,elephant:3900,rhino:3900,coyote:180,hog:1000,axis:850,pronghorn:750,javelina:420,bobcat:180,jackrabbit:60,bobwhite:60,mallard:60,blackduck:60,woodduck:60,pintail:60,teal:50,yellowbill:60,canada:90,snow:80,egyptian:80,grouse:60,dove:40,...pick('takes')};
// For ducks, geese and other fowl what matters is the punch of one pellet at the muzzle (ft-lb), not the whole load
const PEL={canada:13,snow:12,egyptian:12,mallard:7.5,blackduck:7.5,woodduck:6.5,pintail:7.5,teal:5,yellowbill:7.5,grouse:3.8,dove:3};
export function enough(sp,load){if(PEL[sp]&&load.pel){if(load.pel.n<20)return 0;const r=load.gr*load.mv*load.mv/450437/PEL[sp];return r>=1?2:r>=.72?1:0}const n=load.pel?.n>1?Math.min(load.pel.n,60)*.55:1,e=load.gr*load.mv*load.mv/450437*n;if(load.pel&&!/turkey|snowshoe|scrub|guinea|fox|coyote|bobcat|jackrabbit|bobwhite|ptarmigan|arcticfox|compy/.test(sp)&&load.pel.n>20)return 0;let r=e/TAKES[sp]*(load.k==='slug'?.75:load.k==='hardslug'?.82:1);if(sp==='elephant'&&!/solid|hard/.test(load.k))r=Math.min(r,.6);if(/^(trex|triceratops|ankylosaurus|stegosaurus)$/.test(sp)&&!/solid|hard|aframe|mono|bond|part|dgs|cast|tbt/.test(load.k))r=Math.min(r,.7);if(sp==='rhino'&&!/solid|hard|aframe|mono/.test(load.k))r=Math.min(r,.7);if(/buffalo|hog/.test(sp)&&/match|tmk|cup|eldx/.test(load.k))r*=.85;
 // light varmint bullets come apart before they reach the vitals of anything much bigger than a coyote
 if(/varm|jhp/.test(load.k)&&TAKES[sp]>300)r*=load.k==='varm'?(TAKES[sp]>700?.42:.62):.8;return r>=1?2:r>=.72?1:0}
export const GUN=['Not enough gun','Marginal','Good for it'];

// the lodge only asks for game that something you own or could buy at this level can take
export const reach=sp=>RIFLES.some(r=>(S.rifles[r.id]||open(r))&&LOADS.some(l=>l.c===r.c&&enough(sp,l)>0));
