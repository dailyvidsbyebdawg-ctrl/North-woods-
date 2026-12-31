// Assembles a rifle: parts, optic, rings, sight geometry and moving-part animation.
import * as THREE from 'three';
import {gltf,BASE} from '../core/assets.js';
import {gunMaterial,markDecal,loadGunTex} from './gunmat.js';
import {byId,OPTICS,CART} from '../sim/data.js';
import {dress} from './parts.js';
let META=null;const cache=new Map;const load=n=>{if(!cache.has(n))cache.set(n,Promise.all([gltf(`guns/${n}.glb`),(META??=fetch(BASE+'guns/guns.json').then(r=>r.json()).catch(e=>{META=null;throw e})).then(m=>m[n])]).then(([g,m])=>({g:g.scene,m})));return cache.get(n)};
const MARK={m94:[-.150,-.0445,-.012,-.030],m1895:[-.170,-.044,-.02,-.030],ar556:[-.205,-.043,-.118,-.026],blk:[-.205,-.043,-.118,-.026],grendel:[-.205,-.043,-.118,-.026],r870:[-.150,-.0445,-.012,-.030]};
// Fully painted guns bring their own surfaces; they only need the room's light
const real=(m,env)=>{const k=m.userData.fine;if(k&&k.envMap===env)return k;const n=m.clone();n.name='fine';n.envMap=env;n.envMapIntensity=1.05;if(n.map)n.map.anisotropy=8;// painted bluing reads as bare steel under open sky, so dark metal is taken deeper. Bright parts and wood stay as painted
 n.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb*=mix(1.,.36,smoothstep(.5,.85,metalnessFactor)*(1.-smoothstep(.16,.34,l)));float wd=1.-smoothstep(.2,.6,metalnessFactor);roughnessFactor=max(roughnessFactor,.60*wd);diffuseColor.rgb*=mix(1.,.80,wd);}')};n.customProgramCacheKey=()=>'painted';m.userData={...m.userData,fine:n};return n};
