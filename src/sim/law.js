// Magazine limits for hunting, by place and animal, as the real rules have them.
// Maine, Title 12 section 11214: a semi-auto used for hunting may hold no more than 5 in the magazine. .22 rimfire is exempt, and so is anything worked by hand.
// Texas: no limit on what a legal gun holds for game animals or upland birds. Migratory birds anywhere in the US: a shotgun holds 3 in all, plugged.
// Alaska: no magazine limit we know of, but big game may not be taken with a rimfire rifle (5 AAC 92.085). over() answers -1 for that
// Minnesota: no magazine limit we know of for these animals, but deer and bear take a centerfire of .22 caliber or more (97B.031). Same -1
// South Africa sets no magazine limit for rifles.
import {SPECIES,ofMap,onMap} from './species.js';
const PLACE={maine:'Maine',texas:'Texas',savanna:'Africa',alaska:'Alaska',minnesota:'Minnesota'},BIG=/^(akmoose|caribou|dall|grizzly|bear|wolf|bison)$/,RIM=/^22LR$/;
// Returns the most rounds the magazine may hold for this animal here, or 0 for no limit. Give a bird mig:1 and the three-shell rule applies to it
export function magMax(map,sp,r){let m=0;if(map==='maine'&&r.act==='semi'&&r.c!=='22LR')m=5;if(r.c==='12'&&SPECIES[sp]?.mig&&map!=='savanna')m=2;return m}
export const over=(map,sp,r)=>{if((map==='alaska'&&BIG.test(sp)||map==='minnesota'&&/^(deer|bear)$/.test(sp))&&RIM.test(r.c))return-1;const m=magMax(map,sp,r);return m&&r.cap>m?m:0};
export const fine=fee=>Math.max(150,Math.round(fee*.6/10)*10);
// One line for the workbench and the hunt screen
export function legal(map,r){const bad=ofMap(map).filter(s=>over(map,s,r));if(!bad.length)return'';if(over(map,bad[0],r)<0)return map==='minnesota'?'Minnesota deer and bear take a centerfire rifle. A .22 is fine for fox, coyote, bobcat and hare, but a deer or bear with it costs a fine and the pay.':'Alaska big game takes a centerfire rifle. A .22 is fine for fox, coyote, hare and ptarmigan, but moose, caribou, sheep, bear, wolf or bison with it costs a fine and the pay.';const all=ofMap(map);const m=magMax(map,bad[0],r);return bad.length===all.length?`${PLACE[map]} allows ${m} rounds in a semi-auto for hunting. This one holds ${r.cap}, so every animal costs a fine and the pay.`:`This gun holds ${r.cap}. ${bad.map(s=>SPECIES[s].n).join(', ')}: ${m} in the magazine at most here, or you pay a fine.`}
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
export const where=r=>{const no=Object.keys(PLACE).filter(m=>legal(m,r)),ok=Object.keys(PLACE).filter(m=>!legal(m,r)).map(m=>PLACE[m]);return no.length?`Fine for hunting in ${list(ok)}. In ${list(no.map(m=>PLACE[m]))} it breaks a rule for some animals there, and tagging one brings a fine.`:'No limit on it anywhere you hunt.'};

// Bait. Checked against the state pages in December 2026.
// Maine: no deer bait June 1 to December 15, nor hunting from a stand or blind over it; no moose or turkey bait September 1 to December 15; bears may be
// taken over bait only until late September, and this hunt is in October. Nothing bars it for coyote or fox.
// Texas: fine for game animals, other animals and upland birds on private land (wild turkey in the East Zone is the exception, and this is South Texas).
// Alaska: never for hoofed big game, and no artificial salt licks at all. Bears with a bait station permit, and a wolf may be taken there too.
// Minnesota: no deer bait at any time (97B.328), and turkeys may not be taken over bait. Bears may be, at a registered station (97B.425), which the camp has
// Southern Africa: on private land it is up to the landowner, and the camp allows it. This one is the game's own rule
const NOBAIT={maine:{deer:'no deer bait June 1 to December 15',moose:'no moose bait September 1 to December 15',turkey:'no turkey bait September 1 to December 15',bear:'the season for bears over bait ended in September'},alaska:{akmoose:'no bait for hoofed game',caribou:'no bait for hoofed game',dall:'no bait for hoofed game',bison:'no bait for hoofed game'},minnesota:{deer:'no deer bait at any time of year',turkey:'no hunting turkeys over bait'}};
export const baitLaw=(map,sp)=>NOBAIT[map]?.[sp]||'';
export const baitOk=(map,k,B)=>Object.keys(B[k].sp).filter(s=>onMap(s,map)&&!baitLaw(map,s)&&!(map==='alaska'&&k==='salt'));
export const baitBad=(map,k,B)=>Object.keys(B[k].sp).filter(s=>onMap(s,map)&&(baitLaw(map,s)||map==='alaska'&&k==='salt'));
