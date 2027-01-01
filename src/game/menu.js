// The main menu: where to go and how hard it is. Shown before anything heavy loads, so changing your mind costs nothing.
import {S,PACE,save} from './save.js';
import {SPECIES,MAPS,ofMap} from '../sim/species.js';
import {FISH,fishOf,mixOf as fishMix} from '../fish/data.js';
import {progress} from './level.js';
import {BASE} from '../core/assets.js';
import * as A from '../core/audio.js';
const $=(q,r=document)=>r.querySelector(q),usd=n=>'$'+Math.round(n).toLocaleString('en-US'),low=s=>s.replace(/ (bull|buck)$/i,'');
// What you would want to know before packing the truck. pic: the big picture, good: who it suits
export const INFO={
 maine:{pic:'deer',when:'Second week of October',land:'Hardwood ridges, a bog, a cold lake and a brook',shot:'30 to 120 yards',sky:'Clear, fog or rain',watch:'Bears and a bull moose in the rut',bait:'None for deer, bear, moose or turkey this time of year',good:'The place to start. Cheap tags, and your .30-30 is the right rifle.'},
 texas:{pic:'axis',when:'Late November',land:'Mesquite, live oak and prickly pear, cut by long straight lanes',shot:'50 to 250 yards',sky:'Mostly clear, now and then fog',watch:'Hogs, and prickly pear',bait:'Corn is legal. There are feeders and box blinds',good:'The most game and the most ways to hunt it: feeders, blinds, calling, long shots.'},
 savanna:{pic:'kudu',when:'Late in the dry season',land:'Gold grass, acacia, rocky hills and a river',shot:'80 to 250 yards',sky:'Clear and dry',watch:'Buffalo, elephant and rhino all charge',bait:'Salt and maize are allowed in camp',good:'Big money and big trouble. Bring a heavy rifle and some savings.'},
 alaska:{pic:'ak2',when:'Early September',land:'Spruce flats, braided rivers, tundra and high ridges',shot:'100 to 350 yards',sky:'Clear to rain, often windy',watch:'Grizzlies and black bears, and bison up close',bait:'Only for bears and other predators. No salt',good:'Long shots at the biggest animals in the north, and the best salmon fishing.'},
 minnesota:{pic:'mn_lake',when:'Mid-October',land:'A big lake with islands, reefs and weedy bays, and pine and birch woods around it',shot:'30 to 120 yards',sky:'Clear, fog or rain',watch:'Black bears, and deep water between you and the far shore',bait:'None for deer or turkey. Bears, coyote and fox are fine',good:'The fishing map. Eighteen kinds of fish, reefs to find, and a boat changes everything.'}};
const ORDER=['maine','minnesota','texas','savanna','alaska'];
const pace=()=>`<div class="seg" role="radiogroup" aria-label="Difficulty">${Object.entries(PACE).map(([k,p])=>`<button role="radio" aria-checked="${S.pace===k}" data-mp="${k}">${p.n}</button>`).join('')}</div><p class="pd">${PACE[S.pace].d}</p>`;
function page(m){const I=INFO[m],L=ofMap(m),big=L.filter(k=>!SPECIES[k].small),sm=L.filter(k=>SPECIES[k].small),n=k=>S.log.filter(h=>h.sp===k).length,fish=fishOf(m).sort((a,b)=>fishMix(b,m)-fishMix(a,m)),P=progress(),chip=(k,t,c)=>`<span class="tch${c?' got':''}">${t}${c?`<b>${c}</b>`:''}</span>`,old=S.stats.shots>0||S.day>1||S.log.length||S.fish.casts>0;
 return`<div class="mbg" style="background-image:url(${BASE}show/${I.pic}.webp)"></div>
<div class="ml"><h1>Sportsman’s World</h1><p class="who">${old?`Level ${P.l} ${P.rank.toLowerCase()}, day ${S.day}, <b>${usd(S.money)}</b>`:'Five places to hunt and fish. Pick one.'}</p><h2>Difficulty</h2>${pace()}<button class="big" data-mgo="1">${old&&m===S.was?'Continue in':'Go to'} ${MAPS[m].s}</button></div>
<div class="mr"><div class="mc" role="radiogroup" aria-label="Where to go">${ORDER.map(k=>`<button role="radio" aria-checked="${k===m}" data-mm="${k}" style="background-image:url(${BASE}maps/${k}_s.webp)"><span>${MAPS[k].n}</span>${old&&k===S.was?'<i>You are here</i>':''}</button>`).join('')}</div>
<div class="mi"><div class="mtx"><h2>${MAPS[m].n}</h2><p>${I.good}</p><dl class="spec one">${[['When',I.when],['Ground',I.land],['Usual shot',I.shot],['Weather',I.sky],['Watch for',I.watch],['Bait',I.bait]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div><figure><img src="${BASE}maps/${m}_t.webp" alt="Trail map of ${MAPS[m].n}"><figcaption>2 miles across</figcaption></figure></div>
<h3>Big game</h3><div class="chs">${big.map(k=>chip(k,low(SPECIES[k].n),n(k))).join('')}</div><h3>Small game and predators</h3><div class="chs">${sm.map(k=>chip(k,low(SPECIES[k].n),n(k))).join('')}</div><h3>Fish</h3><div class="chs">${fish.map(k=>chip(k,FISH[k].n,S.fish.log.filter(c=>c.sp===k).length)).join('')}</div></div>`}
// Resolves once a place is picked. Nothing of the old place is kept but your career
export function mainMenu(){return new Promise(done=>{S.was=S.map;let m=S.map,p0=S.pace;const t=$('#title'),el=document.createElement('div');el.id='menu';t.append(el);t.classList.add('menu');const draw=()=>{const y=$('.mr',el)?.scrollTop||0,x=$('.mc',el)?.scrollLeft||0;el.innerHTML=page(m);$('.mr',el).scrollTop=y;$('.mc',el).scrollLeft=x};draw();$('[aria-checked=true]',$('.mc',el))?.scrollIntoView({inline:'nearest',block:'nearest'});
 // have the other pictures ready
 for(const k of ORDER){const i=new Image;i.src=`${BASE}show/${INFO[k].pic}.webp`}
 el.addEventListener('click',e=>{const D=e.target.closest('button')?.dataset;if(!D)return;A.start();A.ui();if(D.mm){if(m!==D.mm){m=D.mm;draw();$('.mr',el).scrollTop=0}}else if(D.mp){S.pace=D.mp;draw()}else if(D.mgo){if(m!==S.map){S.map=m;S.herd=null;S.jobs=[];if(!/^(maine|minnesota)$/.test(m)&&/fog|rain/.test(S.weather))S.weather='clear'}if(S.pace!==p0)S.herd=null;delete S.was;save(1);t.classList.remove('menu');el.remove();done()}})})}