// Old top-eject lever guns throw the empty straight up, so a scope has to sit beside the opening
const TOP={m94:{z:-.029,at:[-.090,-.012]}};
export async function buildRifle(r,opticId,env){await loadGunTex();const {g,m}=await load(r.id),root=new THREE.Group(),parts={};root.userData={meta:m,parts,rifle:r};const cart=CART[r.c].n;
 const dec=r.id==='mosin'?null:markDecal([cart.replace('Winchester','WIN').replace('Remington','REM').replace('Long Rifle','LONG RIFLE').replace('12 gauge','12 GA 3 IN.').toUpperCase()],MARK[r.id]||[.030,-.0048,.150,.0052]);
 if(r.id==='mosin')mosin(g,root,parts,env);else g.children.slice().forEach(o=>{const c=o.clone(true);c.traverse(q=>{if(q.isMesh){q.material=q.material.map?real(q.material,env):gunMaterial(q.material.name,env,dec);q.castShadow=false;q.frustumCulled=false}});parts[c.name]=c;c.userData.p=c.position.clone();root.add(c)});
 dress(root,parts,r,env);const P=root.userData.meta.pts,O=byId(OPTICS,opticId);root.userData.optic=O;
 if(O&&O.ret!=='iron'){if(parts.sight&&r.act!=='lever'&&r.id!=='cz550'&&r.id!=='guide'&&r.id!=='r870')parts.sight.visible=false;
  const sc=await load(O.id),grp=new THREE.Group(),low=P.scope,t=sc.m.tube;sc.g.children.forEach(o=>{const c=o.clone(true);c.traverse(q=>{if(q.isMesh){q.material=gunMaterial(q.material.name,env);q.frustumCulled=false}});grp.add(c)});const R=await load(t<.014?'ring1':t<.016?'ring30':'ring34');
  // Measure the steel under each ring, then sit the scope as low as the bell allows and cut a base to fill exactly what is left
  const xs=r.act==='pump'?[-.02,.05]:r.act==='semi'?[-.034,.040]:r.id==='m1895'?[-.04,.045]:[-.062,.066],ox=low[0]+.01,S=surface(root,parts),rb=new THREE.Box3().setFromObject(R.g),drop=Math.min(-rb.min.y,t+.0075),bell=O.obj/2000+.0035,end=sc.m.pts.front?.[0]??(new THREE.Box3().setFromObject(sc.g).max.x);
  const at=xs.map(x=>S.top(ox+x-.007,ox+x+.007));let y=Math.max(...at)+drop+(r.act==='semi'?.016:.0055);y=Math.max(y,S.top(ox+end-.060,ox+end-.002)+bell+.0025);
  xs.forEach((x,k)=>{const q=R.g.clone(true);q.traverse(o=>{if(o.isMesh){o.material=gunMaterial(o.material.name,env);o.frustumCulled=false}});q.position.x=x;grp.add(q);if(r.id!=='mosin'&&!TOP[r.id])grp.add(base(x,at[k]-y-.0025,-drop+.0012,r.act==='semi'?.020:.017,env))});
  const tp=TOP[r.id];if(tp){y=.0165+t+.0075;y=Math.max(y,.0135+bell*.62);grp.add(offsetMount(xs,y,ox,drop,tp,env));root.userData.eyeZ=tp.z}
  if(r.id==='mosin')grp.add(sideMount(xs,at,y,ox,drop,S,env));
  grp.position.set(ox,y,tp?tp.z:0);root.add(grp);parts.optic=grp;root.userData.sightY=y;root.userData.eye=[ox+sc.m.pts.rear[0],y]}
 else{root.userData.sightY=(P.rear||P.scope)[1];root.userData.eye=[(P.rear||[-.18])[0],(P.rear||P.scope)[1]];if(P.rear){root.userData.tilt=Math.atan2(P.front[1]-P.rear[1],P.front[0]-P.rear[0])}}
 return root}
// Highest point of the rifle over a stretch of its length, and how wide it is at a given height. The bolt, sights and hammer do not count
function surface(root,parts){root.updateMatrixWorld(true);const skip=new Set(['bolt','trigger','round','hammer','lever','sight','pump','sight_rear','sight_front']),V=[],a=new THREE.Vector3;for(const k in parts){if(skip.has(k)&&!(k==='sight'&&parts[k].visible))continue;parts[k].traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,I=o.geometry.index;const tri=I?I.count:p.count;for(let i=0;i<tri;i+=3){const q=[];for(let j=0;j<3;j++){a.fromBufferAttribute(p,I?I.getX(i+j):i+j).applyMatrix4(o.matrixWorld);q.push(a.x,a.y,a.z)}if(q[1]>-.03||q[4]>-.03||q[7]>-.03)V.push(q)}})}
 // sample points spread over every triangle near the line of the bore
 const probe=(x0,x1,f)=>{for(const q of V){const lo=Math.min(q[0],q[3],q[6]),hi=Math.max(q[0],q[3],q[6]);if(hi<x0||lo>x1)continue;for(let u=0;u<=6;u++)for(let v=0;v<=6-u;v++){const A=u/6,B=v/6,C=1-A-B,x=q[0]*A+q[3]*B+q[6]*C;if(x<x0||x>x1)continue;f(x,q[1]*A+q[4]*B+q[7]*C,q[2]*A+q[5]*B+q[8]*C)}}};
 return{top:(x0,x1)=>{let m=-1;probe(x0,x1,(x,y,z)=>{if(Math.abs(z)<.0065&&y>m)m=y});return m},left:(x0,x1,y0,y1)=>{let m=0;probe(x0,x1,(x,y,z)=>{if(y>y0&&y<y1&&z<m)m=z});return m}}}
