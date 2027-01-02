// What is bolted to a rifle: barrels, muzzle devices, bipods, triggers, stocks and slings, and what each one really changes.
import {CART,RIFLES,byId} from './data.js';
import {GR,JFT,FPS} from './ballistics.js';
// a magazine of n rounds: capacity, and the weight of the bigger box and what is in it
const RW={'22LR':.0075,'223':.027,'300BLK':.035,'65G':.038,'308':.053,'65CM':.052,'12':.11,'10':.15,'20':.08},holds=(n,box=.12)=>(o,r)=>{o.lb+=(n-r.cap)*(RW[r.c]||.05)+(n>r.cap?box:0);o.cap=n};
const sporter=r=>r.act==='bolt'&&r.id!=='mosin',scoped=r=>sporter(r)&&r.id!=='cz457'&&r.id!=='cz550'&&r.id!=='guide'&&r.id!=='hannibal',ar=r=>r.act==='semi',sg=r=>!!CART[r.c].hull,tube=r=>r.id==='r870'||r.id==='r1100',f1=v=>+v.toFixed(2);
const inch=v=>(Math.round(v*10)/10)+' in.';
// n name, d what it does, lv level, p price, fit which rifles take it, m how it changes the numbers. Lengths in inches, weights in lb
export const SLOTS={barrel:'Barrel',muzzle:'Muzzle',trigger:'Trigger',stock:'Stock',bipod:'Bipod',mag:'Mag',sling:'Sling'};
export const PARTS={
 barrel:[
  {id:'short',n:r=>`Short barrel, ${inch(r.bbl-4)}`,d:'Quicker in the brush, a little slower at the muzzle.',lv:2,p:190,fit:r=>scoped(r),m:o=>{o.bbl-=4;o.lb-=.35}},
  {id:'long',n:r=>`${r.act==='lever'?'Rifle-length barrel':'Long barrel'}, ${inch(r.bbl+(r.act==='lever'||ar(r)?4:3))}`,d:'More speed from every load. Longer to swing.',lv:3,p:240,fit:r=>scoped(r)||ar(r)||r.act==='lever',m:(o,r)=>{o.bbl+=r.act==='lever'||ar(r)?4:3;o.lb+=.35}},
  {id:'heavy',n:r=>`Heavy barrel, ${inch(r.bbl)}`,d:'Thick and stiff. Tighter groups and it hangs steady, but you carry it all day.',lv:4,p:360,fit:r=>scoped(r)||ar(r),m:o=>{o.lb+=1.5;o.moa*=.74}},
  {id:'carbon',n:r=>`Carbon-wrapped barrel, ${inch(r.bbl)}`,d:'Heavy-barrel accuracy at close to factory weight.',lv:8,p:820,fit:r=>scoped(r)||ar(r),m:o=>{o.lb+=.15;o.moa*=.76}},
  {id:'slug',n:()=>'Rifled slug barrel, 20 in.',d:'Rifling that spins a slug and doubles its useful range. Throws shot patterns wide open.',lv:3,p:260,fit:r=>r.id==='r870',m:o=>{o.bbl=20;o.lb-=.2;o.rifled=1}}],
 muzzle:[
  {id:'bare',n:()=>'Thread protector',d:'Takes the brake off. Quieter for you and the game, but it kicks.',lv:1,p:0,fit:r=>!!r.brake,m:o=>{o.brake=0;o.lb-=.1}},
  {id:'brake',n:r=>r.id==='mosin'?'Clamp-on muzzle brake':'Muzzle brake',d:'Cuts recoil by nearly half. Loud, and game hears it farther.',lv:3,p:165,fit:r=>!r.brake&&(sporter(r)&&r.id!=='cz457'||ar(r)||r.id==='mosin'||r.id==='m1895'),m:o=>{o.brake=1;o.lb+=.15}},
  {id:'can',n:r=>r.c==='22LR'?'Rimfire suppressor':'Suppressor',d:r=>`The opposite of a brake. Game is spooked from less than half as far off and has a hard time telling where the shot came from. Less kick too, and no loss of speed.${r.c==='300BLK'||r.c==='22LR'?' Subsonic loads are barely heard.':''}`,lv:r=>r.c==='22LR'?1:2,p:r=>r.c==='22LR'?260:540,fit:r=>sporter(r)||ar(r)||r.id==='m1895'||r.id==='mosin',m:(o,r)=>{o.brake=0;o.can=1;o.lb+=r.c==='22LR'?.28:.95}},
  {id:'cyl',n:()=>'Improved cylinder choke',d:'Wide open. For grouse, quail and doves that flush close, inside 25 yards. Steel patterns tighter than lead through any choke.',lv:1,p:35,fit:tube,m:o=>{o.choke=1.55}},
  {id:'mod',n:()=>'Modified choke',d:'A wider pattern for birds and hares inside 30 yards, and the usual choke for steel on ducks.',lv:1,p:35,fit:r=>r.id==='r870',m:o=>{o.choke=1.32}},
  {id:'full',n:()=>'Full choke',d:'Holds the pattern together for geese and pass shooting at 40 yards.',lv:1,p:35,fit:r=>r.id==='r1100',m:o=>{o.choke=1}},
  {id:'xfull',n:()=>'Turkey choke, extra full',d:'Packs the pattern tight for heads at 45 yards. Easy to miss with up close.',lv:2,p:55,fit:tube,m:o=>{o.choke=.74}}],
 trigger:[
  {id:'tuned',n:r=>`Tuned trigger, ${r.id==='mosin'?3:2.5} lb`,d:'Breaks sooner and drags the sights far less. You feel it most standing.',lv:2,p:120,fit:r=>r.trig>=3.5&&!sg(r),m:(o,r)=>{o.trig=r.id==='mosin'?3:2.5}},
  {id:'match',n:()=>'Match trigger, 1.5 lb',d:'Breaks the instant you touch it, with almost no pull on the sights. Keep your finger off until you mean it.',lv:6,p:250,fit:r=>sporter(r)||ar(r),m:o=>{o.trig=1.5}}],
 stock:[
  {id:'syn',n:()=>'Synthetic stock',d:'Light, tough and dull. Shaves half a pound.',lv:2,p:140,fit:r=>/^(m70|r700|cz550|cz457|r870|guide)$/.test(r.id),m:(o,r)=>{o.lb-=r.id==='cz457'?.35:.55}},
  {id:'lam',n:()=>'Laminated stock, bedded',d:'Layered hardwood glued solid. Heavier, steadier and shoots a little tighter.',lv:4,p:260,fit:r=>sporter(r)&&!/^(guide|hannibal)$/.test(r.id),m:o=>{o.lb+=.6;o.moa*=.9;o.kick*=.97}},
  {id:'carb',n:()=>'Carbon fiber stock',d:'Stiff as steel and almost weightless. Kicks harder for it.',lv:9,p:940,fit:r=>scoped(r)||r.id==='guide',m:(o,r)=>{o.lb-=/walnut|lam/.test(r.wood||'')?.95:.75;o.moa*=.88}},
  {id:'prec',n:r=>ar(r)?'Adjustable precision stock':'Precision stock',d:'Raised cheekpiece and a flat, wide fore-end. Your eye lands in the scope every time.',lv:7,p:520,fit:r=>scoped(r)||ar(r),m:o=>{o.lb+=1.05;o.moa*=.85;o.steady*=.88;o.kick*=.92}}],
 bipod:[
  {id:'fold',n:()=>'Folding bipod, 9 in.',d:'Lie down and it takes the weight. More than halves the wobble when prone.',lv:3,p:110,fit:r=>sporter(r)||ar(r),m:o=>{o.lb+=.85;o.rest=.42}},
  {id:'light',n:()=>'Carbon bipod, 9 in.',d:'Same job, half the weight, and it plants more firmly.',lv:7,p:340,fit:r=>sporter(r)||ar(r),m:o=>{o.lb+=.45;o.rest=.34}}],
 mag:[
  {id:'m5',n:()=>'5-round magazine',d:'The longer factory box. Two more than the flush one.',lv:1,p:75,fit:r=>r.id==='tikka',m:holds(5,.05)},
  {id:'m10',n:r=>ar(r)||r.id==='cz457'?'10-round magazine':'10-round magazine and bottom metal',d:r=>ar(r)?'Short enough to shoot prone.':r.id==='cz457'?'The factory polymer ten.':'New bottom metal that takes AICS-pattern boxes.',lv:r=>r.id==='cz457'?1:2,p:r=>r.id==='cz457'?35:ar(r)?18:165,fit:r=>ar(r)||/^(cz457|american|tikka)$/.test(r.id),m:holds(10)},
  {id:'m20',n:()=>'20-round magazine',d:'Straight, and still clears the ground from a bipod.',lv:2,p:22,fit:r=>/^(ar556|blk)$/.test(r.id),m:holds(20,.2)},
  {id:'m25',n:()=>'25-round magazine',d:r=>r.id==='cz457'?'A whole afternoon of rabbits.':'A steel box with a steep curve for the fat Grendel case.',lv:r=>r.id==='cz457'?2:3,p:r=>r.id==='cz457'?42:34,fit:r=>/^(cz457|grendel)$/.test(r.id),m:holds(25,.2)},
  {id:'m30',n:()=>'30-round magazine',d:'For a sounder of hogs. Long, and heavy when full.',lv:3,p:28,fit:r=>/^(ar556|blk)$/.test(r.id),m:holds(30,.25)},
  {id:'plug',n:()=>'Magazine plug, 3 shells',d:'A dowel in the tube. Three shots in all, the rule for ducks, doves and geese.',lv:1,p:6,fit:tube,m:o=>{o.cap=3;o.lb+=.02}},
  {id:'ext',n:()=>'Tube extension, 7 shells',d:'Three more in the tube, out near the muzzle.',lv:3,p:70,fit:r=>r.id==='r870',m:holds(7,.25)}],
 sling:[
  {id:'leather',n:()=>'Leather shooting sling',d:'Wrap an arm in it to steady a standing or kneeling shot. Easier on a run.',lv:1,p:38,fit:()=>true,m:o=>{o.lb+=.3;o.loop=.82;o.carry=.8}},
  {id:'pad',n:()=>'Padded nylon sling',d:'Spreads the weight. You tire far more slowly at a run.',lv:1,p:52,fit:()=>true,m:o=>{o.lb+=.25;o.loop=.92;o.carry=.58}}]};
