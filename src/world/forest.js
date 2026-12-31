// Trees: generated meshes with scanned bark and foliage, near/mid/impostor detail, trunk collision.
import * as THREE from 'three';
import {clamp,lerp,smooth,rng,hash2,noise2,fbm,TAU} from '../core/util.js';
import {patch,DAPPLE,shadeSun,VPARS,NOISE,E} from '../core/env.js';
import {SAV,heightAt,coverAt,HALF,CABIN,rawH,LAKE,RIVER,LIMIT} from './terrain.js';
const V=THREE.Vector3;
// atlas rects [u0,v0,u1,v1] with stem at bottom centre (v0)
const px=(x0,y0,x1,y1)=>[x0/2048,1-y1/2048,x1/2048,1-y0/2048],pv=(x0,y0,x1,y1)=>px(x0*1.4629,y0*1.4629,x1*1.4629,y1*1.4629);
export const AT={firA:pv(212,278,452,546),firB:pv(443,314,672,584),firC:pv(130,30,300,220),firD:pv(456,26,658,260),
 pineA:px(1100,0,1460,508),pineB:px(1600,0,1990,508),birch:px(1026,514,1534,1022),maple:px(1538,514,2046,1022),mapley:px(1026,1026,1534,1534),beech:px(1538,1026,2046,1534),oak:px(1026,1538,1534,2046),litter:px(1538,1538,2046,2046),bare:px(2,1026,510,1534),sparse:px(514,1026,1022,1534),grass:px(2,1538,510,2046),grass2:px(514,1538,1022,2046)};
class B{ // geometry builder: d = ao, wind, layer(<0 = foliage)
 constructor(){this.p=[];this.n=[];this.u=[];this.d=[];this.i=[]}
 vert(p,n,u,v,ao,w,l){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.u.push(u,v);this.d.push(ao,w,l);return this.p.length/3-1}
 tube(pts,rad,layer,seg,uv=1,wind=0){let prev=-1;const up=new V(0,1,0),a=new V,b=new V,t=new V;let L=0;pts.forEach((q,k)=>{t.subVectors(pts[Math.min(k+1,pts.length-1)],pts[Math.max(0,k-1)]).normalize();a.crossVectors(t,Math.abs(t.y)>.9?new V(1,0,0):up).normalize();b.crossVectors(t,a);if(k)L+=q.distanceTo(pts[k-1]);const s=this.p.length/3;for(let j=0;j<=seg;j++){const an=j/seg*TAU,n=a.clone().multiplyScalar(Math.cos(an)).addScaledVector(b,Math.sin(an));this.vert(q.clone().addScaledVector(n,rad[k]),n,j/seg*uv,L*.42,lerp(.72,1,clamp(q.y/3)),wind*k/pts.length,layer)}
  if(prev>=0)for(let j=0;j<seg;j++)this.i.push(prev+j,prev+j+1,s+j,s+j,prev+j+1,s+j+1);prev=s})}
 // foliage card from base along dir, folded down the middle so it catches light on both halves
 card(base,dir,len,w,rect,nc,ao,wind,roll=0,fold=.25,droop=0){const [u0,v0,u1,v1]=rect,d=dir.clone().normalize(),s=new V().crossVectors(d,Math.abs(d.y)>.97?new V(1,0,0):new V(0,1,0)).normalize().applyAxisAngle(d,roll),up=new V().crossVectors(s,d);
  const id=[];for(let k=0;k<2;k++)for(let j=0;j<3;j++){const q=base.clone().addScaledVector(d,len*k).addScaledVector(s,(j-1)*w*.5).addScaledVector(up,(j===1?fold*w*.5:0));q.y-=k*droop*len;const n=q.clone().sub(nc).normalize().lerp(up.y<0?up.clone().negate():up,.35).normalize();id.push(this.vert(q,n,lerp(u0,u1,j/2),k?v1:v0,ao*(k?1:.8),wind*(.4+.6*k),-1))}
  this.i.push(id[0],id[1],id[3],id[3],id[1],id[4],id[1],id[2],id[4],id[4],id[2],id[5])}
 done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('aD',new THREE.Float32BufferAttribute(this.d,3));g.setIndex(this.i);g.computeBoundingSphere();return g}}
