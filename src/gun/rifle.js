// Assembles a rifle: parts, optic, rings, sight geometry and moving-part animation.
import * as THREE from 'three';
import {gltf,BASE} from '../core/assets.js';
import {gunMaterial,markDecal,loadGunTex} from './gunmat.js';
import {byId,OPTICS,CART} from '../sim/data.js';
const cache=new Map;const load=n=>{if(!cache.has(n))cache.set(n,Promise.all([gltf(`guns/${n}.glb`),fetch(BASE+`guns/${n}.json`).then(r=>r.json())]).then(([g,m])=>({g:g.scene,m})));return cache.get(n)};
const MARK={m94:[-.150,-.0445,-.012,-.030],m1895:[-.170,-.044,-.02,-.030],ar556:[-.205,-.043,-.118,-.026],blk:[-.205,-.043,-.118,-.026],grendel:[-.205,-.043,-.118,-.026],r870:[-.150,-.0445,-.012,-.030]};
export async function buildRifle(r,opticId,env){await loadGunTex();const {g,m}=await load(r.id),root=new THREE.Group(),parts={};root.userData={meta:m,parts,rifle:r};const cart=CART[r.c].n;
 const dec=r.id==='mosin'?null:markDecal([cart.replace('Winchester','WIN').replace('Remington','REM').replace('Long Rifle','LONG RIFLE').replace('12 gauge','12 GA 3 IN.').toUpperCase()],MARK[r.id]||[.030,-.0048,.150,.0052]);
 if(r.id==='mosin')mosin(g,root,parts,env);else g.children.slice().forEach(o=>{const c=o.clone(true);c.traverse(q=>{if(q.isMesh){q.material=gunMaterial(q.material.name,env,dec);q.castShadow=false;q.frustumCulled=false}});parts[c.name]=c;c.userData.p=c.position.clone();root.add(c)});
 const P=m.pts,O=byId(OPTICS,opticId);root.userData.optic=O;
 if(O&&O.ret!=='iron'){const s=await load(O.id),grp=new THREE.Group();s.g.children.forEach(o=>{const c=o.clone(true);c.traverse(q=>{if(q.isMesh){q.material=gunMaterial(q.material.name,env);q.frustumCulled=false}});grp.add(c)});const t=s.m.tube,rn=t<.014?'ring1':t<.016?'ring30':'ring34',R=await load(rn);const low=P.scope;const railY=P.railtop?P.railtop[1]:null;const y=railY?railY+t+.018:low[1]+(t-.0127)+(O.obj>46?.006:O.obj>42?.003:0);
  for(const x of r.act==='pump'?[-.02,.05]:r.act==='semi'?[-.034,.040]:r.id==='m1895'?[-.04,.045]:[-.062,.066]){const q=R.g.clone(true);q.traverse(k=>{if(k.isMesh){k.material=gunMaterial(k.material.name,env);k.frustumCulled=false}});q.position.x=x;grp.add(q);const post=new THREE.Mesh(new THREE.BoxGeometry(.015,.012,.011),gunMaterial('scope',env));post.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(72).fill(.8),3));post.position.set(x,-t-.0072,0);grp.add(post);if(railY){const p2=post.clone();p2.scale.set(1.2,1.4,1.7);p2.position.y=-t-.013;grp.add(p2)}}
  grp.position.set(low[0]+.01,y,0);root.add(grp);parts.optic=grp;root.userData.sightY=y;root.userData.eye=[low[0]+.01+s.m.pts.rear[0],y];if(parts.sight&&r.act!=='lever'&&r.id!=='cz550'&&r.id!=='guide'&&r.id!=='r870')parts.sight.visible=false}
 else{root.userData.sightY=(P.rear||P.scope)[1];root.userData.eye=[(P.rear||[-.18])[0],(P.rear||P.scope)[1]];if(P.rear){root.userData.tilt=Math.atan2(P.front[1]-P.rear[1],P.front[0]-P.rear[0])}}
 return root}
function mosin(g,root,parts,env){const w=new THREE.Group();g.updateMatrixWorld(true);const all=[];g.traverse(o=>{if(o.isMesh)all.push(o)});for(const o of all){const n=o.parent.name+' '+o.name;const c=new THREE.Mesh(o.geometry,o.material);c.material=o.material.clone();c.material.envMap=env;c.material.envMapIntensity=.8;c.material.color.setRGB(.42,.36,.33);c.frustumCulled=false;o.matrixWorld.decompose(c.position,c.quaternion,c.scale);const k=/_bolt_[ab]/.test(n)?'bolt':/_trigger/.test(n)?'trigger':/bullet/.test(n)?'round':'body';(parts[k]??=(()=>{const q=new THREE.Group();q.name=k;q.userData.p=q.position.clone();root.add(q);return q})()).add(c)}if(parts.round)parts.round.visible=false}
// t 0..1 through a full cycle. Bolt: lift, back, forward, close. Lever: open, close. Semi: snap.
export function cycle(root,t,act){const p=root.userData.parts,m=root.userData.meta.pts,tr=(m.bolt_travel||[-.1])[0];const e=x=>x*x*(3-2*x),cl=x=>Math.min(1,Math.max(0,x));
 if(act==='bolt'){const lift=e(cl(t/.16))*(1-e(cl((t-.82)/.18))),back=e(cl((t-.16)/.26))*(1-e(cl((t-.50)/.32)));if(p.bolt){p.bolt.rotation.x=-lift*1.22*(root.userData.rifle.id==='mosin'?1.25:1);p.bolt.position.x=p.bolt.userData.p.x+tr*back}return{lift,back}}
 if(act==='lever'){const o=e(cl(t/.42))*(1-e(cl((t-.52)/.42)));if(p.lever)p.lever.rotation.z=o*1.05;if(p.bolt)p.bolt.position.x=p.bolt.userData.p.x+tr*o;if(p.hammer)p.hammer.rotation.z=t<.05?0:.75*e(cl(t/.3));return{lift:o,back:o}}
 if(act==='pump'){const o=e(cl((t-.10)/.30))*(1-e(cl((t-.50)/.38)));if(p.pump)p.pump.position.x=p.pump.userData.p.x-.078*o;if(p.bolt)p.bolt.position.x=p.bolt.userData.p.x+tr*o;return{lift:0,back:o}}
 const o=t<.35?e(t/.35):1-e((t-.35)/.65);if(p.bolt)p.bolt.position.x=p.bolt.userData.p.x+tr*o;return{lift:0,back:o}}
export const preload=load;

// Gloved hands seated on this rifle's grip and fore-end
export async function addHands(root,env){const r=root.userData.rifle,P=root.userData.meta.pts,ar=r.act==='semi';const R=await load(ar?'hr_ar':r.id==='m94'?'hr_straight':'hr_sporter'),L=await load(ar?'hl_ar':'hl_wood');const mk=(s,n)=>{const g=new THREE.Group();g.name=n;s.g.children.forEach(o=>{const c=o.clone(true);c.traverse(q=>{if(q.isMesh){q.material=gunMaterial(q.material.name,env);q.frustumCulled=false}});g.add(c)});root.add(g);return g};const T=P.trigger||[-.170,-.062,0],GL=P.gripL||[.13,-.034,0];
 const hr=mk(R,'handR'),hl=mk(L,'handL');hr.position.set(...T);hl.position.set(...GL);if(r.id==='mosin'){hr.position.set(-.163,-.062,0);hl.position.set(.20,-.040,0)}hr.userData.p=hr.position.clone();hl.userData.p=hl.position.clone();root.userData.hands={r:hr,l:hl};return root.userData.hands}