const steel=(g,env)=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.8),3));const m=new THREE.Mesh(g,gunMaterial('scope',env));m.frustumCulled=false;return m};
const screw=(x,y,z,rx,env)=>{const m=steel(new THREE.CylinderGeometry(.0028,.0028,.0016,14),env);m.position.set(x,y,z);m.rotation.x=rx;return m};
// profile across the rifle (z,y), run along it
const run=(pts,len,x,env)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(-p[0],p[1])).reverse()),g=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:true,bevelSize:.0004,bevelThickness:.0004,bevelSegments:1});g.translate(0,0,-len/2);g.rotateY(Math.PI/2);const m=steel(g,env);m.position.x=x;return m};
// A dovetail base: wide foot on the receiver, narrow neck, flared top that the ring clamps
function base(x,y0,y1,w,env){const g=new THREE.Group(),h=y1-y0,W=w/2;g.add(run([[-W,y0],[W,y0],[W*.92,y0+h*.55],[W*.74,y1-.0030],[W*.88,y1-.0014],[W*.88,y1],[-W*.88,y1],[-W*.88,y1-.0014],[-W*.74,y1-.0030],[-W*.92,y0+h*.55]],.024,x,env));return g}
// Mosin sniper pattern: a plate screwed to the left of the receiver, an arm over the top, and one rail that carries both rings
function sideMount(xs,at,y,ox,drop,S,env){const g=new THREE.Group(),y1=-drop+.0012,y0=y1-.0062,L=xs[1]-xs[0],xm=(xs[0]+xs[1])/2,px=xm-.004,PL=.070,zl=S.left(ox+px-PL/2,ox+px+PL/2,-.012,.008),pt=.0042,zo=zl-pt;g.add(run([[-.0078,y0],[.0078,y0],[.0062,y1-.0026],[.0078,y1-.0012],[.0078,y1],[-.0078,y1],[-.0078,y1-.0012],[-.0062,y1-.0026]],L+.030,xm,env));
 const b0=-.013-y,b1=.009-y;g.add(run([[zo,b0],[zl+.0015,b0],[zl+.0015,b1],[zo,b1]],PL,px,env));g.add(run([[zo,b1-.006],[zo+pt+.0006,b1-.006],[zo+pt+.0006,y0-.006],[-.0074,y0+.0012],[-.0074,y1-.0006],[-.0094,y1-.0006],[zo,y0-.0045]],.040,px,env));
 // feet that bear on the receiver bridge and ring
 xs.forEach((x,k)=>{const f=at[k]-y-.002;if(y0-f>.0008)g.add(run([[-.0062,f],[.0062,f],[.0056,y0+.001],[-.0056,y0+.001]],.016,x,env))});for(const d of[-.024,0,.024])g.add(screw(px+d,(b0+b1)/2+.0005,zo-.0006,Math.PI/2,env));return g}
// A plate screwed to the left of the receiver with one rail on it. Everything stays clear of the open top
function offsetMount(xs,y,ox,drop,tp,env){const g=new THREE.Group(),y1=-drop+.0012,y0=y1-.0070,L=xs[1]-xs[0],xm=(xs[0]+xs[1])/2,zf=-.0162-tp.z,a=tp.at[0]-ox,b=tp.at[1]-ox,px=(a+b)/2,PL=b-a,lo=-.008-y,hi=.0125-y;
 g.add(run([[-.0078,y0],[.0078,y0],[.0062,y1-.0026],[.0078,y1-.0012],[.0078,y1],[-.0078,y1],[-.0078,y1-.0012],[-.0062,y1-.0026]],L+.030,xm,env));g.add(run([[zf-.0045,lo],[zf+.0004,lo],[zf+.0004,hi],[zf-.0045,hi]],PL,px,env));
 g.add(run([[zf-.0045,hi-.009],[zf-.0002,hi-.002],[.0074,y0+.0008],[-.0066,y0+.0008],[-.0050,y0-.0030]],PL*.82,px,env));for(const d of[-.40,0,.40])g.add(screw(px+d*PL,(lo+hi)/2-.003,zf-.0052,Math.PI/2,env));return g}
