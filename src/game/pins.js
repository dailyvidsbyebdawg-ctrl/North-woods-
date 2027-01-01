// Marks you put on the map yourself. The same little badges are drawn on the map and along the compass.
import {TAU} from '../core/util.js';
import {S} from './save.js';
const YD=.9144;
export const PIN={spot:['Spot','#ff5a1f'],track:['Tracks','#c98a1c'],bed:['Bedding','#7f63ad'],food:['Feeding','#54862f'],water:['Water','#2d83b8'],blood:['Blood','#b3261e'],fish:['Fishing','#1f6f74'],place:['Place','#e9dfc8']};
export const KINDS=Object.keys(PIN).filter(k=>k!=='place'),MOST=24;
export const mine=()=>(S.marks||(S.marks={}))[S.map]||(S.marks[S.map]=[]);
// a round badge with a small picture in it. s: 1 on the map
export function badge(x,k,a,b,s=1){x.save();x.translate(a,b);x.scale(s,s);x.lineWidth=1.8;x.strokeStyle='#efe6d2';x.fillStyle=PIN[k][1];x.beginPath();x.arc(0,0,9,0,TAU);x.fill();x.stroke();x.fillStyle=x.strokeStyle=k==='place'?'#1b1a14':'#f8f3e6';x.beginPath();
 if(k==='spot'||k==='place'){x.moveTo(0,-5.2);x.lineTo(1.5,-1.6);x.lineTo(5.2,-1.5);x.lineTo(2.3,.9);x.lineTo(3.3,4.6);x.lineTo(0,2.5);x.lineTo(-3.3,4.6);x.lineTo(-2.3,.9);x.lineTo(-5.2,-1.5);x.lineTo(-1.5,-1.6);x.fill()}
 else if(k==='track'){for(const q of[-1,1]){x.moveTo(q*.7,4);x.quadraticCurveTo(q*4.6,2.4,q*1.3,-5.2);x.quadraticCurveTo(q*.5,-1,q*.7,4)}x.fill()}
 else if(k==='bed'){x.arc(0,.2,5,.15*Math.PI,1.35*Math.PI);x.quadraticCurveTo(-1.6,2.6,4.4,2.5);x.fill()}
 else if(k==='food'){x.moveTo(-4,4.4);x.quadraticCurveTo(-5.4,-4.2,4.6,-4.8);x.quadraticCurveTo(5.2,4.4,-4,4.4);x.fill();x.strokeStyle=PIN.food[1];x.lineWidth=1.1;x.beginPath();x.moveTo(-3.8,4.2);x.lineTo(2.4,-2.4);x.stroke()}
 else if(k==='water'){x.lineWidth=1.7;x.lineCap='round';for(const y of[-2.6,.4,3.4]){x.moveTo(-4.8,y);x.quadraticCurveTo(-2.4,y-2.4,0,y);x.quadraticCurveTo(2.4,y+2.4,4.8,y)}x.stroke()}
 else if(k==='blood'){x.moveTo(0,-5.8);x.quadraticCurveTo(7,4.8,0,5);x.quadraticCurveTo(-7,4.8,0,-5.8);x.fill()}
 else{x.ellipse(-1,0,4.6,2.6,0,0,TAU);x.moveTo(2.5,0);x.lineTo(6.2,-2.8);x.lineTo(6.2,2.8);x.fill()}x.restore()}
export const icon=k=>{const c=document.createElement('canvas');c.width=c.height=66;const x=c.getContext('2d');badge(x,k,33,33,3);return c};
// the row under the compass letters. where(m) gives its place now, or nothing if it is gone
export const shown=()=>(S.marks?.[S.map]||[]).some(m=>m.c);
export function row(x,P,a,y,where){let top=null,bd=13;const L=[];for(const m of mine()){if(!m.c)continue;const q=where(m);if(!q)continue;const dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz)/YD;if(d<6)continue;let g=((Math.atan2(dx,-dz)/TAU*360-a)%360+540)%360-180;const off=Math.abs(g);if(off<bd){bd=off;top=m}L.push({m,d,g,off})}
 L.sort((p,q)=>q.off-p.off);x.save();for(const o of L){const e=o.off>72;o.X=260+Math.max(-72,Math.min(72,o.g))*3.4;x.globalAlpha=e?.5:o.m===top?1:.88;badge(x,o.m.k,o.X,y,e?1.2:o.m===top?1.75:1.5)}
 if(top){const o=L.find(q=>q.m===top),t=`${top.n} ${o.d<100?Math.round(o.d/5)*5:Math.round(o.d/10)*10} yd`;x.globalAlpha=1;x.font='600 25px "Barlow Condensed",sans-serif';x.fillStyle='#efe6d2';const w=x.measureText(t).width,r=o.X+23+w<516;x.textAlign=r?'left':'right';
  /* clear a gap so the words never sit on another badge */const X=o.X+(r?23:-23);x.globalCompositeOperation='destination-out';x.shadowBlur=0;x.fillRect(r?X-2:X-w-2,y-15,w+4,30);x.globalCompositeOperation='source-over';x.shadowBlur=5;x.fillText(t,X,y+9)}x.restore()}