function conifer(seed,{h,r,base=.06,rows=26,per=6,rects,bark,trunk,dead=0,droopLow=.45,q=1,card=1.05,wide=.9,plate=0}){const R=rng(seed),b=new B;const pts=[],rad=[];const bx=(R()-.5)*.5,bz=(R()-.5)*.5;const nT=q>.6?9:4;for(let k=0;k<=nT;k++){const t=k/nT;pts.push(new V(bx*t*t,h*t*.98-(k?0:.5),bz*t*t));rad.push(trunk*(1-t)*(k?1:1.35)+.012)}b.tube(pts,rad,bark,q>.6?9:5,2);
 const N=Math.round(rows*(q>.6?1:.55));for(let k=0;k<N;k++){const t=k/N,y=lerp(h*base,h*.985,Math.pow(t,.92)),f=(y/h-base)/(1-base);let len=r*(plate?Math.sin(Math.PI*clamp(.22+f*.8))*(.65+.6*R()):Math.pow(1-f,.82)*(.72+.42*R())*(f<.08?.75:1))+.22;const m=Math.max(3,Math.round(per*(q>.6?1:.65)*(1-f*.35))),off=R()*TAU;
  for(let j=0;j<m;j++){const a=off+(j+.5*R())/m*TAU,l=len*(.8+.35*R()),pitch=plate?lerp(.05,.5,f):lerp(-droopLow,.75,Math.pow(f,1.4))+(R()-.5)*.2,dir=new V(Math.cos(a)*Math.cos(pitch),Math.sin(pitch),Math.sin(a)*Math.cos(pitch)),o=new V(bx*(y/h)**2,y,bz*(y/h)**2);
   const nc=new V(0,y-l*.55,0);
   if(q>.6&&l>1.2&&(plate||f<.5)){const e=o.clone().addScaledVector(dir,l*.8);b.tube([o,o.clone().lerp(e,.5).add(new V(0,.05,0)),e],[.022+l*.007,.016,.006],bark,3,1,.3)}
   const cs=card*(q>.6?1:1.55),n=Math.max(1,Math.round(l/cs*1.35*(q>.6?1:.8)));for(let c=0;c<n;c++){const s=n>1?c/(n-1):0,at=lerp(plate?l*.38:l*.12,Math.max(.05,l-cs*.82),s);const cl=Math.min(cs*(.85+.3*R()),l+.35),side=n>1&&c<n-1?(c%2?1:-1)*(.35+.4*R()):0;const d2=dir.clone().applyAxisAngle(new V(0,1,0),side);if(plate)d2.y+=.35;b.card(o.clone().addScaledVector(dir,at).add(new V(0,(R()-.5)*.1,0)),d2,cl,cl*wide,rects[R()*rects.length|0],nc,lerp(.42,1,clamp(at/len*1.1+.12))*lerp(.72,1,f),.25+.75*(at/len),(R()-.5)*.7,-.3,plate?0:.16);
     if(plate&&q>.6)b.card(o.clone().addScaledVector(dir,at),d2.clone().applyAxisAngle(new V(0,1,0),side?-side*1.7:.7),cl*.9,cl*wide*.9,rects[R()*rects.length|0],nc,.8,.8,(R()-.5)*1.2,-.3,0)}}}
 b.card(new V(bx,h*.94,bz),new V(0,1,0),h*.06+.35,.45,rects[0],new V(0,h*.9,0),1,1,0,.1);
 if(dead&&q>.6)for(let k=0;k<dead;k++){const y=lerp(1.2,h*base+.8,R()),a=R()*TAU,l=.5+R()*1.3,o=new V(0,y,0);b.tube([o,new V(Math.cos(a)*l*.6,y-.05-l*.06,Math.sin(a)*l*.6),new V(Math.cos(a)*l,y-l*.2,Math.sin(a)*l)],[.018,.012,.003],bark,3,1)}
 return b.done()}
function hardwood(seed,{h,crown=.42,r,bark,trunk,rect,cards=120,size=1.7,q=1,low=0,lean=.4,stems=1,sparse=0,flat=.9}){const R=rng(seed),b=new B,tips=[];const cc=new V(0,h*(crown+(1-crown)*.45),0);
 const grow=(o,d,L,w,dep)=>{const n=dep?3:q>.6?6:4,pts=[o.clone()],rad=[w];let p=o.clone(),v=d.clone();for(let i=1;i<=n;i++){v.x+=(R()-.5)*(dep?.34:.10);v.z+=(R()-.5)*(dep?.34:.10);v.y+=dep?.10:.03;v.normalize();p=p.clone().addScaledVector(v,L/n);pts.push(p);rad.push(Math.max(.006,w*(1-i/n*(dep?.72:.62))));if(dep<2&&i>(dep?0:n*.5)){const m=dep?2:3;for(let c=0;c<m;c++){const a=R()*TAU,u=v.clone().add(new V(Math.cos(a),.35-low*.4,Math.sin(a)).multiplyScalar(dep?.95:.78)).normalize();grow(p,u,L*(dep?.62:.50)*(.7+.5*R()),rad[i]*.62,dep+1)}}if(dep&&i>1)tips.push([p,v.clone()])}
  if(!dep){pts[0].y-=.5;rad[0]*=1.4}if(q>.6||dep<2)b.tube(pts,rad,bark,dep?(q>.6?4:3):(q>.6?9:5),dep?1:2,dep?.25:0);if(!dep)tips.push([p,v.clone()])};
 for(let s=0;s<stems;s++){const a=R()*TAU;grow(new V(stems>1?Math.cos(a)*.3:0,0,stems>1?Math.sin(a)*.3:0),new V((R()-.5)*lean*.35+(stems>1?Math.cos(a)*.18:0),1,(R()-.5)*lean*.35+(stems>1?Math.sin(a)*.18:0)).normalize(),h*.86*(1-s*.12),trunk*(1-s*.18),0)}
 const M=Math.round(cards*(q>.6?1:.56)),S=size*(q>.6?1:1.25);for(let k=0;k<M;k++){const [p0,v]=tips[(k*7919+(R()*tips.length|0))%tips.length];const a=R()*TAU,p=p0.clone();if(R()<.9)p.lerp(cc,(.15+.48*R()));else p.lerp(cc,.13);const o=p.clone().sub(cc);const d=new V(o.x*.5+Math.cos(a),o.y*.35+.45+R()*.5-low*.5,o.z*.5+Math.sin(a)).normalize();const s=S*(.7+.6*R()),dist=clamp(o.length()/(h*(1-crown)*.55));b.card(p.clone().addScaledVector(d,-s*.22),d,s,s*flat,rect[R()*rect.length|0],cc.clone().add(new V(0,-h*.12,0)),lerp(.55,1,dist),.6+.4*R(),R()*3.1,.22,0)}
 return b.done()}
export const TYPES=[
 {n:'Balsam fir',f:(q)=>conifer(3,{h:11.5,r:2.15,rows:30,per:7,rects:[AT.firA,AT.firB,AT.firA,AT.firD],bark:4,trunk:.14,q}),r:.15,s:[.62,1.2]},
 {n:'Red spruce',f:(q)=>conifer(8,{h:17,r:2.35,base:.13,rows:31,per:7,rects:[AT.firA,AT.firD,AT.firB],bark:4,trunk:.21,dead:26,droopLow:.55,card:1.15,q}),r:.22,s:[.6,1.15]},
 {n:'White pine',f:(q)=>conifer(5,{h:24,r:4.6,base:.40,rows:15,per:5,rects:[AT.pineA,AT.pineB],bark:3,trunk:.36,dead:14,plate:1,card:1.15,wide:.85,q}),r:.38,s:[.7,1.15]},
 {n:'Paper birch',f:(q)=>hardwood(11,{h:14,crown:.45,r:3,bark:0,trunk:.14,rect:[AT.birch,AT.birch,AT.sparse],cards:130,size:1.5,q}),r:.15,s:[.7,1.15]},
 {n:'Red maple',f:(q)=>hardwood(21,{h:14.5,crown:.36,r:4,bark:1,trunk:.19,rect:[AT.maple],cards:200,size:1.6,q}),r:.2,s:[.65,1.2]},
 {n:'Sugar maple',f:(q)=>hardwood(33,{h:17,crown:.38,r:5,bark:2,trunk:.27,rect:[AT.mapley,AT.mapley,AT.maple],cards:215,size:1.7,q}),r:.28,s:[.7,1.15]},
 {n:'Beech',f:(q)=>hardwood(41,{h:9.5,crown:.2,r:3.4,bark:1,trunk:.12,rect:[AT.beech],cards:160,size:1.35,low:.6,q}),r:.13,s:[.45,1.3]},
 {n:'Bare hardwood',f:(q)=>hardwood(57,{h:16,crown:.42,r:4,bark:2,trunk:.2,rect:[AT.bare,AT.bare,AT.sparse,AT.oak],cards:85,size:2,q}),r:.21,s:[.7,1.2]}];
