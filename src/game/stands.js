// Tree stands, tripods, pop-up blinds and bait you carry out and set up yourself. They stay where you put them, map by map, until you take them down.
import {gltf} from '../core/assets.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {S,save} from './save.js';
import {STANDS,BAIT,DECOYS} from '../sim/species.js';
import {lib} from '../beast/beast.js';
import {BAITS} from '../beast/ai.js';
import {nearHut,SAV,TEX,AK,JUR,heightAt,depthAt,deckAt,normalAt,coverAt,CABIN,LODGE,RANGE,LIMIT,waterAt} from '../world/terrain.js';
import {TYPES} from '../world/forest.js';
import {smooth,clamp} from '../core/util.js';
const V=THREE.Vector3,TAU=Math.PI*2;
const strut=(a,b,r=.02,n=6)=>{const A=new V(...a),B=new V(...b),g=new THREE.CylinderGeometry(r,r,A.distanceTo(B),n,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),B.clone().sub(A).normalize()));const c=A.add(B).multiplyScalar(.5);return g.translate(c.x,c.y,c.z)};
const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
const clean=gs=>gs.map(g=>{for(const k of Object.keys(g.attributes))if(!/^(position|normal|uv)$/.test(k))g.deleteAttribute(k);return g.index?g:g});
const rnd=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296);
// Trees a stand will hang on: how high up the first limbs start, by kind, for a tree of ordinary size
const BARE={'White pine':9,'Paper birch':AKh=>AKh?4.1:6.1,'Red maple':5.1,'Sugar maple':6.3,'Bare hardwood':6.5,'Quaking aspen':4.4,'Balsam poplar':5.7,'Strangler fig':6.6,'Rain tree':5.2,'Coconut palm':8.5};
const bare=(n)=>{const b=BARE[n];return typeof b==='function'?b(AK):b||0};
/* ---------- cloth and steel */
let M=null;function mats(){if(M)return M;const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d'),R=rnd(41),pal=SAV&&!TEX?['#8d7b4e','#6d5f3c','#b09a63','#54492f','#3d3724']:TEX?['#7f7a50','#5d5c3b','#a39a66','#454630','#33321f']:JUR?['#4f5f2c','#36471f','#75853f','#26341a','#18210f']:AK?['#6f6a3e','#4c4d30','#8f6a35','#37402c','#272b1e']:['#6b5c36','#4b4a2c','#8a5a2a','#34371f','#23251a'];
 x.fillStyle=pal[0];x.fillRect(0,0,512,512);for(let i=0;i<150;i++){x.fillStyle=pal[1+(R()*2|0)];x.globalAlpha=.5;x.beginPath();x.ellipse(R()*512,R()*512,20+R()*60,10+R()*26,R()*3,0,7);x.fill()}x.globalAlpha=1;
 // trunks and limbs, then leaves with a shadow under each
 for(let i=0;i<26;i++){let a=R()*512,b=-20,w=3+R()*8;x.strokeStyle=pal[R()<.5?4:3];x.lineWidth=w;x.globalAlpha=.8;x.beginPath();x.moveTo(a,b);while(b<530){a+=(R()-.5)*34;b+=24+R()*30;x.lineTo(a,b)}x.stroke()}
 for(let i=0;i<1000;i++){const a=R()*512,b=R()*512,l=7+R()*13,r=R()*7,leaf=c=>{x.fillStyle=c;x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(0,-l*.55,l,0);x.quadraticCurveTo(0,l*.55,-l,0);x.fill()};x.save();x.translate(a,b);x.rotate(r);x.globalAlpha=.45;x.translate(2,3);leaf('#15160f');x.translate(-2,-3);x.globalAlpha=.95;leaf(pal[R()*3|0]);x.restore()}
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
 const L=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
 const kv=document.createElement('canvas');kv.width=kv.height=256;{const q=kv.getContext('2d'),Q=rnd(9);q.fillStyle='#8a5c16';q.fillRect(0,0,256,256);for(let i=0;i<900;i++){const a=Q()*256,b=Q()*256,r=4+Q()*3.5;q.fillStyle=`hsl(${40+Q()*10} ${75+Q()*18}% ${40+Q()*26}%)`;q.beginPath();q.ellipse(a,b,r,r*.72,Q()*3,0,7);q.fill();q.fillStyle='#fff3';q.beginPath();q.arc(a-1,b-1,r*.28,0,7);q.fill()}}const kt=new THREE.CanvasTexture(kv);kt.colorSpace=THREE.SRGBColorSpace;kt.wrapS=kt.wrapT=THREE.RepeatWrapping;
 return M={camo:L(0xffffff,{map:t}),in:L(0x2b2c22,{side:THREE.BackSide,emissive:0x0a0a08}),steel:L(0x2f3430),pad:L(0x3b3d2a,{map:t}),strap:L(0x1c1e1a),corn:L(0xb5a890,{map:kt}),kern:L(0xb98a30),drum:L(0x1b3742),rust:L(0x4f3020),goo:L(0x2a160c),bread:L(0x8a6236),meat:L(0x431512),fat:L(0x8f7c68),bone:L(0x9c9078),salt:L(0xb9a396),wood:L(0x4d3f2e),ok:new THREE.MeshBasicMaterial({color:0x8fe08a,transparent:true,opacity:.34,depthWrite:false,depthTest:false}),no:new THREE.MeshBasicMaterial({color:0xff6a4a,transparent:true,opacity:.34,depthWrite:false,depthTest:false})}}
