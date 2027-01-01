// Every place you can start from: the two you own, and the cabins out along the roads once you have found them.
// Each knows its door, where you stand when you step out, and which way you face
import {CABIN,LODGE,HUTS} from '../world/terrain.js';
import {S} from './save.js';
export const FIND=100,CW=()=>S.map==='savanna'?'camp':'cabin';
export const HOMES={camp:{get n(){return'Hunting '+CW()},get x(){return CABIN.x-1.9},get z(){return CABIN.z-.4},get yaw(){return Math.PI*.98},get door(){return[CABIN.x-1,CABIN.z-3.5]},get at(){return CABIN}},lodge:{get n(){return'Fishing '+CW()},get x(){return LODGE.x+LODGE.dx*7.4},get z(){return LODGE.z+LODGE.dz*7.4},get yaw(){return Math.atan2(-LODGE.dx,-LODGE.dz)},get door(){return[LODGE.x+LODGE.dx*4.6,LODGE.z+LODGE.dz*4.6]},get at(){return LODGE}}};
// after the land is made
export function setHomes(){for(const k in HOMES)if(/^h\d/.test(k))delete HOMES[k];HUTS.forEach((h,i)=>HOMES['h'+i]={n:h.n,x:h.x+h.dx*7.2,z:h.z+h.dz*7.2,yaw:Math.atan2(-h.dx,-h.dz),door:[h.x+h.dx*4.6,h.z+h.dz*4.6],at:h});if(!known(S.at))S.at='camp'}
const mine=()=>((S.huts??={})[S.map]??=[]);
export const known=k=>!!HOMES[k]&&(k==='camp'||k==='lodge'||mine().includes(k)),list=()=>Object.keys(HOMES).filter(known),count=()=>[list().length,Object.keys(HOMES).length];
export const home=()=>known(S.at)?HOMES[S.at]:HOMES.camp,others=()=>list().filter(k=>k!==(known(S.at)?S.at:'camp'));
export const atHome=P=>list().find(k=>{const[x,z]=HOMES[k].door;return Math.hypot(P.x-x,P.z-z)<5});
// close enough to see a new one? Returns it the first time
export function find(P){for(const k in HOMES)if(!known(k)){const h=HOMES[k].at;if(Math.hypot(P.x-h.x,P.z-h.z)<FIND){mine().push(k);return HOMES[k]}}return null}
