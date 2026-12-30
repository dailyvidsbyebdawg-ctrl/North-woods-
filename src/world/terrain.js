// Heightfield, land cover, roads, water. 2 m cells over 2048 m.
import * as THREE from 'three';
import {clamp,lerp,smooth,fbm,noise2,hash2} from '../core/util.js';
import {patch,DAPPLE,shadeSun,VPARS} from '../core/env.js';
export const HALF=1024,CELL=2,N=1025,WL=17.5;
export const LAKE={x:-400,z:270,r:225},CABIN={x:150,z:-690},BOG={x:330,z:470,r:125},LIMIT=985;
export const CUTS=[{x:-90,z:-430,a:150,b:85,r:.5,n:'North cut'},{x:560,z:-180,a:180,b:95,r:-.35,n:'East cut'},{x:80,z:120,a:95,b:70,r:.9,n:'Burnt field'},{x:-640,z:-360,a:120,b:80,r:.2,n:'Beech ridge meadow'},{x:640,z:760,a:140,b:90,r:.7,n:'South field'},{x:150,z:-690,a:62,b:50,r:0,n:'Camp'},{x:-150,z:720,a:110,b:62,r:-.6,n:'Old farm'}];
// Sight-in lane beside camp, 300 yards and a backstop
export const RANGE={x0:166,z0:-664,x1:166+290*Math.cos(.16),z1:-664+290*Math.sin(.16),dx:Math.cos(.16),dz:Math.sin(.16)};
export const LINE={x0:-1100,z0:-120,x1:1100,z1:170,w:21};
const ROADPTS=[[1080,-820],[820,-760],[520,-700],[300,-715],[190,-700],[60,-640],[-60,-560],[-120,-440],[-60,-300],[60,-200],[110,-60],[90,110],[150,300],[180,520],[60,640],[-120,700],[-330,720],[-560,640],[-760,500],[-820,250],[-780,-20],[-690,-240],[-560,-420],[-380,-520],[-200,-520],[-120,-440]];
const SPUR=[[110,-60],[300,-90],[480,-150],[650,-210],[840,-260],[1080,-300]];
export const H=new Float32Array(N*N),COVER=new Uint8Array(1024*1024*4),roadD=new Float32Array(N*N).fill(99);
const lineD=(x,z)=>{const dx=LINE.x1-LINE.x0,dz=LINE.z1-LINE.z0,L=Math.hypot(dx,dz);return Math.abs((x-LINE.x0)*dz-(z-LINE.z0)*dx)/L};
export function rawH(x,z){
 const e=fbm(x/760+9.3,z/760+4.1,3,1),r=1-Math.abs(2*fbm(x/430+3.7,z/430-8.2,3,7)-1);
 let h=22+64*smooth(.22,.82,e)+30*r*r*smooth(.3,.7,e)+7*(fbm(x/105,z/105,3,12)-.5)+1.7*(fbm(x/24,z/24,2,20)-.5)+.5*(noise2(x/6.5,z/6.5,31)-.5);
 const dx=x-LAKE.x,dz=z-LAKE.z,an=Math.atan2(dz,dx),R=LAKE.r*(1+.24*Math.sin(an*2+1)+.13*Math.sin(an*3+.4)+.07*Math.sin(an*7+2)),d=Math.hypot(dx,dz)/R;
 if(d<2){const shore=WL+.35+(h-WL)*.05;h=lerp(shore,h,smooth(1.04,1.9,d));h=lerp(WL-6,h,smooth(.35,1.03,d))}
 const b=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r;if(b<1.9){const f=21+.5*(noise2(x/7,z/7,3)-.5);h=lerp(f,h,smooth(.8,1.8,b))}
 const c=Math.hypot(x-CABIN.x,z-CABIN.z);if(c<90)h=lerp(38+.2*noise2(x/5,z/5,9),h,smooth(26,88,c));
 return h}
