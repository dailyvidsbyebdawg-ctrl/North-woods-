// The fish themselves: where they hold, what they notice, whether they follow, and how they look under the surface.
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {gltf,gltfFrom,BASE,unpack} from '../core/assets.js';
import {upload} from '../core/warm.js';
import {patch,DAPPLE} from '../core/env.js';
import {clamp,lerp,damp,smooth,wrap,TAU} from '../core/util.js';
import {AK,SAV,TEX,WL,LAKE,STREAMS,STRUCT,SPOTS,DECKS,waterAt,depthAt,heightAt,flowAt} from '../world/terrain.js';
import {CLARITY} from '../world/water.js';
import {FISH,TINT,fishOf,roll,active} from './data.js';
const V=THREE.Vector3,cache=new Map;
const v3=v=>`vec3(${v.map(x=>x.toFixed(4)).join()})`;
// Lit like everything else, then drowned: colour goes with depth and the surface takes its share
function skin(src,tint,pale){const C=CLARITY(),m=patch(new THREE.MeshLambertMaterial({map:src.map,color:new THREE.Color().fromArray(tint),transparent:true}),'fish1'+SAV+TEX+(src.map?1:0),s=>{s.uniforms.surf=m.userData.surf;s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\nuniform float surf;').replace('#include <opaque_fragment>',`#include <opaque_fragment>
 {float d=surf-vWP.y; if(d>0.){vec3 v=normalize(vWP-uE[4].xyz); float cs=max(.30,-v.y/.82); vec3 T=exp(-${v3(C.k)}*d*(1.+.75/cs)); float fr=.02+.98*pow(1.-clamp(-v.y,0.,1.),5.); gl_FragColor.rgb=mix(${v3(C.deep)}*(uE[8].rgb+uE[7].rgb*.25),gl_FragColor.rgb,T); gl_FragColor.a=dot(T,vec3(.34))*(1.-fr)*smoothstep(-.02,.06,d+.02);}
 else {vec3 v=normalize(vWP-uE[4].xyz),r=reflect(v,normal); gl_FragColor.rgb+=uE[7].rgb*.10*pow(max(dot(normalize(uE[0].xyz-v),normalize((vec4(normal,0.)*viewMatrix).xyz)),0.),48.);}}`)});m.userData.surf={value:WL};if(pale)m.emissive.setRGB(.10,.09,.075);return m}
export const model=(sp,l)=>{const k=FISH[sp].file+'_'+l;if(!cache.has(k))cache.set(k,l==='far'?farOne(sp):gltf(`fish/${k}.glb`));return cache.get(k)};
// The simplest shapes of all the fish on a map come in one file
const farPack={},farOne=async sp=>{const {file,map}=FISH[sp],p=await(farPack[map]??=fetch(BASE+`fish/far_${map}.bin`).then(r=>{if(!r.ok)throw Error('Could not load the fish');return r.arrayBuffer().then(unpack)}).then(b=>{const n=new DataView(b).getUint32(0,true);return{b,o:4+n,ix:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))}})),[a,n]=p.ix[file];return gltfFrom(p.b.slice(p.o+a,p.o+a+n))};
// A fish body for the world. s: the individual from roll()
export async function body(s,lod,raw){const src=await model(s.sp,lod);if(!raw)await upload(src);const o=clone(src.scene),k=s.cm/FISH[s.sp].cm[1];o.scale.set(k,k*Math.sqrt(s.build),k*s.build);const surf={value:WL},mats=[];o.traverse(q=>{if(!q.isMesh)return;q.frustumCulled=false;if(!raw){q.material=skin(q.material,/Cornea/.test(q.material.name)?[1,1,1]:TINT[s.coat],s.coat==='leucistic');q.material.userData.surf=surf;q.renderOrder=2;mats.push(q.material)}else{q.material=q.material.clone();if(!/Cornea/.test(q.material.name)){q.material.color.fromArray(TINT[s.coat]);if(s.coat==='leucistic')q.material.emissive.setRGB(.33,.29,.24)}mats.push(q.material)}});const mix=new THREE.AnimationMixer(o);let cur=null,nm='';const g=new THREE.Group();g.add(o);
 return{g,o,mix,surf,lod,play(n,f=.2,sp=1){if(nm!==n){nm=n;const c=src.animations.find(a=>a.name===n);if(!c)return;const a=mix.clipAction(c);cur?.fadeOut(f);a.reset().fadeIn(f).play();a.time=Math.random()*c.duration;cur=a}if(cur)cur.timeScale=sp},drop(){g.removeFromParent();mix.stopAllAction();mix.uncacheRoot(o);o.traverse(q=>q.skeleton?.dispose());mats.forEach(m=>m.dispose())}}}
export class School{
 constructor(scene,water,W){Object.assign(this,{scene,water,W});this.list=[];this.L=fishOf(AK?'alaska':SAV&&!TEX?'savanna':TEX?'texas':'maine');this.see=CLARITY().see;this.t=0;this.next=0;this.rise=6;this.loading=0}
 preload(){return Promise.all(this.L.map(s=>model(s,'far')))}
 // What this spot offers a fish
 place(x,z){const d=depthAt(x,z);if(d<.3)return null;const y=waterAt(x,z),lake=Math.abs(y-WL)<.02&&Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r*1.5,near={};for(const s of STRUCT){const q=Math.hypot(s.x-x,s.z-z);if(q<s.r+5)near[s.k]=Math.max(near[s.k]||0,1-Math.max(0,q-s.r*.7)/8)}for(const s of SPOTS)if(s.k==='inlet'){const q=Math.hypot(s.x-x,s.z-z);if(q<30)near.inlet=1-q/30}for(const k of DECKS)if(!k.bridge){const u=clamp((x-k.x)*k.dx+(z-k.z)*k.dz,0,k.L),q=Math.hypot(k.x+k.dx*u-x,k.z+k.dz*u-z);if(q<9)near.dock=Math.max(near.dock||0,1-q/9)}
  let s=0;for(let a=0;a<6;a++)s=Math.max(s,Math.abs(depthAt(x+Math.cos(a*1.05)*5,z+Math.sin(a*1.05)*5)-d));near.drop=smooth(.9,3,s);return{d,y,lake,near}}
 score(sp,p){const a=FISH[sp].at;let s=FISH[sp].mix*(FISH[sp].school?.42:1)*(p.lake?a.lake:a.run);if(p.d<a.d[0]*.85)return 0;s*=1-.55*smooth(a.d[1]*1.3,a.d[1]*2.6,p.d)*(p.d>a.d[1]?1:0);for(const k in p.near)s*=1+(a[k]||0)*p.near[k]*1.5;return s}
 pick(p,time,wx){const w=this.L.map(k=>this.score(k,p)*(.35+.65*active(k,time,wx))),t=w.reduce((a,b)=>a+b,0);if(t<=0)return null;let r=Math.random()*t;return this.L[w.findIndex(q=>(r-=q)<0)]||null}
 add(sp,x,z,p,o={}){const s=roll(sp,o.big||1),a=FISH[sp].at,bot=/Catfish|vundu|Sturgeon|Drum|Happy/.test(sp),hd=bot?p.d-.12-Math.random()*.25:clamp(lerp(a.d[0],Math.min(a.d[1],p.d),Math.random()*.9),.18,Math.max(.2,p.d-.15));const f={...s,x,z,y:p.y-hd,top:p.y,hold:[x,z,hd],bot,h:Math.random()*TAU,v:0,st:'hold',t:Math.random()*3,seed:Math.random()*99,mood:.55+.9*Math.random(),no:0,len:s.cm/100};this.list.push(f);return f}
 // Keep fish where the angler is looking. n: how many
 stock(P,focus,n,time,wx,big){for(const f of this.list.slice())if(!f.hook&&Math.hypot(f.x-P.x,f.z-P.z)>85&&Math.hypot(f.x-focus.x,f.z-focus.z)>48)this.cut(f);let tries=0;if(this.see<2&&Math.hypot(focus.x-LAKE.x,focus.z-LAKE.z)<LAKE.r*1.4)n*=1.55;while(this.list.reduce((a,f)=>a+(FISH[f.sp].school?.34:1),0)<n&&this.list.length<n*1.9&&tries++<14){let x,z;const near=STRUCT.filter(s=>Math.hypot(s.x-focus.x,s.z-focus.z)<34);if(near.length&&Math.random()<.5){const s=near[Math.random()*near.length|0],a=Math.random()*TAU,r=Math.random()*(s.r+2);x=s.x+Math.cos(a)*r;z=s.z+Math.sin(a)*r}else{const a=Math.random()*TAU,r=3+Math.sqrt(Math.random())*30;x=focus.x+Math.cos(a)*r;z=focus.z+Math.sin(a)*r}
   if(Math.hypot(x-P.x,z-P.z)<4.5)continue;const p=this.place(x,z);if(!p)continue;const sp=this.pick(p,time,wx);if(!sp)continue;const g=FISH[sp].school?2+(Math.random()*4|0):1;for(let i=0;i<g;i++){const X=x+(Math.random()-.5)*3.5*(i?1:0),Z=z+(Math.random()-.5)*3.5*(i?1:0),q=i?this.place(X,Z):p;if(q)this.add(sp,X,Z,q,{big})}}}
 cut(f){f.m?.drop();f.m=null;f.gone=1;const i=this.list.indexOf(f);if(i>=0)this.list.splice(i,1)}
 scare(x,z,r){for(const f of this.list){if(f.hook)continue;const d=Math.hypot(f.x-x,f.z-z);if(d<r*(.5+.7*FISH[f.sp].wary)&&Math.random()<.85){f.st='flee';f.t=1.5+Math.random()*1.5;f.h=Math.atan2(f.z-z,-(f.x-x));f.lose=8+Math.random()*10}}}
 // What a fish thinks of the lure right now, 0..1
 like(f,A){const F=FISH[f.sp],l=A.lure,L=A.L,e=F.eat[l.k]||0;if(!e)return 0;const cm=l.cm,best=f.cm*(F.teeth>.3||F.pull>1.4?.22:.16),r=cm/best;let q=e*Math.exp(-Math.pow(Math.log(clamp(r,.12,9))/(r>1?.75:1.35),2));if(cm>f.cm*.62)return 0;q*=.35+.75*active(f.sp,A.time,A.wx);q*=f.mood;q*=1-F.wary*clamp(A.vis-.25,0,1)*.55*clamp(this.see/3,.35,1);q*=Math.pow(.62,f.no);
  if(!l.bait){const v=A.lv,s=l.v;const fit=v<.04?(A.still<2.4?.75*(l.act+.25):.12):Math.exp(-Math.pow(Math.log(clamp(v/s,.05,8))/.72,2));q*=lerp(fit,1,.12);if(A.twitch>0)q*=1+1.1*l.act;if(!FISH[f.sp].school)q*=1.3;if(/soft|jig/.test(l.k)&&A.bed)q*=1.35}else{q*=A.lv<.05?1:.25;q*=smooth(.5,6,A.soak)*.9+.25}
  return clamp(q*A.ease,0,1.3)}
 update(dt,A,P,cam){this.t+=dt;const L=A.L,on=A.st==='in'&&A.wet,see=this.see;this.think=(this.think||0)-dt;const tk=this.think<=0;if(tk)this.think=.2;
  for(const f of this.list){if(f.hook)continue;const F=FISH[f.sp];f.t-=dt;f.lose=Math.max(0,(f.lose||0)-dt);let tv=.05,th=f.h,ty=f.top-f.hold[2],turn=2.2;const dx=L.x-f.x,dy=L.y-f.y,dz=L.z-f.z,d=Math.hypot(dx,dy,dz);
   if(f.st==='flee'){tv=2.6;turn=1;ty=f.top-Math.max(f.hold[2],.7);if(f.t<0){f.st='hold';f.t=3}}
   else if(f.st==='hold'){const hx=f.hold[0]+Math.cos(this.t*.13+f.seed)*2.2,hz=f.hold[1]+Math.sin(this.t*.17+f.seed*2)*2.2,q=Math.hypot(hx-f.x,hz-f.z),fl=flowAt(f.x,f.z);tv=q>.5?.14+.10*f.mood:.03;th=q>.5?Math.atan2(hz-f.z,-(hx-f.x)):fl[0]||fl[1]?Math.atan2(-fl[1],fl[0]):f.h+Math.sin(this.t*.4+f.seed)*.3*dt;
    if(on&&!A.bite&&tk&&!f.lose){const l=A.lure,rs=clamp(see*2.4,5.6,7),rv=l.bait?Math.min(13,2.5+A.soak*.16):(l.vib||0)*(see<2?5:3.4)*Math.min(1,A.lv/.4+(A.twitch>0?.8:0)),r=Math.max(rs,rv);if(d<r){const q=this.like(f,A);if(Math.random()<q*.5){f.st='look';f.t=2.5+Math.random()*5;f.q=q}else if(Math.random()<.05)f.no+=.35}}}
   else if(f.st==='look'){const gap=f.len*.55+.10+(l=>l?.25:0)(!A.lure.bait);const q=tk?(f.q=this.like(f,A)):f.q;tv=clamp(Math.max(A.lv*1.05,.25)+(d-gap)*1.6,0,3.2);th=Math.atan2(dz,-dx);ty=clamp(L.y-.02,heightAt(f.x,f.z)+.06,f.top-(A.lure.k==='top'?.22:.08));turn=5;if(!on||A.bite&&A.bite.f!==f){f.st='hold';f.t=2}
    else if(d<gap+.5&&tk){let p=q*.34*(A.twitch>0||A.paused>.1&&A.paused<1.4?2.1:1);if(A.lure.bait)p=q*.22;if(Math.random()<p&&A.take(f)){f.st='bite';f.t=9}else if(f.t<0||q<.08||Math.random()<.02){f.no+=.6;f.lose=5+Math.random()*7;f.st='hold';f.t=4}}else if(f.t<-3){f.no+=.3;f.lose=5;f.st='hold'}}
   else if(f.st==='bite'){tv=clamp(d*6,0,3.5);th=Math.atan2(dz,-dx);ty=L.y;turn=9;if(!A.bite||A.bite.f!==f){f.st='flee';f.t=1.2;f.no+=1;f.lose=12}}
   f.v=damp(f.v,tv,f.st==='hold'?1.5:5,dt);f.h+=clamp(wrap(th-f.h),-1,1)*Math.min(1,turn*dt);let nx=f.x-Math.cos(f.h)*f.v*dt,nz=f.z+Math.sin(f.h)*f.v*dt;const dp=depthAt(nx,nz);if(dp<Math.max(.16,f.len*.22)){f.h+=2.4*dt+.4;if(f.st==='flee')f.t=Math.min(f.t,.2)}else{f.x=nx;f.z=nz;f.top=waterAt(nx,nz)}const bed=heightAt(f.x,f.z);f.y=damp(f.y,clamp(ty,bed+f.len*.10+.03,f.top-.07-f.len*.06),2.2,dt)}
  // a fish feeding on top gives itself away
  this.rise-=dt;if(this.rise<0){this.rise=5+Math.random()*13;const c=this.list.filter(f=>!f.hook&&f.st==='hold'&&f.top-f.y<2.2&&!f.bot&&Math.hypot(f.x-P.x,f.z-P.z)<55),f=c[Math.random()*c.length|0];if(f){this.water.ring(f.x,f.z,clamp(.35+f.len*.8,.4,1.3));this.onRise?.(f)}}
  this.show(dt,cam)}
 // Bodies only for fish you could actually make out
 show(dt,cam){const c=cam.position,near=this.list.map(f=>[f,f.hook?0:Math.hypot(f.x-c.x,f.z-c.z)+(f.top-f.y)*5/this.see]).sort((a,b)=>a[1]-b[1]);near.forEach(([f,d],i)=>{const deep=f.top-f.y,want=f.hook||i<9&&d<34&&deep<this.see*1.7,lod=f.hook||d<7?'distance':'far';if(!want){if(f.m){f.m.drop();f.m=null}return}if((!f.m||f.m.lod!==lod&&!(f.m.lod==='distance'&&d<9))&&!f.load&&this.loading<2){f.load=1;this.loading++;body(f,lod).then(m=>{this.loading--;f.load=0;if(f.gone){m.drop();return}f.m?.drop();f.m=m;this.scene.add(m.g)}).catch(()=>{this.loading--;f.load=0})}
   if(f.m){const m=f.m,s=f.anim||(f.v>1.4?'Burst':f.v>.10?'Swim':'Idle');m.play(s,.18,s==='Swim'?clamp(.55+f.v*1.3/Math.max(.25,f.len),.5,2.6):1);m.mix.update(dt);m.surf.value=f.top;m.g.position.set(f.x,f.y,f.z);m.g.rotation.set(f.roll||0,f.h,f.tilt||0,'YZX')}})}
 clear(){for(const f of this.list.slice())this.cut(f)}
}