// ---------- savanna trees
const c4=(i,j)=>px(2+512*i,2+512*j,510+512*i,510+512*j);
const SA={acaA:c4(0,0),acaB:c4(1,0),acaT:c4(2,0),fev:c4(3,0),bwA:c4(0,1),bwB:c4(1,1),mar:c4(2,1),mop:c4(3,1),thA:c4(0,2),thB:c4(1,2),dry:c4(2,2),sic:c4(3,2)};
// Flat-topped thorn tree: limbs fan out from the upper trunk and hold a thin, wide table of leaves
function umbrella(seed,{h,r,bark,trunk,rect,cards=150,size=1.7,split=.42,layers=2,dome=.13,gap=.17,q=1}){const R=rng(seed),b=new B,seg=q>.6?9:5,tw=(R()-.5)*.8,tz=(R()-.5)*.8,top=new V(tw,h*split,tz),pts=[],rad=[];for(let i=0;i<=5;i++){const t=i/5;pts.push(new V(tw*t*t+.12*Math.sin(t*5+seed),h*split*t-(i?0:.5),tz*t*t+.10*Math.sin(t*4)));rad.push(trunk*(1-.32*t)*(i?1:1.35))}b.tube(pts,rad,bark,seg,2);const st=pts.at(-1);
 const roof=(x,z,l)=>{const d=Math.hypot(x,z)/r;return h*(1-dome*d*d-l*gap)};const n=q>.6?6:4;for(let k=0;k<n;k++){const a=k/n*TAU+R()*.6,L=r*(.55+.4*R()),e=new V(Math.cos(a)*L,0,Math.sin(a)*L);e.y=roof(e.x,e.z,k%layers)-.25;const m1=st.clone().lerp(e,.40).add(new V(0,(e.y-st.y)*.16,0)),m2=st.clone().lerp(e,.74).add(new V(0,(e.y-st.y)*.14,0));b.tube([st,m1,m2,e],[trunk*.52,trunk*.34,trunk*.2,.012],bark,q>.6?5:3,1,.15);if(q>.6)for(const s of[-1,1,-1]){const f=m2.clone().lerp(m1,R()*.5),g=e.clone().applyAxisAngle(new V(0,1,0),s*(.35+.3*R())).multiplyScalar(.75+.3*R());g.y=roof(g.x,g.z,R()*layers|0)-.15;b.tube([f,f.clone().lerp(g,.55).add(new V(0,.15,0)),g],[trunk*.17,.02,.006],bark,3,1,.25)}}
 const M=Math.round(cards*(q>.6?1:.55)),S=size*(q>.6?1:1.3),nc=new V(0,h*.25,0);for(let k=0;k<M;k++){const a=R()*TAU,rr=r*Math.sqrt(R())*(.92+.16*Math.sin(a*3+seed)),x=Math.cos(a)*rr,z=Math.sin(a)*rr,l=R()*layers|0,p=new V(x,roof(x,z,l)-.3*R(),z),y=a+(R()-.5)*2,d=new V(Math.cos(y),.10+.42*R(),Math.sin(y)).normalize(),s=S*(.7+.55*R());b.card(p.addScaledVector(d,-s*.4),d,s,s*.95,rect[R()*rect.length|0],nc,lerp(.66,1,(1-l/layers)*.6+.4*rr/r),.5+.3*R(),R()*.9-.45+(R()<.5?0:3.14),.12,0)}return b.done()}