const mesh=(gs,m)=>{const o=new THREE.Mesh(mergeGeometries(clean(gs)),m);o.castShadow=o.receiveShadow=true;return o};
/* ---------- models. +z is the way you look out; y 0 is the platform for a tree stand, the ground for the others */
function treeStand(tr,h){const g=new THREE.Group(),m=mats(),z0=tr+.015,st=[],W=.58,D=.80,bars=9;
 st.push(box(W,.028,.032,0,0,z0+D),box(.030,.030,D,-W/2,0,z0+D/2),box(.030,.030,D,W/2,0,z0+D/2),box(W,.028,.04,0,0,z0+.02));for(let i=1;i<bars;i++)st.push(box(W,.014,.012,0,.004,z0+D*i/bars));for(const x of[-.14,.14])st.push(box(.012,.014,D,x,-.006,z0+D/2));
 // post up the trunk, seat, cables down to the front corners
 st.push(box(.045,1.02,.03,0,.46,z0),strut([-.16,.50,z0+.02],[-.16,.50,z0+.30],.011),strut([.16,.50,z0+.02],[.16,.50,z0+.30],.011));for(const s of[-1,1])st.push(strut([s*.04,.92,z0+.01],[s*W/2,.01,z0+D-.05],.0045,4));
 // rail to rest the rifle on
 st.push(strut([-.30,.60,z0],[-.34,.84,z0+.74],.012),strut([.30,.60,z0],[.34,.84,z0+.74],.012),strut([-.34,.84,z0+.74],[.34,.84,z0+.74],.014));g.add(mesh(st,m.steel));
 g.add(mesh([box(.38,.055,.30,0,.53,z0+.17),box(.36,.34,.04,0,.80,z0+.035),new THREE.CylinderGeometry(.030,.030,.50,8).rotateZ(Math.PI/2).translate(0,.845,z0+.74)],m.pad));
 // straps round the tree and sticks up the side
 const ps=[];for(const y of[.90,.08])ps.push(new THREE.CylinderGeometry(tr+.012,tr+.012,.035,20,1,true).translate(0,y,0));const a=1.9,ca=Math.sin(a),sa=Math.cos(a),n=Math.max(2,Math.round(h/1.25)),stp=[];
 for(let k=0;k<n;k++){const y0=-h+.30+k*(h-.25)/n,y1=y0+Math.min(.92,(h-.25)/n-.12),q=tr+.055,x=ca*q,z=sa*q;stp.push(strut([x,y0,z],[x,y1,z],.014));for(let j=0;j<3;j++){const y=y0+.06+j*(y1-y0-.12)/2,tx=sa,tz=-ca;stp.push(box(.001,.001,.001,0,0,0),strut([x-tx*.13,y,z-tz*.13],[x+tx*.13,y,z+tz*.13],.010),strut([x-tx*.13,y,z-tz*.13],[x-tx*.13,y+.035,z-tz*.13],.008),strut([x+tx*.13,y,z+tz*.13],[x+tx*.13,y+.035,z+tz*.13],.008))}ps.push(new THREE.CylinderGeometry(tr*1.02+.010,tr*1.02+.010,.026,20,1,true).translate(0,(y0+y1)/2,0))}
 g.add(mesh(stp,m.steel));const sp=mesh(ps,m.strap);sp.material=sp.material.clone();sp.material.side=THREE.DoubleSide;g.add(sp);return g}