export const cutAt=(x,z)=>{let m=0;for(const c of CUTS){const dx=x-c.x,dz=z-c.z,q=Math.cos(c.r),s=Math.sin(c.r),u=(dx*q+dz*s)/c.a,v=(-dx*s+dz*q)/c.b,d=Math.hypot(u,v)+(fbm(x/38,z/38,2,40)-.5)*.42;m=Math.max(m,1-smooth(.86,1.05,d))}
 const l=lineD(x,z)+(noise2(x/14,z/14,41)-.5)*5;m=Math.max(m,1-smooth(LINE.w-2,LINE.w+3,l));
 const b=Math.hypot(x-BOG.x,z-BOG.z)/BOG.r+(fbm(x/30,z/30,2,43)-.5)*.4;m=Math.max(m,1-smooth(.8,1,b));const u=(x-RANGE.x0)*RANGE.dx+(z-RANGE.z0)*RANGE.dz,w=Math.abs(-(x-RANGE.x0)*RANGE.dz+(z-RANGE.z0)*RANGE.dx);if(u>-12&&u<300)m=Math.max(m,1-smooth(8,11,w));return m};
const spline=(P,closed)=>{const out=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),n=Math.ceil(L/1.5);for(let k=0;k<n;k++){const t=k/n,f=(a,b,c,d)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}out.push(P.at(-1));return out};
export const ROAD=spline(ROADPTS),ROAD2=spline(SPUR);
export function generate(){
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=rawH(i*CELL-HALF,j*CELL-HALF);
 // roads: smooth grade, then blend the banks
 const rh=new Float32Array(N*N);
 for(const R of[ROAD,ROAD2]){let hs=R.map(p=>rawH(...p));for(let k=0;k<5;k++)hs=hs.map((h,i)=>{let s=0,n=0;for(let q=-9;q<=9;q++){const v=hs[clamp(i+q,0,hs.length-1)];s+=v;n++}return s/n});
  R.forEach((p,k)=>{const ci=Math.round((p[0]+HALF)/CELL),cj=Math.round((p[1]+HALF)/CELL);for(let j=cj-8;j<=cj+8;j++)for(let i=ci-8;i<=ci+8;i++){if(i<0||j<0||i>=N||j>=N)continue;const d=Math.hypot(i*CELL-HALF-p[0],j*CELL-HALF-p[1]),o=j*N+i;if(d<roadD[o]){roadD[o]=d;rh[o]=hs[k]}}})}
 for(let o=0;o<N*N;o++)if(roadD[o]<15)H[o]=lerp(Math.max(rh[o],WL+.8),H[o],smooth(3.2,14,roadD[o]));
 {const a=H[Math.round((RANGE.z0+HALF)/CELL)*N+Math.round((RANGE.x0+HALF)/CELL)],e=H[Math.round((RANGE.z1+HALF)/CELL)*N+Math.round((RANGE.x1+HALF)/CELL)];const b=clamp(e,a-7,a+7);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*CELL-HALF-RANGE.x0,z=j*CELL-HALF-RANGE.z0,u=x*RANGE.dx+z*RANGE.dz,w=Math.abs(-x*RANGE.dz+z*RANGE.dx);if(u<-14||u>312||w>30)continue;const t=clamp(u/290);const h=lerp(a,b,t)-.5+3.2*smooth(283,291,u)*(1-smooth(9,16,w));H[j*N+i]=lerp(h,H[j*N+i],Math.max(smooth(9,28,w),smooth(296,312,u),1-smooth(-14,-2,u)))}}
 // cover: R canopy density, G conifer share, B grass, A road
 for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,h=H[j*N+i],o=(j*1024+i)*4,rd=roadD[j*N+i]+(hash2(i,j)-.5)*.8;
  const cut=cutAt(x,z),wet=1-smooth(WL+.2,WL+2.2,h);let den=(1-cut)*(1-wet)*smooth(3.6,7,rd)*(.62+.6*fbm(x/60,z/60,2,50));
  const con=clamp(smooth(.40,.62,fbm(x/210,z/210,3,60)+(h>86?.12:0)+(h<27?.13:0)));
  COVER[o]=clamp(den)*255;COVER[o+1]=con*255;COVER[o+2]=clamp(cut*(1-wet)+.35*(1-smooth(4,10,rd))+.25*wet)*255;COVER[o+3]=(1-smooth(1.9,3.3,rd))*255}
}
const at=(i,j)=>H[clamp(j,0,N-1)*N+clamp(i,0,N-1)];
export function heightAt(x,z){const u=(x+HALF)/CELL,v=(z+HALF)/CELL,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;if(i<0||j<0||i>=N-1||j>=N-1)return rawH(x,z);const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1);return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
export function normalAt(x,z,o={}){const e=1.2,a=heightAt(x+e,z)-heightAt(x-e,z),b=heightAt(x,z+e)-heightAt(x,z-e),l=Math.hypot(a,b,2*e);o.x=-a/l;o.y=2*e/l;o.z=-b/l;return o}
export const coverAt=(x,z,k)=>{const i=clamp((x+HALF)/CELL|0,0,1023),j=clamp((z+HALF)/CELL|0,0,1023);return COVER[(j*1024+i)*4+k]/255};
// March a ray to the ground. Returns distance or null.
export function rayGround(o,d,max=1500){let t=0,p=0;while(t<max){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,h=y-heightAt(x,z);if(h<0){let a=p,b=t;for(let k=0;k<12;k++){const m=(a+b)/2;if(o.y+d.y*m-heightAt(o.x+d.x*m,o.z+d.z*m)<0)b=m;else a=m}return b}p=t;t+=Math.max(.4,Math.min(h*.6,t*.02+3))}return null}