export const partOf=(slot,id)=>PARTS[slot].find(p=>p.id===id);
export const val=(v,r)=>typeof v==='function'?v(r):v;
export const partsFor=(slot,r)=>PARTS[slot].filter(p=>p.fit(r));
const CK=k=>k>1.45?'improved cylinder':k>1.2?'modified':k>1.05?'improved modified':k>.9?'full':'extra full';
// What is screwed into it, or bored into each barrel of a double
export const CHK=r=>{const t=r.tight?r.tight.map(CK).join(' and '):CK(r.choke||r.ch||1)+' choke';return t[0].toUpperCase()+t.slice(1)};
export const isShot=r=>!!CART[r.c].hull;
export const stockName=(slot,r)=>({barrel:`Factory barrel, ${inch(r.bbl)}`,muzzle:r.id==='r870'?'Full choke':r.id==='r1100'?'Modified choke':r.tight?CHK(r):r.brake?'Factory brake':ar(r)?'Flash hider':'Plain crown',trigger:`Factory trigger, ${r.trig} lb`,stock:'Factory stock',bipod:'None',mag:tube(r)?'Factory tube, 4 shells':r.act==='break'?'Two barrels':/^(m94|m1895)$/.test(r.id)?`Tube, ${r.cap} rounds`:`Factory magazine, ${r.cap} rounds`,sling:'None'})[slot];
const made=new Map;
// The rifle as it stands with its parts on. Same shape as an entry in RIFLES, so everything that reads a rifle works with it
export function build(r,pt){const L=Object.entries(pt||{}).filter(([s,id])=>id&&PARTS[s]?.some(p=>p.id===id&&p.fit(r)));const key=r.id+L.map(q=>q.join('.')).sort().join('-');let o=made.get(key);if(o)return o;o={...r,key,pt:Object.fromEntries(L),base:r,kick:1,steady:1,rest:0,loop:1,carry:1,choke:r.ch||1};for(const s in SLOTS)if(o.pt[s])partOf(s,o.pt[s]).m(o,r);o.lb=f1(o.lb);o.moa=f1(o.moa);o.bbl=f1(o.bbl);if(o.rifled)o.tw=35;made.set(key,o);return o}
export const speed=(l,r)=>(l.mv+(r.bbl-(l.bb||CART[l.c].barrel))*CART[l.c].fpi);
// Free recoil in ft-lb. lb = rifle and scope. A brake turns the powder gas sideways, a suppressor slows it down
export function recoil(l,r,lb){const m=l.gr*(l.pel?l.pel.n:1)*GR,ch=m*(l.mv>2500?.36:l.c==='22LR'||l.mv<1060?.06:l.c==='577'?.237:.20),p=m*speed(l,r)*FPS+ch*1400*(r.brake?.12:r.can?.55:1);return p*p/(2*lb*.4536)*JFT*(r.brake?.84:1)*(r.kick||1)}
// How much farther or nearer the shot seems to game, as a multiple of the real distance. Above 1 is quieter
export const hush=(l,r)=>{const sub=l.mv<1125&&!l.pel;let k=sub?3:l.c==='22LR'?2.2:1;if(r.can)k*=sub?2.4:l.c==='22LR'?1.7:2.4;if(r.brake)k*=.8;return k};
// Pattern spread and slug accuracy depend on what the shotgun is wearing
export function shellFor(l,r,barrel=0){if(!CART[l.c].hull)return l;if(l.pel){/* hard shot is not squashed on its way out, so it flies tighter and choke moves it less */const hard=l.k==='psteel'||l.k==='ptung';let c=r.tight?r.tight[barrel]:r.choke||1;if(hard)c=Math.max(.92,1+(c-1)*.7);const k=c*(r.rifled?2.1:1);return k===1?l:{...l,pel:{...l.pel,s:l.pel.s*k}}}return r.rifled?{...l,moa:.6}:r.choke<1?{...l,moa:l.moa*1.3}:l}
export const plain=id=>byId(RIFLES,id);