function tripod(){const g=new THREE.Group(),m=mats(),H=STANDS.tripod.h,st=[],P=[];for(let i=0;i<3;i++){const a=i*TAU/3+Math.PI/3;P.push([Math.sin(a),Math.cos(a)])}
 for(const[a,b]of P)st.push(strut([a*1.45,-.15,b*1.45],[a*.36,H,b*.36],.022));for(const t of[.28,.62]){const r=1.45+(.36-1.45)*t;for(let i=0;i<3;i++){const p=P[i],q=P[(i+1)%3];st.push(strut([p[0]*r,H*t,p[1]*r],[q[0]*r,H*t,q[1]*r],.013))}}
 // ladder up the back
 for(const s of[-1,1])st.push(strut([s*.19,0,-1.42],[s*.17,H,-.40],.016));for(let i=1;i<12;i++){const t=i/12;st.push(strut([-.185,H*t,-1.42+1.02*t],[.185,H*t,-1.42+1.02*t],.011))}
 st.push(new THREE.CylinderGeometry(.50,.50,.03,22).translate(0,H,0),strut([0,H,-.06],[0,H+.48,-.06],.022));for(let i=0;i<7;i++){const a=-2.1+i*.7;st.push(strut([Math.sin(a)*.49,H,Math.cos(a)*.49],[Math.sin(a)*.62,H+.86,Math.cos(a)*.62],.010))}st.push(new THREE.TorusGeometry(.62,.014,6,40,4.25).rotateX(Math.PI/2).rotateY(-.55).translate(0,H+.86,0));g.add(mesh(st,m.steel));
 g.add(mesh([new THREE.CylinderGeometry(.20,.19,.06,18).translate(0,H+.51,-.06),new THREE.TorusGeometry(.62,.028,7,24,2.4).rotateX(Math.PI/2).rotateY(-.37+Math.PI*0).translate(0,H+.865,0)],m.pad));
 // a skirt of camo cloth round the seat
 {const c=new THREE.CylinderGeometry(.60,.52,.62,28,1,true,-2.0,4.0).translate(0,H+.42,0),u=c.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.6,u.getY(i)*.45);const o=mesh([c],m.camo);g.add(o);const q=new THREE.Mesh(o.geometry,m.in);g.add(q)}return g}
// One cloth side pushed out at its hub, with openings left out of the weave
const CX=1.86/28,CY=1.74/26,win=(a,b,c)=>[[-a*CX,a*CX,b*CY,c*CY]],WIN={front:win(10,13,20),side:win(6,13,19),back:win(3,15,19)};
function cloth(w,h,wins,bulge){const n=28,m=26,P=[],U=[],I=[],X=i=>-w/2+w*i/n,Y=j=>h*j/m;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=X(i),y=Y(j),u=1-Math.abs(x)/(w/2),v=1-Math.abs(y-h*.52)/(h*.52),k=Math.min(u,v)*.6+u*v*.5;P.push(x,y,bulge*Math.max(0,k));U.push(x/1.1,y/1.1)}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const cx=(X(i)+X(i+1))/2,cy=(Y(j)+Y(j+1))/2;if(wins.some(q=>cx>q[0]&&cx<q[1]&&cy>q[2]&&cy<q[3]))continue;const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
function blind(){const g=new THREE.Group(),m=mats(),w=1.86,h=1.74,cl=[],pole=[],trim=[];for(const[r,k]of[[0,'front'],[Math.PI/2,'side'],[-Math.PI/2,'side'],[Math.PI,'back']]){cl.push(cloth(w,h,WIN[k],.15).translate(0,0,w/2).rotateY(r));const T=p=>{const c=Math.cos(r),s=Math.sin(r);return[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]};/* poles run from the corners to the window, never across it */for(const q of WIN[k])for(const sx of[-1,1])for(const[y,e]of[[.02,q[2]-.02],[h,q[3]+.02]])pole.push(strut(T([sx*(q[1]+.03),e,w/2+.10]),T([sx*w*.49,y,w/2-.02]),.0055,4));cl.push(box(.05,h,.05,w/2,h/2,w/2).rotateY(r));
  for(const q of WIN[k]){const z=w/2+.13;trim.push(box(q[1]-q[0]+.05,.03,.012,(q[0]+q[1])/2,q[3]+.01,z).rotateY(r),box(q[1]-q[0]+.05,.022,.012,(q[0]+q[1])/2,q[2]-.01,z).rotateY(r))}}
 const roof=cloth(w*.985,w*.985,[],.17).translate(0,-w*.985/2,0).rotateX(-Math.PI/2).translate(0,h,0);cl.push(roof);const c=mesh(cl,m.camo);g.add(c);const inn=new THREE.Mesh(c.geometry,m.in);inn.scale.set(.992,.996,.992);g.add(inn);
 g.add(mesh(pole,m.steel),mesh(trim,m.strap));const R=rnd(5),leaf=[];for(let i=0;i<46;i++){const a=(i/46-.5)*w*.98,s=i%2?1:-1,f=new THREE.PlaneGeometry(.05,.16+R()*.14).rotateZ((R()-.5)*.7).translate(a,1.33+R()*.07,w/2+.145);leaf.push(f)}const lf=mesh(leaf,m.camo.clone());lf.material.side=THREE.DoubleSide;g.add(lf);
 g.add(mesh([new THREE.CylinderGeometry(.17,.17,.035,16).translate(0,.46,-.30),strut([-.15,0,-.45],[.12,.45,-.18],.010),strut([.15,0,-.45],[-.12,.45,-.18],.010),strut([0,0,-.10],[0,.45,-.36],.010)],m.strap));return g}