const CH=64,NC=32;
export class Terrain{
 constructor(tex){
  this.group=new THREE.Group();const cov=new THREE.DataTexture(COVER,1024,1024,THREE.RGBAFormat);cov.magFilter=cov.minFilter=THREE.LinearFilter;cov.needsUpdate=true;this.cover=cov;
  this.mat=patch(new THREE.MeshLambertMaterial({color:0xffffff}),'terrain3',s=>{
   Object.assign(s.uniforms,{gA:{value:tex.ground},gN:{value:tex.groundN},cov:{value:cov}});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vN3;').replace('#include <begin_vertex>','#include <begin_vertex>\nvN3=normal;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#include <packing>
precision highp sampler2DArray; uniform sampler2DArray gA,gN; uniform sampler2D cov; varying vec3 vN3;`)
   .replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+DAPPLE+'\nvec3 gNrm; float gCan;')
   .replace('#include <map_fragment>',`
 vec2 P=vWP.xz; vec4 cv=texture2D(cov,(P+(vec2(vn(P*1.1),vn(P*1.1+19.))-.5)*2.6+1024.)/2048.); vec3 n0=normalize(vN3);
 float dist=distance(vWP,uE[4].xyz);
 float far=smoothstep(900.,1100.,max(abs(P.x),abs(P.y)));
 float nA=vn(P*.055),nB=vn(P*.31+3.7),nC=vn(P*1.7);
 float con=cv.g,grass=cv.b,road=cv.a; float slope=smoothstep(.80,.66,n0.y+(nB-.5)*.14);
 float shore=1.-smoothstep(17.7,18.9,vWP.y+(nB-.5)*.8);
 float w[6]; 
 w[0]=(1.-grass)*(1.-con)*(1.05+.5*(nB-.5)); w[1]=(1.-grass)*(.42*con+.30*smoothstep(.55,.8,nA)); w[2]=(1.-grass)*con*(.9+.7*(nA-.5));
 w[3]=grass*(1.1+.4*(nB-.5)); w[1]+=grass*smoothstep(.50,.72,nA*.7+nB*.3)*1.25; w[4]=max(road*2.4,shore*2.2)+.0; w[5]=slope*2.6*(1.-road)+smoothstep(.80,.92,nB*.6+nC*.4)*.9*(1.-road)*(1.-grass);
 int a=0,b=1; float wa=-1.,wb=-1.; for(int i=0;i<6;i++){ if(w[i]>wa){b=a;wb=wa;a=i;wa=w[i];}else if(w[i]>wb){b=i;wb=w[i];} }
 vec2 u1=P*.52, u2=mat2(.8,-.6,.6,.8)*P*.41+.37; vec2 dx1=dFdx(u1),dy1=dFdy(u1),dx2=dFdx(u2),dy2=dFdy(u2);
 float m2=smoothstep(.40,.60,vn(P*.33+11.)*.8+nC*.2);
 vec3 ca=mix(textureGrad(gA,vec3(u1,a),dx1,dy1).rgb,textureGrad(gA,vec3(u2,a),dx2,dy2).rgb,m2);
 vec3 cb=mix(textureGrad(gA,vec3(u1,b),dx1,dy1).rgb,textureGrad(gA,vec3(u2,b),dx2,dy2).rgb,m2);
 float ha=dot(ca,vec3(.4)),hb=dot(cb,vec3(.4)); float bl=clamp((wb+hb*.55-wa-ha*.55)*3.+.5,0.,1.)*step(.02,wb);
 vec3 na=textureGrad(gN,vec3(u1,a),dx1,dy1).xyz, nb=textureGrad(gN,vec3(u1,b),dx1,dy1).xyz; vec3 nn=mix(na,nb,bl); nn.xy=nn.xy*2.-1.;
 vec3 g=mix(ca,cb,bl); 
 g*=.72+.42*nA+.16*(nB-.5); g=mix(g,g*vec3(1.05,.97,.84),nB*.6);
 float wet=max(uE[3].w,shore*.8); g*=1.-.45*wet;
 // beyond the map: autumn canopy seen from above
 float c1=vn(P*.05),c2=vn(P*.17+5.),c3=vn(P*.013+2.); vec3 canopy=mix(mix(vec3(.030,.044,.024),vec3(.15,.078,.022),smoothstep(.42,.62,c1*.6+c3*.55)),vec3(.19,.12,.03),smoothstep(.6,.8,c2)*.6)*(.55+.9*c2);
 g=mix(g,canopy,far); 
 diffuseColor.rgb=g; gCan=cv.r*(1.-far); 
 float nk=(1.-smoothstep(30.,140.,dist))*(1.-far)*1.15; gNrm=normalize(n0+vec3(nn.x*nk,0.,-nn.y*nk));
 diffuseColor.rgb*=1.-.38*gCan;`)
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(gNrm,0.)).xyz); vec3 nonPerturbedNormal=normal;');
   shadeSun(s,'dapple(vWP,gCan)');
  });
  this.chunks=[];const idx=new Map();const index=s=>{if(!idx.has(s)){const n=CH/CELL/s+1,a=[],W=n+2;for(let j=0;j<W-1;j++)for(let i=0;i<W-1;i++){const p=j*W+i;a.push(p,p+W,p+1,p+1,p+W,p+W+1)}idx.set(s,new THREE.BufferAttribute(new Uint16Array(a),1))}return idx.get(s)};this.index=index;
  for(let cz=0;cz<NC;cz++)for(let cx=0;cx<NC;cx++){let lo=1e9,hi=-1e9;for(let j=0;j<=32;j+=2)for(let i=0;i<=32;i+=2){const h=at(cx*32+i,cz*32+j);lo=Math.min(lo,h);hi=Math.max(hi,h)}
   const x=cx*CH-HALF,z=cz*CH-HALF;const m=new THREE.Mesh(undefined,this.mat);m.matrixAutoUpdate=false;m.receiveShadow=true;m.frustumCulled=true;m.visible=false;this.group.add(m);
   this.chunks.push({m,cx,cz,x:x+32,z:z+32,sph:new THREE.Sphere(new THREE.Vector3(x+32,(lo+hi)/2,z+32),Math.hypot(46,(hi-lo)/2+2)),geo:{},lod:0})}
  this.outer();
 }
 build(c,s){const n=CH/CELL/s+1,W=n+2,p=new Float32Array(W*W*3),q=new Int8Array(W*W*4);let k=0;for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++,k++){const ii=clamp(i,0,n-1),jj=clamp(j,0,n-1),sk=i!==ii||j!==jj,gx=c.cx*32+ii*s,gz=c.cz*32+jj*s;p[k*3]=gx*CELL-HALF;p[k*3+1]=at(gx,gz)-(sk?1.2*s:0);p[k*3+2]=gz*CELL-HALF;const a=at(gx+1,gz)-at(gx-1,gz),b=at(gx,gz+1)-at(gx,gz-1),l=Math.hypot(a,b,4);q[k*4]=-a/l*127;q[k*4+1]=4/l*127;q[k*4+2]=-b/l*127}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,4,true));g.setIndex(this.index(s));g.boundingSphere=c.sph;return g}
 update(cam,zoom){for(const c of this.chunks){const d=Math.max(0,Math.hypot(c.x-cam.x,c.z-cam.z)-40)/zoom,s=d<150?1:d<420?2:d<800?4:8;if(c.lod!==s){if(!c.geo[s]&&(this.budget=(this.budget??0)+1)>90&&c.lod)continue;c.geo[s]??=this.build(c,s);c.m.geometry=c.geo[s];c.lod=s;c.m.visible=true}}this.budget=0}
 outer(){ // rolling hills to the horizon
  const p=[],n=[],ix=[],rings=26,seg=128;for(let r=0;r<=rings;r++){const R=960+Math.pow(r/rings,1.7)*5200;for(let a=0;a<seg;a++){let x=Math.cos(a/seg*6.28318)*R,z=Math.sin(a/seg*6.28318)*R;const m=Math.max(Math.abs(x),Math.abs(z));if(r<3){const k=(1018+r*40)/m;x*=k;z*=k}else if(m<1160){const k=(1160+r*8)/m;x*=k;z*=k}
   const f=(x,z)=>{const h=rawH(x,z),d=Math.max(Math.abs(x),Math.abs(z))-1024;return h+(d>0?smooth(0,130,d)*10+smooth(700,4000,d)*(120*fbm(x/1500+3,z/1500,3,77)-10):-1.5)};const h=f(x,z);p.push(x,h,z);const e=22,A=f(x+e,z)-f(x-e,z),B=f(x,z+e)-f(x,z-e),l=Math.hypot(A,B,2*e);n.push(-A/l,2*e/l,-B/l)}}
  for(let r=0;r<rings;r++)for(let a=0;a<seg;a++){const b=(a+1)%seg,o=r*seg,q=o+seg;ix.push(o+a,o+b,q+a,q+a,o+b,q+b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);const m=new THREE.Mesh(g,this.mat);m.frustumCulled=false;this.group.add(m);this.outerMesh=m}
}
export function makeWater(envTex){
 const g=new THREE.PlaneGeometry(720,720,1,1);g.rotateX(-Math.PI/2);
 const m=patch(new THREE.MeshLambertMaterial({color:0xffffff}),'water2',s=>{s.uniforms.sky={value:null};m.userData.s=s;
  s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+DAPPLE).replace('#include <opaque_fragment>',`
 vec2 p=vWP.xz; float t=uE[0].w; vec2 w=uE[5].xy; float ds=distance(vWP,uE[4].xyz);
 vec2 g=vec2(0.); float a=.055*(.35+uE[5].z*.16); float f=.55; vec2 q=p-w*t*.35; for(int i=0;i<4;i++){float e=.09/f; float c=vn(q*f+float(i)*3.+t*.25); g+=vec2(vn((q+vec2(e,0.))*f+float(i)*3.+t*.25)-c,vn((q+vec2(0.,e))*f+float(i)*3.+t*.25)-c)/e*a; a*=.52; f*=2.3; q=mat2(.8,-.6,.6,.8)*q+t*.12;}
 g*=1./(1.+ds*.012); vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(vWP-uE[4].xyz),r=reflect(v,n); r.y=abs(r.y);
 float fr=.02+.98*pow(1.-max(dot(-v,n),0.),5.); vec3 up=uE[8].rgb, hz=uE[2].rgb*1.05; vec3 refl=mix(hz,up,smoothstep(.0,.55,r.y));
 refl*=mix(.32,1.,smoothstep(.012,.075,r.y+g.x*.1)); // far shore treeline
 vec3 spec=uE[7].rgb*pow(max(dot(r,uE[0].xyz),0.),420.)*6.; vec3 deep=vec3(.012,.017,.014)*(uE[8].rgb+uE[7].rgb*.25);
 outgoingLight=mix(deep,refl,fr)+spec*fr*3.;
 #include <opaque_fragment>`)});
 const w=new THREE.Mesh(g,m);w.position.set(LAKE.x,WL,LAKE.z);return w}
