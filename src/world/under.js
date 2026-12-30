// Undergrowth: grass, ferns, seedlings, shrubs, fallen leaves, plus scanned rocks, logs and stumps.
import * as THREE from 'three';
import {clamp,lerp,hash2,noise2,fbm,TAU,smooth} from '../core/util.js';
import {patch,shadeSun,DAPPLE,VPARS,E} from '../core/env.js';
import {heightAt,normalAt,coverAt,HALF,WL,CABIN} from './terrain.js';
import {AT} from './forest.js';
const V=THREE.Vector3;
function cards(list){const p=[],n=[],u=[],d=[],ix=[];for(const c of list){const s=p.length/3,[u0,v0,u1,v1]=c.r,ca=Math.cos(c.a),sa=Math.sin(c.a),lean=c.l||0;for(const [i,j]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){p.push((i*c.w)*ca+(c.x||0)-sa*j*lean*c.h,j*c.h-(c.sink||.03),(i*c.w)*sa+(c.z||0)+ca*j*lean*c.h);n.push(-sa*.25+ca*i*.5,1,ca*.25+sa*i*.5);u.push(lerp(u0,u1,i+.5),lerp(v0,v1,j));d.push(lerp(c.ao??.45,1,j),j*(c.wind??1.2),-1)}ix.push(s,s+1,s+2,s+2,s+1,s+3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('aD',new THREE.Float32BufferAttribute(d,3));g.setIndex(ix);return g}
const flat=(r,s)=>{const g=cards([{r,a:0,w:s,h:s}]),p=g.attributes.position;for(let i=0;i<4;i++)p.setXYZ(i,p.getX(i),.025+.02*(i%3),p.getY(i)-s/2);g.attributes.aD.array.set([.62,0,-1,.62,0,-1,.62,0,-1,.62,0,-1]);g.attributes.normal.array.fill(0);for(let i=0;i<4;i++)g.attributes.normal.setY(i,1);return g};
const KINDS={
 grass:{g:()=>cards([0,1,2].map(i=>({r:i%2?AT.grass2:AT.grass,a:i*1.05+.2,w:.84,h:.66,l:.14,ao:.62}))),max:4200,step:.5,rad:[21,30]},
 grassfar:{g:()=>cards([0,1].map(i=>({r:i%2?AT.grass2:AT.grass,a:i*1.57+.4,w:1.25,h:.70,l:.08,ao:.70}))),max:4600,step:1.15,rad:[40,50],noShadow:1},
 litter:{g:()=>flat(AT.litter,1.25),max:520,step:1.05,rad:[15,20],noShadow:1},
 seedling:{g:()=>cards([0,1,2,3].map(i=>({r:[AT.firA,AT.firD,AT.firB,AT.firA][i],a:i*.8,w:.72,h:.85,l:(i-1.5)*.18,ao:.5,wind:.4}))),max:160,step:2.9,rad:[36,44]},
 shrub:{g:()=>cards([0,1,2,3,4].map(i=>({r:[AT.sparse,AT.bare,AT.sparse,AT.birch,AT.bare][i],a:i*.67,w:1.35,h:1.35,l:(i-2)*.16,x:Math.cos(i*2)*.16,z:Math.sin(i*2)*.16,ao:.6}))),max:190,step:3.1,rad:[40,48]},
 beechling:{g:()=>cards([0,1,2].map(i=>({r:[AT.beech,AT.beech,AT.maple][i],a:i*1.05,w:1.25,h:1.55,l:(i-1)*.2,ao:.6}))),max:110,step:4.3,rad:[42,50]}};
export class Under{
 constructor(tex,mats,models,forest){this.group=new THREE.Group();this.forest=forest;this.k={};const uM=mats.leafU;
  for(const n in KINDS){const K=KINDS[n],g=K.g();const m=new THREE.InstancedMesh(g,mats.leafU,K.max);m.frustumCulled=false;m.receiveShadow=true;m.castShadow=!K.noShadow&&n!=='grass';m.customDepthMaterial=mats.dep;m.count=0;this.group.add(m);this.k[n]={m,K}}
  // ferns: scanned geometry, browned for October
  const fern=[];models.fern.traverse(o=>{if(o.isMesh&&/_a|_d/.test(o.name))fern.push(o)});this.fern=fern.map(o=>{const g=o.geometry.clone();const mm=patch(new THREE.MeshLambertMaterial({map:models.fernT,side:THREE.DoubleSide,alphaTest:.4,alphaToCoverage:true}),'fern3',s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vk,vh;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 ip=instanceMatrix[3].xyz; vk=fract(sin(dot(ip.xz,vec2(12.98,78.23)))*43758.5); vh=position.y;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vk,vh;').replace('#include <map_fragment>','#include <map_fragment>\nfloat lu=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.9,.85,.6),lu*mix(vec3(2.5,1.45,.5),vec3(1.9,1.05,.5),vk),smoothstep(.12,.55,vk))*(.45+2.*clamp(vh,0.,.3));')});const m=new THREE.InstancedMesh(g,mm,120);m.frustumCulled=false;m.receiveShadow=true;m.count=0;this.group.add(m);return m});
  // hard props
  this.props=[];const src=[];const take=(gl,re,w)=>gl.traverse(o=>{if(o.isMesh&&(!re||re.test(o.name))){const g=o.geometry.clone();g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(new V);g.translate(-c.x,-b.min.y,-c.z);const mat=patch(new THREE.MeshLambertMaterial({map:o.material.map,normalMap:o.material.normalMap}),'prop',s=>{s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+DAPPLE).replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vec3(.80,.78,.72);');shadeSun(s,'dapple(vWP,.55)')});src.push({g,mat,w,size:b.getSize(new V)})}});
  take(models.rocks1,/rock0[1346]/,'rock');take(models.rocks2,/rock(08|09|12|10)/,'stone');take(models.stump1,null,'stump');take(models.stump2,null,'stump');take(models.log1,null,'log');take(models.log2,null,'log');
  this.src=src;const by=w=>src.map((s,i)=>s.w===w?i:-1).filter(i=>i>=0);this.solid=[];const st=9;const n=2*HALF/st|0;const L=src.map(()=>[]);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const r=hash2(i,j,301);if(r>.24)continue;const x=(i+hash2(i,j,302))*st-HALF,z=(j+hash2(i,j,303))*st-HALF,den=coverAt(x,z,0),road=coverAt(x,z,3),h=heightAt(x,z);if(road>.02||h<WL-.6||Math.hypot(x-CABIN.x,z-CABIN.z)<30)continue;const kk=hash2(i,j,304),w=h<WL+2?(kk<.7?'stone':'rock'):den<.25?(kk<.34?'stump':kk<.75?'stone':'rock'):kk<.33?'log':kk<.43?'stump':kk<.8?'stone':'rock';if(den<.25&&r>.09)continue;const c=by(w),id=c[hash2(i,j,305)*c.length|0],s=(w==='log'?1.5:w==='rock'?.85:w==='stump'?.62:.8)*lerp(.65,1.25,hash2(i,j,306));L[id].push({x,z,h,s,a:hash2(i,j,307)*TAU,sink:w==='rock'?.28:w==='log'?.30:.12})}
  const mt=new THREE.Matrix4,q=new THREE.Quaternion,q2=new THREE.Quaternion,no=new V;src.forEach((s,i)=>{const list=L[i];if(!list.length)return;for(const o of list){const N=normalAt(o.x,o.z);no.set(N.x,N.y,N.z);q.setFromUnitVectors(new V(0,1,0),no).multiply(q2.setFromAxisAngle(new V(0,1,0),o.a));o.m=new THREE.Matrix4().compose(new V(o.x,o.h-s.size.y*o.s*o.sink,o.z),q,new V(o.s,o.s,o.s));if(s.w!=='stone')this.solid.push({x:o.x,z:o.z,h:o.h,w:s.w,a:o.a,r:s.w==='log'?.3:Math.min(s.size.x,s.size.z)*.42*o.s,l:s.w==='log'?s.size.x*o.s*.5:0,top:s.size.y*o.s*(1-o.sink)})}
   const im=new THREE.InstancedMesh(s.g,s.mat,160);im.frustumCulled=false;im.castShadow=im.receiveShadow=true;im.count=0;this.group.add(im);this.props.push({im,list})});
  this.sg=new Map;for(const s of this.solid){const k=(s.x/32|0)+','+(s.z/32|0);(this.sg.get(k)??this.sg.set(k,[]).get(k)).push(s)}}
 near(x,z,f){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=this.sg.get(((x/32|0)+i)+','+((z/32|0)+j));if(c)for(const s of c)f(s)}}
 collide(p,r=.3){this.near(p.x,p.z,s=>{if(s.top<.4)return;let cx=s.x,cz=s.z;if(s.l){const dx=Math.cos(s.a),dz=-Math.sin(s.a),t=clamp((p.x-s.x)*dx+(p.z-s.z)*dz,-s.l,s.l);cx+=dx*t;cz+=dz*t}const dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz),R=s.r+r;if(d<R&&d>1e-4){p.x=cx+dx/d*R;p.z=cz+dz/d*R}})}
 rayRock(o,d,len){let b=null;for(let m=0;m<len;m+=24)this.near(o.x+d.x*m,o.z+d.z*m,s=>{if(s.w==='log')return;const dx=s.x-o.x,dy=s.h+s.top*.35-o.y,dz=s.z-o.z,t=dx*d.x+dy*d.y+dz*d.z;if(t<0||t>len)return;const q=dx*dx+dy*dy+dz*dz-t*t,R=Math.min(s.r,s.top*.7);if(q<R*R&&(!b||t<b.t))b={t:t-Math.sqrt(R*R-q),rock:s}});return b}
 update(cam,dir,zoom,focus,quality=1){ // second patch follows the scope's aim point so distant game stands in real cover
  const key=[cam.x/2.2|0,cam.z/2.2|0,focus?(focus.x/3|0)+':'+(focus.z/3|0):0].join();if(key===this.key)return;this.key=key;
  const m4=new THREE.Matrix4,q=new THREE.Quaternion,q2=new THREE.Quaternion,no=new V,up=new V(0,1,0),pos=new V,sc=new V;
  const place=(im,i,x,z,s,a,tilt=.7,sy=1)=>{const N=normalAt(x,z);no.set(N.x*tilt,1,N.z*tilt).normalize();q.setFromUnitVectors(up,no).multiply(q2.setFromAxisAngle(up,a));m4.compose(pos.set(x,heightAt(x,z),z),q,sc.set(s,s*sy,s));m4.toArray(im.instanceMatrix.array,i*16)};
  const pts=[[cam.x,cam.z,1]];if(focus&&zoom>1.8&&Math.hypot(focus.x-cam.x,focus.z-cam.z)>22)pts.push([focus.x,focus.z,.55]);
  const run=(im,max,step,rad,sd,test)=>{let c=0;for(const [cx,cz,k]of pts){const R=rad*k*(quality<.8?.75:1),i0=Math.floor((cx-R)/step),i1=Math.ceil((cx+R)/step),j0=Math.floor((cz-R)/step),j1=Math.ceil((cz+R)/step);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=(i+hash2(i,j,sd))*step,z=(j+hash2(i,j,sd+1))*step,d=Math.hypot(x-cx,z-cz);if(d>R||c>=max)continue;const h=hash2(i,j,sd+2),v=test(x,z,h,i,j,d,k);if(v)place(im,c++,x,z,v*smooth(R,R*.8,d)+.001,hash2(i,j,sd+3)*TAU,.7,1)}}im.count=c;im.visible=c>0;im.instanceMatrix.needsUpdate=true};
  const hAt=heightAt;const K=(n,sd,t)=>run(this.k[n].m,this.k[n].K.max,this.k[n].K.step,this.k[n].K.rad[quality>1?1:0],sd,t);
  const nr=(x,z)=>coverAt(x,z,3)<.12&&hAt(x,z)>WL+.12&&Math.hypot(x-CABIN.x,z-CABIN.z)>13;
  K('grass',400,(x,z,h)=>{const g=coverAt(x,z,2);return nr(x,z)&&h<g*1.05-.08+.35*(fbm(x/9,z/9,2,71)-.5)?(.55+.75*hash2(x*7|0,z*7|0,9))*(.7+.5*fbm(x/16,z/16,2,72)):0});
  K('grassfar',402,(x,z,h,i,j,d,k)=>{const r0=this.k.grass.K.rad[quality>1?1:0]*k*(quality<.8?.75:1);if(d<r0*.80)return 0;const g=coverAt(x,z,2);return nr(x,z)&&h<g*1.15-.06+.35*(fbm(x/9,z/9,2,71)-.5)?(.6+.5*hash2(x*7|0,z*7|0,9))*(.7+.5*fbm(x/16,z/16,2,72))*smooth(r0*.80,r0*1.02,d):0});
  K('litter',420,(x,z,h)=>nr(x,z)&&h<coverAt(x,z,0)*(1.1-coverAt(x,z,1))?.7+.6*h:0);
  K('seedling',440,(x,z,h)=>nr(x,z)&&h<.06+.34*coverAt(x,z,1)*coverAt(x,z,0)+.10*coverAt(x,z,2)?.6+1.25*hash2(x*9|0,z*9|0,4):0);
  K('shrub',460,(x,z,h)=>nr(x,z)&&h<.10+.22*coverAt(x,z,2)+.25*smooth(.5,.7,fbm(x/26,z/26,2,73))?.55+.75*hash2(x*9|0,z*9|0,5):0);
  K('beechling',480,(x,z,h)=>nr(x,z)&&h<.42*coverAt(x,z,0)*(1-coverAt(x,z,1))*smooth(.4,.6,fbm(x/40,z/40,2,74))+.03?.5+.9*hash2(x*9|0,z*9|0,6):0);
  this.fern.forEach((m,f)=>run(m,120,1.6,20,500+f*9,(x,z,h)=>nr(x,z)&&h<.75*coverAt(x,z,0)*smooth(.50,.64,fbm(x/19,z/19,2,75+f))?.9+.6*h:0));
  for(const p of this.props){let c=0;for(const o of p.list){const d=Math.hypot(o.x-cam.x,o.z-cam.z);let ok=d<95;if(!ok&&zoom>1.8){const f=Math.hypot(dir.x,dir.z);ok=((o.x-cam.x)*dir.x+(o.z-cam.z)*dir.z)/f/d>.985&&d<95*zoom}if(ok&&c<160)o.m.toArray(p.im.instanceMatrix.array,c++*16)}p.im.count=c;p.im.visible=c>0;p.im.instanceMatrix.needsUpdate=true}
 }
}