const SHAPE={
 corn(B){const g=new THREE.Group(),m=mats(),R=rnd(B.id|0||7),c=new THREE.SphereGeometry(.62,26,10,0,TAU,0,Math.PI/2),p=c.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),th=Math.atan2(z,x),k=.94+.07*Math.sin(th*2+1)+.05*Math.sin(th*5+2)+.03*Math.sin(th*11);p.setXYZ(i,x*k,p.getY(i)*.20-.012,z*k)}c.computeVertexNormals();const u=c.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*2.4,p.getZ(i)*2.4);g.add(mesh([c],m.corn));
  const n=900,k=new THREE.InstancedMesh(new THREE.SphereGeometry(.0085,5,4).scale(1.1,.55,.85),m.kern,n),q=new THREE.Object3D;for(let i=0;i<n;i++){const a=R()*TAU,r=.50+.75*Math.pow(R(),2.2),x=Math.cos(a)*r,z=Math.sin(a)*r;q.position.set(x,B.gy(x,z)+.006,z);q.rotation.set(R()*3,R()*6,R()*3);q.updateMatrix();k.setMatrixAt(i,q.matrix)}k.frustumCulled=false;g.add(k);return g},
 sweet(B){const g=new THREE.Group(),m=mats(),R=rnd(3);const d=new THREE.CylinderGeometry(.29,.29,.88,24,3,true).rotateZ(Math.PI/2).translate(0,.29,0),rb=[];for(const x of[-.44,-.15,.15,.44])rb.push(new THREE.TorusGeometry(.293,.012,5,26).rotateY(Math.PI/2).translate(x,.29,0));const o=mesh([d],m.drum.clone());o.material.side=THREE.DoubleSide;g.add(o,mesh(rb,m.rust),mesh([new THREE.CircleGeometry(.29,24).rotateY(-Math.PI/2).translate(-.44,.29,0)],m.drum));
  const s=new THREE.CircleGeometry(.62,24).rotateX(-Math.PI/2),p=s.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+.72,z=p.getZ(i)*(.75+.2*Math.sin(x*9));p.setXYZ(i,x,B.gy(x,z)+.018,z)}s.computeVertexNormals();g.add(mesh([s],m.goo));const b=[];for(let i=0;i<22;i++){const a=R()*TAU,r=.42*Math.sqrt(R());b.push(new THREE.TorusGeometry(.038,.019,7,12).rotateX(Math.PI/2+(R()-.5)*.9).rotateY(R()*3).translate(.66+Math.cos(a)*r,B.gy(.66,0)+.035+R()*.05,Math.sin(a)*r))}g.add(mesh(b,m.bread));g.add(mesh([strut([-.62,.08,-.34],[.58,.12,-.38],.09,9),strut([-.5,.07,.40],[.30,.10,.42],.07,9)],m.wood));return g},
 meat(B){const g=new THREE.Group(),m=mats(),R=rnd(B.id|0||5),lump=(s,x,y,z)=>{const q=new THREE.SphereGeometry(s,9,7),p=q.attributes.position,k=R()*9;for(let i=0;i<p.count;i++){const f=1+.28*Math.sin(p.getX(i)/s*3+k)*Math.cos(p.getZ(i)/s*4+k);p.setXYZ(i,p.getX(i)*f*1.25,p.getY(i)*f*.62,p.getZ(i)*f)}q.computeVertexNormals();return q.rotateY(R()*6).translate(x,y,z)};const a=[],f=[],b=[];for(let i=0;i<16;i++){const t=R()*TAU,r=.36*Math.sqrt(R()),s=.07+.07*R(),x=Math.cos(t)*r,z=Math.sin(t)*r;(R()<.72?a:f).push(lump(s,x,B.gy(x,z)+s*.35+.08*(1-r/.36),z))}
  // a strip of ribs on top
  for(let i=0;i<6;i++){const x=-.20+i*.075;b.push(new THREE.TorusGeometry(.17,.010,5,12,2.3).rotateY(Math.PI/2).rotateZ(.1).translate(x,.06+B.gy(x,0),.02))}g.add(mesh(a,m.meat),mesh(f,m.fat),mesh(b,m.bone));return g},
 salt(B){const g=new THREE.Group(),m=mats();g.add(mesh([new THREE.CylinderGeometry(.19,.23,.34,14).translate(0,.13,0)],m.wood));const s=new THREE.BoxGeometry(.23,.23,.23,8,8,8),p=s.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/.115,y=p.getY(i)/.115,z=p.getZ(i)/.115,l=Math.hypot(x,y,z),k=1-.16*Math.max(0,l-1.15)-.10*Math.max(0,y)*(1-Math.min(1,Math.hypot(x-.3,z)))-.03*Math.sin(x*7+z*5);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}s.computeVertexNormals();g.add(mesh([s.rotateY(.5).translate(0,.405,0)],m.salt));return g}};