function baobab(seed,q){const R=rng(seed),b=new B,h=13,pts=[],rad=[];for(let i=0;i<=7;i++){const t=i/7;pts.push(new V(.2*Math.sin(t*4),h*.56*t-(i?0:.6),.15*Math.cos(t*3)));rad.push([1.95,1.62,1.55,1.56,1.52,1.38,1.12,.62][i])}b.tube(pts,rad,2,q>.6?16:8,5);const st=new V(0,h*.50,0);for(let k=0;k<9;k++){const a=k/9*TAU+R()*.5,up=.5+R()*.9,L=2.6+R()*2.2,d=new V(Math.cos(a),up,Math.sin(a)).normalize(),o=st.clone().add(new V(Math.cos(a)*.75,(R()-.3)*.9,Math.sin(a)*.75));let p=o,v=d,w=.40;const pp=[p.clone()],rr=[w];for(let i=0;i<4;i++){v=v.clone().add(new V((R()-.5)*.5,.12,(R()-.5)*.5)).normalize();p=p.clone().addScaledVector(v,L/4*(1-i*.08));w*=.62;pp.push(p);rr.push(Math.max(.03,w));if(i>0)for(let c=0;c<(q>.6?3:2);c++){const y=R()*TAU,u=v.clone().add(new V(Math.cos(y),.25,Math.sin(y)).multiplyScalar(.95)).normalize(),l=1.1+R()*1.1;if(q>.6)b.tube([p,p.clone().addScaledVector(u,l*.6),p.clone().addScaledVector(u,l)],[w*.6,w*.3,.012],2,4,1,.1);const s=1.5*(.7+.5*R());b.card(p.clone().addScaledVector(u,l*.55),u,s,s*.9,R()<.75?SA.thB:SA.mar,new V(0,h*.55,0),.95,.3,R()*3,.2,0)}}b.tube(pp,rr,2,q>.6?7:4,2,.05)}return b.done()}
const ST=[
 {n:'Umbrella thorn',f:q=>umbrella(3,{h:7.2,r:5.2,bark:1,trunk:.24,rect:[SA.acaT,SA.acaA,SA.acaT],cards:185,size:1.75,q}),r:.24,s:[.6,1.25]},
 {n:'Fever tree',f:q=>umbrella(9,{h:11.5,r:4.6,bark:0,trunk:.27,rect:[SA.fev,SA.fev,SA.acaB],cards:185,size:1.8,split:.36,layers:4,dome:.22,q}),r:.27,s:[.65,1.15]},
 {n:'Knob thorn',f:q=>umbrella(15,{h:9.2,r:2.9,split:.34,layers:5,gap:.115,dome:.30,bark:1,trunk:.20,rect:[SA.acaB,SA.acaA,SA.acaB,SA.thA],cards:190,size:1.45,q}),r:.2,s:[.6,1.15]},
 {n:'Bushwillow',f:q=>umbrella(27,{h:5.4,r:3.0,split:.15,layers:5,gap:.125,dome:.34,bark:4,trunk:.15,rect:[SA.bwA,SA.bwB,SA.bwA,SA.mop],cards:200,size:1.35,q}),r:.22,s:[.6,1.2]},
 {n:'Marula',f:q=>umbrella(38,{h:10.5,r:5.2,split:.32,layers:5,gap:.10,dome:.36,bark:4,trunk:.33,rect:[SA.mar,SA.mar,SA.bwB],cards:270,size:1.75,q}),r:.32,s:[.7,1.1]},
 {n:'Sickle bush',f:q=>umbrella(44,{h:3.2,r:2.2,split:.05,layers:5,gap:.15,dome:.40,bark:1,trunk:.075,rect:[SA.sic,SA.dry,SA.sic,SA.sic],cards:135,size:1.15,q}),r:.30,s:[.55,1.25]},
 {n:'Dead leadwood',f:q=>hardwood(63,{h:9.5,crown:.40,r:3.6,bark:3,trunk:.24,rect:[SA.thB,SA.thB,SA.thA],cards:42,size:1.6,q}),r:.26,s:[.6,1.2]},
 {n:'Baobab',f:q=>baobab(71,q),r:1.66,s:[.75,1.25]}];
const AT0={...AT};
export function setBiome(){if(!SAV)return;TYPES.splice(0,8,...ST);Object.assign(AT,{grass:c4(0,3),grass2:c4(1,3),grass3:c4(2,3),litter:c4(3,3),sic:SA.sic,dry:SA.dry,thA:SA.thA,bwA:SA.bwA,mop:SA.mop})}
const GROW=`
 if(aD.z<-1.5){ float Rk=floor(-aD.z),Ro=Rk*(Rk<40.?uE[11].x:uE[11].w),Ri=fract(-aD.z)*1000.*uE[11].x; vec2 ic=instanceMatrix[3].xz; float dc=distance(ic,uE[4].xz),g=1.-smoothstep(.74*Ro,Ro,dc); if(Ri>1.)g*=smoothstep(Ri*.70,Ri*.98,dc);
  transformed*=g;
  // brush leans away and down around the hunter, so running through it never puts leaves in the lens
  vec3 iq=instanceMatrix[3].xyz; vec2 aw=ic-uE[4].xz; float ad=length(aw),pu=(1.-smoothstep(.30,1.60,ad))*(1.-smoothstep(2.,3.,uE[4].y-iq.y)); if(pu>0.){ mat3 im=mat3(instanceMatrix); float yy=max(transformed.y,0.); transformed+=transpose(im)*vec3(aw.x,0.,aw.y)/max(ad,.08)*pu*.85*yy/length(im[1]); transformed.y*=1.-.55*pu; }
  // grass an animal has run through lies down the way it went
  if(tmC.w>.5&&(Rk<40.||Rk>70.||TALL)){ vec4 tm=textureLod(tmT,(iq.xz-tmC.xy)*tmC.z+.5,0.); if(tm.b>.03){ mat3 im=mat3(instanceMatrix); float yy=max(transformed.y,0.); transformed+=transpose(im)*vec3(tm.r*2.-1.,0.,tm.g*2.-1.)/dot(im[1],im[1])*tm.b*yy*length(im[1])*.95; transformed.y*=1.-.80*tm.b; } } }`.replace('TALL',SAV?'(Rk>51.&&Rk<53.)':'false');
const LEAFPARS=VPARS+`attribute vec3 aD; varying vec3 vAD; varying float vDsT; varying vec3 vTint;`;
const WIND=`
 { vec3 ip=vec3(0.); float sc=1.;
 #ifdef USE_INSTANCING
  ip=instanceMatrix[3].xyz; sc=length(instanceMatrix[1].xyz);
 #endif
 float ph=ip.x*.13+ip.z*.17, t=uE[0].w, w=uE[5].z; float hh=position.y*position.y*.0011*w;
 float sway=(sin(t*.9+ph)+.5*sin(t*2.1+ph*1.7))*hh*.55+hh*.35;
 vec2 fl=vec2(sin(t*3.7+position.y*2.1+position.x*3.+ph),cos(t*3.1+position.z*3.3+ph))*aD.y*.028*(.4+w*.5);
 transformed.xz+=(uE[5].xy*sway+fl)/max(sc,.3); }`;