function mosin(g,root,parts,env){const w=new THREE.Group();g.updateMatrixWorld(true);const all=[];g.traverse(o=>{if(o.isMesh)all.push(o)});for(const o of all){const n=o.parent.name+' '+o.name;const c=new THREE.Mesh(o.geometry,o.material);c.material=o.material.clone();c.material.envMap=env;c.material.envMapIntensity=.8;c.material.color.setRGB(.42,.36,.33);c.frustumCulled=false;o.matrixWorld.decompose(c.position,c.quaternion,c.scale);const k=/_bolt_[ab]/.test(n)?'bolt':/_trigger/.test(n)?'trigger':/bullet/.test(n)?'round':'body';(parts[k]??=(()=>{const q=new THREE.Group();q.name=k;q.userData.p=q.position.clone();root.add(q);return q})()).add(c)}if(parts.round)parts.round.visible=false}
// t 0..1 through a full cycle. Bolt: lift, back, forward, close. Lever: open, close. Semi: snap.
export function cycle(root,t,act){const p=root.userData.parts,m=root.userData.meta.pts,tr=(m.bolt_travel||[-.1])[0];const e=x=>x*x*(3-2*x),cl=x=>Math.min(1,Math.max(0,x));
 if(act==='bolt'){const lift=e(cl(t/.16))*(1-e(cl((t-.82)/.18))),back=e(cl((t-.16)/.26))*(1-e(cl((t-.50)/.32)));if(p.bolt){p.bolt.rotation.x=-lift*1.22*(root.userData.rifle.id==='mosin'?(p.optic?.56:1.25):1);p.bolt.position.x=p.bolt.userData.p.x+tr*back}return{lift,back}}
 if(act==='lever'){const o=e(cl(t/.42))*(1-e(cl((t-.52)/.42)));if(p.lever)p.lever.rotation.z=o*1.05;if(p.bolt)p.bolt.position.x=p.bolt.userData.p.x+tr*o;if(p.hammer)p.hammer.rotation.z=t<.05?0:.75*e(cl(t/.3));return{lift:o,back:o}}
 if(act==='pump'){const o=e(cl((t-.10)/.30))*(1-e(cl((t-.50)/.38)));if(p.pump)p.pump.position.x=p.pump.userData.p.x-.078*o;if(p.bolt)p.bolt.position.x=p.bolt.userData.p.x+tr*o;return{lift:0,back:o}}
 const o=t<.35?e(t/.35):1-e((t-.35)/.65);if(p.bolt)p.bolt.position.x=p.bolt.userData.p.x+tr*o;return{lift:0,back:o}}
export const preload=load;

// Gloved hands seated on this rifle's grip and fore-end
export async function addHands(root,env){const r=root.userData.rifle,P=root.userData.meta.pts,ar=r.act==='semi';const R=await load(ar?'hr_ar':r.id==='m94'?'hr_straight':'hr_sporter'),L=await load(ar?'hl_ar':'hl_wood');const mk=(s,n)=>{const g=new THREE.Group();g.name=n;s.g.children.forEach(o=>{const c=o.clone(true);c.traverse(q=>{if(q.isMesh){q.material=gunMaterial(q.material.name,env);q.frustumCulled=false}});g.add(c)});root.add(g);return g};const T=P.trigger||[-.170,-.062,0],GL=P.gripL||[.13,-.034,0];
 const hr=mk(R,'handR'),hl=mk(L,'handL');hr.position.set(...T);hl.position.set(...GL);if(r.id==='mosin'){hr.position.set(-.163,-.062,0);hl.position.set(.20,-.040,0)}hr.userData.p=hr.position.clone();hl.userData.p=hl.position.clone();root.userData.hands={r:hr,l:hl};return root.userData.hands}