/* ---------- decoys: the live birds' own models, standing still. They sit in a loose hook with a hole left in the middle to land in */
const spread=(k,id)=>{const R=rnd(id|0||3),n={duck:12,goose:8,dove:6}[k],q={duck:1.5,goose:1.9,dove:.6}[k],L=[];for(let i=0;i<n;i++){const a=-2.1+4.2*i/(n-1)+(R()-.5)*.25,r=q*(2.1+.9*(i%3===1)+R()*.7);L.push({x:Math.sin(a)*r,z:Math.cos(a)*r*.8,h:R()*TAU,s:.95+R()*.1})}return L};
const dkind=k=>SAV&&!TEX&&DECOYS[k].af||DECOYS[k].show[0];
function localDecoys(d){const g=new THREE.Group(),D=DECOYS[d.k];g.userData.rock=D.water;lib.preload(dkind(d.k),'far').then(s=>{let m=null;(s.scene||s).traverse(o=>{if(o.isMesh&&/Guard coat/.test(o.material.name))m=o});if(!m)return;const L=spread(d.k,d.id),I=new THREE.InstancedMesh(m.geometry,new THREE.MeshLambertMaterial({map:m.material.map}),L.length),q=new THREE.Object3D,c=Math.cos(d.r),sn=Math.sin(d.r);m.geometry.computeBoundingBox();const tall=m.geometry.boundingBox.max.y;L.forEach((e,i)=>{let wx,wz,w;/* a floating one is pulled in to where it floats */for(let k=0;k<9;k++){wx=d.x+e.x*c+e.z*sn;wz=d.z-e.x*sn+e.z*c;w=waterAt(wx,wz)-heightAt(wx,wz);if(!D.water||w>tall*.42)break;e.x*=.86;e.z*=.86}const y=w>.05?waterAt(wx,wz)-Math.min(w,tall*.43):heightAt(wx,wz);q.position.set(e.x,y-g.position.y,e.z);q.rotation.set(0,e.h,0);q.scale.setScalar(e.s);q.updateMatrix();I.setMatrixAt(i,q.matrix)});I.frustumCulled=false;I.castShadow=!D.water;I.receiveShadow=true;g.add(I)}).catch(()=>{});return g}
// Painted shells share geometry within each spread. Preserve local species in Africa.
const shells=new Map()
function decoys(d){
 if(SAV&&!TEX&&DECOYS[d.k].af)return localDecoys(d)
 const g=new THREE.Group(),floating=DECOYS[d.k].water
 g.userData.rock=floating
 const names=d.k==='duck'?['mallard','mallard_hen']:[d.k]
 const model=n=>{
  if(!shells.has(n))shells.set(n,gltf('gear/decoy_'+n+'.glb').catch(e=>{shells.delete(n);throw e}))
  return shells.get(n)
 }
 Promise.all(names.map(model)).then(models=>{
  if(!g.parent)return
  const c=Math.cos(d.r),sn=Math.sin(d.r),list=spread(d.k,d.id)
  for(const [i,asset] of models.entries()){
   const set=list.filter((_,k)=>k%models.length===i),body=asset.scene.getObjectByName('body')
   const batch=new THREE.InstancedMesh(body.geometry.clone(),body.material,set.length)
   const wing=asset.scene.getObjectByName('wings')
   const q=new THREE.Object3D()
   set.forEach((e,k)=>{
    let x,z
    for(let j=0;j<10;j++){
     x=d.x+e.x*c+e.z*sn;z=d.z-e.x*sn+e.z*c
     if(!floating||depthAt(x,z)>.12)break
     e.x*=.8;e.z*=.8
    }
    const y=floating?waterAt(x,z)-waterAt(d.x,d.z):heightAt(x,z)-g.position.y
    q.position.set(e.x,y,e.z);q.rotation.y=e.h;q.scale.setScalar(e.s);q.updateMatrix()
    batch.setMatrixAt(k,q.matrix)
    if(wing){
     const mount=q.clone(),spin=wing.clone();spin.geometry=wing.geometry.clone()
     mount.add(spin);g.add(mount);(g.userData.spinners??=[]).push(spin)
    }
   })
   batch.castShadow=!floating;batch.receiveShadow=true;g.add(batch)
  }
 }).catch(()=>{if(g.parent){const backup=localDecoys(d);backup.position.y=g.position.y;const anchor=new THREE.Group();anchor.position.y=-g.position.y;anchor.add(backup);g.add(anchor)}})
 return g
}
const ghost=k=>{const g=new THREE.Group(),b=[];for(const e of spread(k,7))b.push(new THREE.SphereGeometry({duck:.2,goose:.34,dove:.1}[k],8,6).scale(1.5,.8,.8).rotateY(e.h).translate(e.x,.12,e.z));g.add(mesh(b,mats().ok));return g};
/* ---------- where it all goes */
export class Stands{
 constructor({scene,forest,under,P,toast}){Object.assign(this,{scene,forest,under,P,toast});this.g=new THREE.Group();scene.add(this.g);this.L=[];this.plan=null;this.sync()}
 mine(k){return S.stands.filter(q=>q.map===S.map&&(!k||q.k===k))}
 // put the models where the save says, and tell the animals about the bait
 sync(){const on=[...S.stands.filter(q=>q.map===S.map).map(d=>({d,stand:1})),...S.baits.filter(q=>q.map===S.map).map(d=>({d})),...S.decoys.filter(q=>q.map===S.map).map(d=>({d,dec:1}))],id=q=>(q.stand?'s':q.dec?'d':'b')+q.d.id;for(const o of this.L.slice())if(!on.some(q=>id(q)===id(o))){o.g.removeFromParent();o.g.traverse(m=>m.geometry?.dispose());this.L.splice(this.L.indexOf(o),1)}
  for(const q of on)if(!this.L.some(o=>id(o)===id(q))){q.g=this.build(q.d,q.stand,q.dec);this.g.add(q.g);this.L.push(q)}this.age()}
 build(d,stand,dec){let g;if(dec){g=decoys(d);g.position.set(d.x,Math.max(heightAt(d.x,d.z),waterAt(d.x,d.z)),d.z);g.rotation.y=d.r}else if(stand){g=d.k==='tree'?treeStand(d.tr,d.h):d.k==='tripod'?tripod():blind();g.position.set(d.x,heightAt(d.x,d.z)+(d.k==='tree'?d.h:0),d.z);g.rotation.y=d.r}else{const y=heightAt(d.x,d.z),c=Math.cos(d.r),s=Math.sin(d.r),gy=(x,z)=>heightAt(d.x+x*c+z*s,d.z-x*s+z*c)-y;g=SHAPE[d.k]({id:d.id,gy});g.position.set(d.x,y,d.z);g.rotation.y=d.r}return g}
 // hours a bait has been out, twelve to the hunting day
 age(t=S.time){BAITS.length=0;for(const b of S.baits.slice()){const h=Math.max(0,(S.day-b.day)*12+t-b.t);if(b.left<=0||h>BAIT[b.k].last*12){S.baits.splice(S.baits.indexOf(b),1);continue}if(b.map!==S.map)continue;b.w=clamp(.22+h/(b.k==='salt'?16:7));BAITS.push(b)}}
 tick(t){this.at-=1;if(!(this.at>0)){this.at=90;const n=S.baits.length;this.age(t);if(S.baits.length!==n){this.sync();this.toast('A bait has been cleaned up',2.5);save()}}}
 /* ---- setting up */
 start(k,bait,dec){this.stop();this.plan={k,bait,dec,ok:0,g:null};this.move()}
 stop(){if(this.plan?.g){this.plan.g.removeFromParent()}this.plan=null}
 // where it would go right now, and why not
 spot(){const p=this.P,q=this.plan,fx=-Math.sin(p.yaw),fz=-Math.cos(p.yaw);if(q.k==='tree'){let best=null,bs=9;this.forest.each(p.x+fx*1.6,p.z+fz*1.6,3.4,k=>{const t=this.forest.t,T=TYPES[t[k+5]],s=t[k+3],r=T.r*s,d=Math.hypot(t[k]-p.x,t[k+2]-p.z),c=((t[k]-p.x)*fx+(t[k+2]-p.z)*fz)/(d||1),b=bare(T.n)*s;if(c<.35)return;const why=!bare(T.n)?'Too many limbs on that one':r<.095?'That tree is too thin':r>.42?'That tree is too thick':b<4.4?'The limbs start too low on that one':'';const sc=d-c*1.5+(why?3:0);if(sc<bs){bs=sc;best={x:t[k],z:t[k+2],y:t[k+1],r,b,why}}});if(!best)return{x:p.x+fx*2,z:p.z+fz*2,r:p.yaw,tr:.16,h:4.4,why:'Walk up to a straight tree'};const a=Math.atan2(p.x-best.x,p.z-best.z);return{x:best.x,z:best.z,r:a,tr:best.r*.97,h:Math.min(5.2,best.b-1.05),why:best.why}}
  if(q.dec){const D=DECOYS[q.k],d=D.water?8:5.5,x=p.x+fx*d,z=p.z+fz*d,w=depthAt(x,z),c=Math.cos(p.yaw),s=Math.sin(p.yaw);return{x,z,r:p.yaw,why:D.water?w<.25?'These float. Face some open water':w>6?'Too deep to anchor them':!this.P.boat&&depthAt(p.x+fx*3.2,p.z+fz*3.2)>1.25?'Too deep to wade out from here':'':w>.02?'These go on dry ground':''}}
  const d=q.bait?1.9:q.k==='tripod'?2.9:2.6,x=p.x+fx*d,z=p.z+fz*d,r=q.bait?p.yaw*1.7:p.yaw+Math.PI;let why='';const n=normalAt(x,z);if(!q.bait&&n.y<.93)why='The ground is too steep here';const R=q.bait?.5:q.k==='tripod'?1.4:1.15;this.forest.each(x,z,R+.8,k=>{const t=this.forest.t,m=TYPES[t[k+5]].r*t[k+3];if(Math.hypot(t[k]-x,t[k+2]-z)<R+m){why='A tree is in the way';return false}});if(!why){const w={x,z};this.under.collide(w,R*.8);if(Math.hypot(w.x-x,w.z-z)>.05)why='A rock is in the way'}return{x,z,r,why}}
 common(s){if(this.plan.dec){if(deckAt(s.x,s.z)>-50)return'The dock is in the way';if(S.decoys.some(b=>b.map===S.map&&Math.hypot(b.x-s.x,b.z-s.z)<9))return'You already have decoys here'}else if(deckAt(s.x,s.z)>-50||depthAt(s.x,s.z)>-.12)return'Not in the water';if(Math.abs(s.x)>LIMIT-8||Math.abs(s.z)>LIMIT-8)return'Too close to the posted line';const near=(q,m)=>Math.hypot(q.x-s.x,q.z-s.z)<m;if(near(CABIN,55)||near(LODGE,55)||nearHut(s.x,s.z,45)||near({x:RANGE.x0,z:RANGE.z0},60))return'Too close to camp';if(this.plan.dec)return'';if(this.plan.bait){if(S.baits.some(b=>b.map===S.map&&near(b,40)))return'You already have bait here'}else if(S.stands.some(b=>b.map===S.map&&near(b,8)))return'You already have a stand here';return''}
 move(){const q=this.plan;if(!q)return;const s=this.spot(),why=s.why||this.common(s),key=[s.x.toFixed(1),s.z.toFixed(1),(s.r||0).toFixed(1),(s.h||0).toFixed(1),(s.tr||0).toFixed(2)].join();if(!q.g||q.k==='tree'&&q.tk!==(s.tr+','+s.h)){q.g?.removeFromParent();q.tk=s.tr+','+s.h;q.g=q.dec?ghost(q.k):q.bait?SHAPE[q.k]({id:7,gy:()=>0}):q.k==='tree'?treeStand(s.tr,s.h):q.k==='tripod'?tripod():blind();q.g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=false});this.scene.add(q.g);q.was=null}
  q.s=s;q.why=why;if(key!==q.key){q.key=key;q.g.position.set(s.x,Math.max(heightAt(s.x,s.z),q.dec?waterAt(s.x,s.z):-99)+(q.k==='tree'?s.h:.02),s.z);q.g.rotation.y=s.r}const ok=!why;if(q.was!==ok){q.was=ok;const m=ok?mats().ok:mats().no;q.g.traverse(o=>{if(o.isMesh)o.material=m})}q.ok=ok}
 // done: it is in the ground
 set(time){const q=this.plan;if(!q?.ok)return null;const s=q.s,id=Date.now()%1e9,d=q.dec?{id,k:q.k,map:S.map,x:s.x,z:s.z,r:s.r}:q.bait?{id,k:q.k,map:S.map,x:s.x,z:s.z,r:s.r,day:S.day,t:time,left:1,w:.22}:{id,k:q.k,map:S.map,x:s.x,z:s.z,r:s.r,tr:s.tr,h:q.k==='tree'?s.h:STANDS[q.k].h};(q.dec?S.decoys:q.bait?S.baits:S.stands).push(d);this.stop();this.sync();save(1);return d}
 take(d){S.stands.splice(S.stands.indexOf(d),1);S.gear.stand[d.k]=(S.gear.stand[d.k]||0)+1;this.sync();save(1)}
 gather(d){S.decoys.splice(S.decoys.indexOf(d),1);S.gear.decoy[d.k]=(S.gear.decoy[d.k]||0)+1;this.sync();save(1)}
 spreads(p,m){let g=null,gd=m;for(const o of this.L)if(o.dec){const r=Math.hypot(o.d.x-p.x,o.d.z-p.z);if(r<gd){gd=r;g=o.d}}return g}
 // the chop on the water
 rock(t){for(const o of this.L)if(o.dec&&o.g.userData.spinners)o.g.userData.spinners.forEach((w,i)=>w.rotation.z=t*22+i);for(const o of this.L)if(o.dec&&o.g.userData.rock)o.g.position.y=Math.max(heightAt(o.d.x,o.d.z),waterAt(o.d.x,o.d.z))+Math.sin(t*1.5)*.008}
 // the nearest one in reach, or the bait under your nose
 near(p,m=2.6){let g=null,gd=m;for(const o of this.L)if(o.stand){const d=o.d,r=Math.hypot(d.x-p.x,d.z-p.z)-(d.k==='tree'?d.tr:.6);if(r<gd){gd=r;g=d}}return g}
 // Sitting in one. eye = height of your eyes over its floor, standing and seated
 enter(d){const P=this.P,c=Math.cos(d.r),s=Math.sin(d.r),f=d.k==='tree'?d.tr+.40:d.k==='tripod'?.02:-.12,g0=P.gy??heightAt(P.x,P.z),x0=P.x,z0=P.z,x=d.x+s*f,z=d.z+c*f,y=heightAt(d.x,d.z)+(d.k==='tree'?d.h+.02:d.k==='tripod'?d.h+.02:0),T=d.k==='blind'?.7:.6+(y-g0)*.42;let t=0;const pp={k:d.k,d,up:0,eye:d.k==='blind'?[1.42,1.17]:[1.66,1.20],step(dt,P){t=Math.min(1,t+dt/T);const e=smooth(0,1,t),q=d.k==='blind'?e:smooth(0,.16,t);if(t<1){P.x=d.k==='blind'?x0+(x-x0)*q:x0+(d.x+s*(f+.35)-x0)*q*(1-smooth(.9,1,t))+(x-x0)*smooth(.9,1,t);P.z=d.k==='blind'?z0+(z-z0)*q:z0+(d.z+c*(f+.35)-z0)*q*(1-smooth(.9,1,t))+(z-z0)*smooth(.9,1,t);P.noise=Math.max(P.noise,20)}else{P.x=x;P.z=z;pp.up=1}return g0+(y-g0)*smooth(.10,.95,t)}};P.perch=pp;P.sprint=false;P.stance(1);P.yaw=d.r+Math.PI;P.pitch=d.k==='blind'?0:-.12;return T}
 leave(){const P=this.P,d=P.perch?.d;if(!d)return;const s=Math.sin(d.r),c=Math.cos(d.r),o=d.k==='blind'?-1.75:d.k==='tree'?d.tr+1.15:-1.9;P.perch=null;P.x=d.x+s*o;P.z=d.z+c*o;P.gy=heightAt(P.x,P.z);P.stance(0)}
 // you cannot walk through your own blind, or a tripod's legs
 solid(q){for(const o of this.L){if(!o.stand||o.d.k==='tree')continue;const d=o.d,dx=q.x-d.x,dz=q.z-d.z;if(Math.abs(dx)>2||Math.abs(dz)>2)continue;const R=d.k==='blind'?1.22:.55,c=Math.cos(d.r),s=Math.sin(d.r),u=dx*c-dz*s,v=dx*s+dz*c;if(d.k==='blind'){if(Math.abs(u)<R&&Math.abs(v)<R){const pu=R-Math.abs(u),pv=R-Math.abs(v);let a=u,b=v;if(pu<pv)a=Math.sign(u||1)*R;else b=Math.sign(v||1)*R;q.x=d.x+a*c+b*s;q.z=d.z-a*s+b*c}}else{const l=Math.hypot(dx,dz);if(l<R&&l>1e-4){q.x=d.x+dx/l*R;q.z=d.z+dz/l*R}}}}
 pins(){return this.L.map(o=>({x:o.d.x,z:o.d.z,n:o.dec?DECOYS[o.d.k].n.replace(/,.*/,''):o.stand?STANDS[o.d.k].n.replace(/,.*/,''):BAIT[o.d.k].n.replace(/,.*/,''),t:o.stand||o.dec?'stand':'bait',s:1}))}
}