export function foliageMaterials(tex){
 const mk=(leaf,extra='',depth=false)=>{
  const m=leaf?new THREE.MeshLambertMaterial({map:tex.foliage,side:THREE.DoubleSide,alphaTest:.33}):new THREE.MeshLambertMaterial({color:0xffffff});
  patch(m,'fol'+leaf+extra+SAV,s=>{Object.assign(s.uniforms,{bA:{value:tex.bark},bN:{value:tex.barkN}});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+LEAFPARS).replace('#include <begin_vertex>','#include <begin_vertex>\nvAD=aD;'+(extra==='under'?GROW:'')+WIND+`
 { vec3 ip=instanceMatrix[3].xyz; vDsT=distance(ip.xz,uE[4].xz)/max(uE[4].w,1.); float k=fract(sin(dot(ip.xz,vec2(12.98,78.23)))*43758.5); vTint=vec3(.86+.28*k,.88+.22*fract(k*7.),.86+.2*fract(k*13.)); ${extra==='near'?'if(vDsT>.42)transformed*=0.;':extra==='mid'?'if(vDsT<.36||vDsT>1.)transformed*=0.;':''} }`);
   if(!leaf)s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvUvB=uv;').replace('#include <common>','#include <common>\nvarying vec2 vUvB;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n#include <packing>\nvarying vec3 vAD; varying float vDsT; varying vec3 vTint;'+(leaf?'':'varying vec2 vUvB; precision highp sampler2DArray; uniform sampler2DArray bA,bN; vec3 bn;'))
   .replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+NOISE)
   .replace('#include <map_fragment>','float N=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))+uE[10].z);\n'+(extra==='near'?'if(vDsT>.42*(.86+.14*N))discard;\n':extra==='mid'?'if(vDsT<.42*(.86+.14*N)||vDsT>.88+.12*N)discard;\n':'')+(leaf?`
 vec4 tx=texture2D(map,vMapUv,log2(uE[10].w)-.85); float lod=length(fwidth(vMapUv))*2048.; tx.a*=1.+clamp(lod-1.,0.,4.)*.13; tx.a=clamp((tx.a-.42)/max(fwidth(tx.a),.08)+.5,0.,1.); if(tx.a<.10+.82*N)discard; float vd=1./gl_FragCoord.w; if(vd<1.1&&N>smoothstep(.40,1.1,vd))discard; vec3 fc=tx.rgb*vTint*vAD.x; `+(extra==='under'?'if(vMapUv.y<.25&&vMapUv.x<.5){float g=dot(fc,vec3(.3,.6,.1)); fc=mix(vec3(g)*vec3(1.36,1.07,.60),fc,'+(SAV?'.80)*1.12':'.42)*1.02')+';}':'')+` diffuseColor=vec4(fc,1.);`:`
 vec3 bu=vec3(vUvB,floor(vAD.z+.5)); diffuseColor.rgb=texture(bA,bu).rgb*mix(.62,1.,vAD.x); bn=texture(bN,bu).xyz*2.-1.;`));
   if(leaf){s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
     .replace('#include <alphatest_fragment>','').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 { vec3 Vw=normalize(vWP-uE[4].xyz); float b=pow(max(dot(Vw,uE[0].xyz),0.),3.); float sh=gSun;
  reflectedLight.directDiffuse+=pow(diffuseColor.rgb,vec3(.82))*uE[7].rgb*(.10+.62*b)*sh*.32*vAD.x; }`)}
   else s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`vec3 normal=normalize(vNormal); { vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),tg=normalize(cross(up,normal)); normal=normalize(normal+tg*bn.x*.9+up*bn.y*.5); } vec3 nonPerturbedNormal=normal;`)});
  return m};
 const depth=calm=>{
  const dep=new THREE.MeshDepthMaterial({map:tex.foliage,side:THREE.DoubleSide});patch(dep,'fold2'+calm,s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VPARS+'attribute vec3 aD; varying float vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aD.z;'+GROW+(calm<1?WIND.replace('w=uE[5].z','w=uE[5].z*'+calm.toFixed(2)):WIND));
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vL;').replace('#include <alphatest_fragment>','if(vL<-.5&&diffuseColor.a<.42)discard; diffuseColor.a=1.;')});return dep};const dep=depth(1),depS=depth(0);
 return{leaf:mk(true,'near'),bark:mk(false,'near'),leafM:mk(true,'mid'),barkM:mk(false,'mid'),leafU:mk(true,'under'),barkU:mk(false,'under'),dep,depS}}
// split bark (layer>=0) and foliage into two groups
function groups(g){const d=g.attributes.aD.array,ix=g.index.array,a=[],b=[];for(let i=0;i<ix.length;i+=3)(d[ix[i]*3+2]>=0?a:b).push(ix[i],ix[i+1],ix[i+2]);g.setIndex([...a,...b]);g.clearGroups();g.addGroup(0,a.length,0);g.addGroup(a.length,b.length,1);g.userData.tris=[a.length/3,b.length/3];return g}
const CS=64,VIEWS=4;
export class Forest{
 constructor(tex,renderer,quality=1){setBiome();this.group=new THREE.Group();this.tex=tex;this.q=quality;this.mats=foliageMaterials(tex);
  this.geos=TYPES.map(t=>[groups(t.f(1)),groups(t.f(.5))]);
  this.max=[320,900];this.inst=TYPES.map((t,i)=>this.geos[i].map((g,l)=>{const m=new THREE.InstancedMesh(g,l?[this.mats.barkM,this.mats.leafM]:[this.mats.bark,this.mats.leaf],this.max[l]);m.frustumCulled=false;m.castShadow=l===1;m.receiveShadow=true;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.renderOrder=l-6;this.group.add(m);
   if(l===1){ // shadow casting uses the lighter mesh for every near tree
    const s=new THREE.InstancedMesh(g,[this.mats.bark,this.mats.leaf],520);s.frustumCulled=false;s.castShadow=true;s.count=0;s.customDepthMaterial=this.mats.dep;s.layers.set(1);m.castShadow=false;m.userData.shadow=s;this.group.add(s)}
   return m}));
  this.scatter();this.bake(renderer);this.impostors()}
 scatter(){const P=[];this.cells=new Map();const step=SAV?5.6:4.15,R=(i,j,s)=>hash2(i,j,s);const n=Math.floor(2*HALF/step);let id=0;const list=[];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.12+.76*R(i,j,1))*step-HALF,z=(j+.12+.76*R(i,j,2))*step-HALF;const den=coverAt(x,z,0);if(SAV){if(R(i,j,3)>den*(.30+.55*coverAt(x,z,1)))continue;const sc=coverAt(x,z,1),wet=Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r*2.6||RIVER.some((p,q)=>q%14===0&&Math.hypot(p[0]-x,p[1]-z)<34),k=R(i,j,4),a=R(i,j,5),stand=fbm(x/120,z/120,2,88);if(Math.hypot(x-CABIN.x,z-CABIN.z)<30)continue;let t;if(k<sc*.80)t=a<.52?5:a<.90?3:2;else if(wet)t=a<.52?1:a<.74?3:a<.88?4:0;else{const m=a*.5+stand*.62;t=m<.44?0:m<.58?2:m<.72?4:m<.80?3:0;if(R(i,j,8)<.07)t=6;if(R(i,j,9)<.010)t=7}const T=TYPES[t],s=lerp(T.s[0],T.s[1],Math.pow(R(i,j,6),.85));list.push(x,heightAt(x,z)-(t===7?.2:0),z,s,R(i,j,7)*TAU,t);continue}if(R(i,j,3)>den*.97)continue;const con=coverAt(x,z,1),k=R(i,j,4),a=R(i,j,5),stand=fbm(x/70,z/70,2,88);let t;
   if(k<con*.93+.05)t=a<.50?0:a<.83?1:2;else{const m=a*.55+stand*.62;t=m<.36?3:m<.52?4:m<.66?6:m<.80?5:7;if(R(i,j,8)<.09)t=7;if(R(i,j,9)<.12)t=3}
   const T=TYPES[t],s=lerp(T.s[0],T.s[1],Math.pow(R(i,j,6),.8))*(den<.5?.75:1);if(Math.hypot(x-CABIN.x,z-CABIN.z)<34)continue;list.push(x,heightAt(x,z),z,s,R(i,j,7)*TAU,t)}
  this.t=new Float32Array(list);this.n=list.length/6;const cc=2*HALF/CS;this.cc=cc;const cnt=new Uint32Array(cc*cc+1);const ci=k=>clamp((this.t[k*6]+HALF)/CS|0,0,cc-1)+cc*clamp((this.t[k*6+2]+HALF)/CS|0,0,cc-1);for(let k=0;k<this.n;k++)cnt[ci(k)+1]++;for(let k=0;k<cc*cc;k++)cnt[k+1]+=cnt[k];const fill=cnt.slice(),S=new Float32Array(this.t.length);for(let k=0;k<this.n;k++){const o=fill[ci(k)]++;S.set(this.t.subarray(k*6,k*6+6),o*6)}this.t=S;this.start=cnt}
 each(x,z,r,f){const cc=this.cc,a=clamp((x-r+HALF)/CS|0,0,cc-1),b=clamp((x+r+HALF)/CS|0,0,cc-1),c=clamp((z-r+HALF)/CS|0,0,cc-1),d=clamp((z+r+HALF)/CS|0,0,cc-1),t=this.t;for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const k0=this.start[j*cc+i],k1=this.start[j*cc+i+1];for(let k=k0;k<k1;k++){const o=k*6,dx=t[o]-x,dz=t[o+2]-z,q=dx*dx+dz*dz;if(q<r*r&&f(o,q)===false)return}}}
 bake(renderer){const W=2048,Hh=2048,cw=256,ch=512;const mk=()=>new THREE.WebGLRenderTarget(W,Hh,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,anisotropy:4});this.iA??=mk();this.iN??=mk();
  const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);const old=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();renderer.setClearColor(0x2a2a1c,0);const ac=renderer.autoClear;renderer.autoClear=false;
  const mat=(leaf,nrm)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:this.tex.foliage},bA:{value:this.tex.bark}},vertexShader:`attribute vec3 aD; varying vec3 vN,vA; varying vec2 vU; void main(){vU=uv;vA=aD;vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`precision highp sampler2DArray; uniform sampler2D map; uniform sampler2DArray bA; varying vec3 vN,vA; varying vec2 vU; void main(){ ${leaf?'vec4 c=texture2D(map,vU,-2.2); if(c.a<.36)discard; vec3 k=c.rgb*vA.x;':'vec3 k=texture(bA,vec3(vU,floor(vA.z+.5))).rgb*mix(.6,1.,vA.x);'} vec3 n=normalize(vN); ${nrm?'gl_FragColor=vec4(n*.5+.5,1.);':'gl_FragColor=vec4(sqrt(k),1.);'} }`});
  const M=[[mat(0,0),mat(1,0)],[mat(0,1),mat(1,1)]];this.dim=[];
  TYPES.forEach((t,i)=>{const g=this.geos[i][0];g.computeBoundingBox();const bb=g.boundingBox,w=Math.max(-bb.min.x,bb.max.x,-bb.min.z,bb.max.z)*1.02,h=bb.max.y*1.01,y0=-.3;this.dim.push([w,h-y0,y0]);cam.left=-w;cam.right=w;cam.bottom=y0;cam.top=h;cam.updateProjectionMatrix()});
  [this.iA,this.iN].forEach((rt,p)=>{renderer.setRenderTarget(rt);rt.scissorTest=false;rt.viewport.set(0,0,W,Hh);renderer.clear();TYPES.forEach((t,i)=>{const [w,h,y0]=this.dim[i];cam.left=-w;cam.right=w;cam.bottom=y0;cam.top=y0+h;cam.updateProjectionMatrix();const me=new THREE.Mesh(this.geos[i][0],M[p]);sc.add(me);for(let v=0;v<VIEWS;v++){const a=v/VIEWS*TAU;cam.position.set(Math.sin(a)*40,0,Math.cos(a)*40);cam.lookAt(0,0,0);rt.viewport.set(i*cw,v*ch,cw,ch);renderer.setRenderTarget(rt);renderer.render(sc,cam)}sc.remove(me)})});
  renderer.setRenderTarget(old);renderer.setClearColor(cc,ca);renderer.autoClear=ac}
 impostors(){const base=new THREE.PlaneGeometry(1,1);base.translate(0,.5,0);const m=patch(new THREE.MeshLambertMaterial({color:0xffffff}),'imp2',s=>{Object.assign(s.uniforms,{iA:{value:this.iA.texture},iN:{value:this.iN.texture},dim:{value:this.dim.map(d=>new THREE.Vector3(...d))}});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VPARS+'attribute vec4 iP; attribute vec2 iR; uniform vec3 dim[8]; varying vec2 vU; varying vec2 vV; varying float vDs; varying vec3 vR,vF,vTint;')
   .replace('#include <begin_vertex>',`int ty=int(iR.y+.5); vec3 D=dim[ty]*iP.w; vec3 to=uE[4].xyz-iP.xyz; vec2 f=normalize(to.xz+1e-4); vec3 r=vec3(f.y,0.,-f.x); 
 float far=smoothstep(300.,620.,length(to.xz)/max(1.,uE[9].w)); float az=atan(f.x,f.y)-iR.x; float vf=az/6.28318*4.; float vi=floor(vf); vV=vec2(vi,smoothstep(.12,.88,vf-vi));
 vec3 transformed=iP.xyz+r*position.x*2.*D.x+vec3(0.,position.y*D.y+D.z,0.); float hh=position.y*position.y*D.y*D.y*.0011*uE[5].z; transformed.xz+=uE[5].xy*(sin(uE[0].w*.9+iP.x*.13+iP.z*.17)*.55+.35)*hh;
 vU=vec2((float(ty)+.5+position.x*.985)/8.,position.y*.99+.005); vR=r; vF=vec3(f.x,0.,f.y); vDs=length(to.xz)/max(uE[4].w,1.);
 float k=fract(sin(dot(iP.xz,vec2(12.98,78.23)))*43758.5); vTint=vec3(.86+.28*k,.88+.22*fract(k*7.),.86+.2*fract(k*13.));`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D iA,iN; varying vec2 vU,vV; vec2 vQ; varying float vDs; varying vec3 vR,vF,vTint;').replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+NOISE)
   .replace('#include <map_fragment>',`float N=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))+uE[10].z); if(vDs<.88+.12*N)discard; vQ=vec2(vU.x,(mod(floor(vV.x+.5)+step(fract(N*7.31+.37),vV.y),4.)+vU.y)*.25); vec2 dX=dFdx(vU)*vec2(1.,.25),dY=dFdy(vU)*vec2(1.,.25); vec4 t=textureGrad(iA,vQ,dX*uE[10].w*.75,dY*uE[10].w*.75); float lod=max(length(dX)*2048.,length(dY)*2048.); float A=t.a*(1.+clamp(lod-1.,0.,8.)*.16); A=clamp((A-.40)/.34+.5,0.,1.); if(A<.10+.82*N)discard; vec3 al=t.rgb/max(t.a,.3); diffuseColor=vec4(al*al*vTint,1.);`)
   .replace('#include <normal_fragment_begin>',`vec4 nt=textureGrad(iN,vQ,dX,dY); vec3 nn=(nt.xyz-vec3(.023,.023,.011)*(1.-nt.a))/max(nt.a,.25)*2.-1.; vec3 nw=normalize(vR*nn.x+vec3(0.,1.,0.)*nn.y+vF*max(nn.z,.05)); vec3 normal=normalize((viewMatrix*vec4(nw,0.)).xyz); vec3 nonPerturbedNormal=normal;`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 { vec3 Vw=normalize(vWP-uE[4].xyz); float b=pow(max(dot(Vw,uE[0].xyz),0.),3.); float ny=clamp(vU.y,0.,1.); float self=mix(.30,1.,smoothstep(.15,.85,ny)); reflectedLight.directDiffuse*=self; reflectedLight.indirectDiffuse*=mix(.45,1.,ny); reflectedLight.directDiffuse+=pow(diffuseColor.rgb,vec3(.82))*uE[7].rgb*(.10+.6*b)*.3*self; }`)});
  m.side=THREE.DoubleSide;this.impMat=m;this.imp=[];const cc=this.cc,t=this.t;
  // 128 m tiles, and 256 m tiles that stand in for four of them far away
  const mk=(i,j,w)=>{const ids=[];for(let q=0;q<w;q++)for(let u=0;u<w;u++)for(let k=this.start[(j+q)*cc+i+u];k<this.start[(j+q)*cc+i+u+1];k++)ids.push(k);const N=ids.length;if(!N)return null;const g=new THREE.InstancedBufferGeometry();g.index=base.index;g.setAttribute('position',base.attributes.position);g.setAttribute('normal',base.attributes.normal);const P=new Float32Array(N*4),R=new Float32Array(N*2);let lo=1e9,hi=-1e9;
    ids.sort((p,q)=>hash2(p,3)-hash2(q,3)).forEach((o,k)=>{const s=o*6;P.set([t[s],t[s+1],t[s+2],t[s+3]],k*4);R.set([t[s+4],t[s+5]],k*2);lo=Math.min(lo,t[s+1]);hi=Math.max(hi,t[s+1]+(SAV?17:26))});g.setAttribute('iP',new THREE.InstancedBufferAttribute(P,4));g.setAttribute('iR',new THREE.InstancedBufferAttribute(R,2));g.instanceCount=N;const me=new THREE.Mesh(g,m);const x=(i+w/2)*CS-HALF,z=(j+w/2)*CS-HALF;g.boundingSphere=new THREE.Sphere(new V(x,(lo+hi)/2,z),Math.hypot(w*47,(hi-lo)/2));me.matrixAutoUpdate=false;me.receiveShadow=false;me.visible=false;this.group.add(me);return{me,x,z,n:N}};
  for(let j=0;j<cc;j+=4)for(let i=0;i<cc;i+=4){const kids=[];for(const [u,w]of[[0,0],[2,0],[0,2],[2,2]]){const k=mk(i+u,j+w,2);if(k)kids.push(k)}if(kids.length)this.imp.push({x:(i+2)*CS-HALF,z:(j+2)*CS-HALF,big:kids.length>1?mk(i,j,4):null,kids})}}
 put(im,k,o){const t=this.t,s=t[o+3],a=t[o+4],q=im.instanceMatrix.array,p=k*16,co=Math.cos(a)*s,si=Math.sin(a)*s;q[p]=co;q[p+1]=0;q[p+2]=-si;q[p+3]=0;q[p+4]=0;q[p+5]=s;q[p+6]=0;q[p+7]=0;q[p+8]=si;q[p+9]=0;q[p+10]=co;q[p+11]=0;q[p+12]=t[o];q[p+13]=t[o+1];q[p+14]=t[o+2];q[p+15]=1}
 // Every tree whose shadow, however long, can reach the box of half width sr around sx,sz, not only the trees standing in it. d = direction to the sun
 casters(sx,sz,sr,d){const t=this.t,c=TYPES.map(()=>0),sh=Math.hypot(d.x,d.z)||1,ux=d.x/sh,uz=d.z/sh,ln=sh/Math.max(.16,d.y),mx=Math.min(75,ln*(SAV?15:24)),hits=[];this.each(sx+ux*mx*.5,sz+uz*mx*.5,sr+6+mx*.5,(o)=>{const ty=t[o+5],D=this.dim[ty],s=t[o+3],dx=t[o]-sx,dz=t[o+2]-sz,L=Math.min(75,ln*D[1]*s),al=clamp(dx*ux+dz*uz,0,L),px=dx-ux*al,pz=dz-uz*al,w=sr+D[0]*s,q=px*px+pz*pz;if(q<w*w)hits.push([q,o])});if(hits.length>1000){hits.sort((a,b)=>a[0]-b[0]);hits.length=1000}for(const [,o]of hits){const ty=t[o+5];if(c[ty]<520)this.put(this.inst[ty][1].userData.shadow,c[ty]++,o)}
  TYPES.forEach((_,i)=>{const s=this.inst[i][1].userData.shadow;s.count=c[i];s.instanceMatrix.clearUpdateRanges();s.instanceMatrix.addUpdateRange(0,s.count*16);s.instanceMatrix.needsUpdate=true})}
 // zoom widens near-detail range inside the narrow scope cone
 update(cam,dir,zoom,fovH,force){const nr=48*(this.far||1)*clamp(zoom,1,6),hiR=nr*.42;E[19]=nr;const cx=cam.x,cz=cam.z,dl=Math.hypot(dir.x,dir.z)||1,fx=dir.x/dl,fz=dir.z/dl;
  const key=[cx/1.5|0,cz/1.5|0,Math.atan2(fz,fx)*zoom*4|0,zoom*4|0,nr|0].join();
  if(key!==this.key||force){this.key=key;const c=TYPES.map(()=>[0,0]),t=this.t,ca=Math.cos(Math.min(2.6,fovH*.62+.12)),M=(im,k,o)=>this.put(im,k,o);
   const near=[];this.each(cx,cz,nr+2,(o,q)=>{near.push([q,o])});near.sort((a,b)=>a[0]-b[0]);near.forEach(([q,o])=>{const d=Math.sqrt(q),dx=t[o]-cx,dz=t[o+2]-cz,ty=t[o+5],vis=d<9||(dx*fx+dz*fz)/d>ca;if(vis){if(d<hiR+2&&c[ty][0]<this.max[0])M(this.inst[ty][0],c[ty][0]++,o);if(d>hiR*.86-2&&c[ty][1]<this.max[1])M(this.inst[ty][1],c[ty][1]++,o)}});
   TYPES.forEach((_,i)=>{for(let l=0;l<2;l++){const m=this.inst[i][l];m.count=c[i][l];m.visible=m.count>0;m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true}})}
  const zk=Math.max(1,zoom*.8),show=c=>{const e=(Math.hypot(c.x-cx,c.z-cz)-90)/zk;c.me.visible=true;c.me.geometry.instanceCount=Math.ceil(c.n*(e<420?1:e<800?.62:.42))};for(const c of this.imp){const e=(Math.hypot(c.x-cx,c.z-cz)-90)/zk,far=c.big&&Math.hypot(c.x-cx,c.z-cz)>420;if(c.big)c.big.me.visible=far;for(const k of c.kids)far?k.me.visible=false:show(k);if(far)show(c.big)}}
 // first trunk hit along a segment; also returns foliage thickness crossed
 rayTrunk(o,d,len){let best=null;const steps=Math.ceil(len/40);const seen=new Set;for(let s=0;s<steps&&!best;s++){const m=(s+.5)*len/steps;this.each(o.x+d.x*m,o.z+d.z*m,len/steps/2+3,(k)=>{if(seen.has(k))return;seen.add(k);const t=this.t,r=TYPES[t[k+5]].r*t[k+3],ex=t[k]-o.x,ez=t[k+2]-o.z,dh=Math.hypot(d.x,d.z)||1e-6,al=(ex*d.x+ez*d.z)/dh/dh;if(al<0||al>len)return;const px=ex-d.x*al,pz=ez-d.z*al,q=px*px+pz*pz;const y=o.y+d.y*al-t[k+1],hh=TYPES[t[k+5]].h??=this.dim[t[k+5]][1];if(y<-.3||y>hh*t[k+3])return;const rr=r*(1-.8*y/(hh*t[k+3]))+.01;if(q<rr*rr){const hit=al-Math.sqrt(rr*rr-q)/dh;if(hit>0&&(!best||hit<best.t))best={t:hit,k,r:rr,type:t[k+5],chord:2*Math.sqrt(rr*rr-q)}}})}return best}
 trunk(ty){return TYPES[ty].r}
 collide(p,r=.32){this.each(p.x,p.z,2.2,(k)=>{const t=this.t,R=TYPES[t[k+5]].r*t[k+3]*1.15+r,dx=p.x-t[k],dz=p.z-t[k+2],d=Math.hypot(dx,dz);if(d<R&&d>1e-4){p.x=t[k]+dx/d*R;p.z=t[k+2]+dz/d*R}})}
 // 0 clear .. 1 fully blocked between two points (used by animal eyes and by the player's shot lane)
 cover(a,b){const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<2)return 0;let v=0;const n=Math.min(24,Math.ceil(L/9));for(let i=0;i<n;i++){const t=(i+.5)/n;v+=coverAt(a.x+dx*t,a.z+dz*t,0)*(.55+.75*coverAt(a.x+dx*t,a.z+dz*t,1))*L/n}return 1-Math.exp(-v/(SAV?70:95))}
}
