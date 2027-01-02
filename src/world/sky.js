// Real captured skies blended through the day, matched sun, haze and exposure.
import * as THREE from 'three';
import {clamp,lerp,smooth,TAU,noise2} from '../core/util.js';
import {E,setE} from '../core/env.js';
import {WL,AK,SAV,TEX,JUR,coverAt} from './terrain.js';
const K=[[5.4,'dawn',2,.20,0,[1,.6,.4]],[6.7,'sunrise',3,.42,1.1,[1,.50,.26]],[8.3,'morning',19,.80,8.5,[1,.84,.64]],[10,'mid_morning',34,1,12,[1,.93,.83]],[12,'noon',42,1.05,13,[1,.95,.88]],[14,'afternoon',35,1,12,[1,.93,.83]],[15.8,'late_afternoon',18,.80,8.8,[1,.80,.56]],[17.1,'sunset',5,.42,2.6,[1,.50,.24]],[18,'dusk_1',2,.16,0,[.8,.6,.6]],[19,'dusk_1',1,.07,0,[.7,.6,.7]]];
export const WEATHER={clear:{n:'Clear',sun:1,sky:1,fog:.00042,mist:.012,cloud:0,wind:1},partly:{n:'Broken cloud',sun:.92,sky:1.05,fog:.0005,mist:.008,cloud:1,wind:1.35},overcast:{n:'Overcast',sun:.10,sky:.80,fog:.0011,mist:.006,cloud:2,wind:1.15},fog:{n:'Ground fog',sun:.22,sky:.85,fog:.0045,mist:.045,cloud:3,wind:.35},rain:{n:'Light rain',sun:.04,sky:.58,fog:.0024,mist:.012,cloud:2,wind:1.5,wet:1}};
export class Sky{
 constructor(base,meta,scene){this.base=base;this.meta=meta;this.tex={};this.loader=new THREE.TextureLoader();
  const g=new THREE.SphereGeometry(1,48,32);this.u={a:{value:null},b:{value:null},m:{value:0},ga:{value:1},gb:{value:1},ya:{value:0},yb:{value:0},uE:{value:E}};
  this.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:this.u,depthWrite:false,depthTest:true,side:THREE.BackSide,fog:false,vertexShader:`varying vec3 d; void main(){d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww;}`,
   fragmentShader:`uniform sampler2D a,b; uniform float m,ga,gb,ya,yb; uniform vec4 uE[12]; varying vec3 d;
   vec3 S(sampler2D t,float g,float y,vec3 v){float th=atan(v.z,v.x)/6.2831853+y; vec2 q=vec2(fract(th),clamp(asin(clamp(v.y,0.,1.))/1.5707963,.004,.998)); vec2 dx=vec2(length(fwidth(v.xz))*.16); float N=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))+uE[10].z)*6.2832; vec2 o=vec2(cos(N),sin(N))*vec2(.0055,.011),w=vec2(-o.y*.5,o.x*2.); vec3 c=(textureLod(t,q+o,0.).rgb+textureLod(t,q-o,0.).rgb+textureLod(t,q+w*.5,0.).rgb+textureLod(t,q-w*.5,0.).rgb)*.25; return pow(c,vec3(2.2))*g;}
   void main(){vec3 v=normalize(d); vec3 c=mix(S(a,ga,ya,v),S(b,gb,yb,v),m); float s=max(dot(v,uE[0].xyz),0.); c+=uE[1].rgb*pow(s,900.)*8.; 
   float T=exp(-(uE[2].w*2600.+uE[3].x*60.)/(1.+max(v.y,0.)*26.)); vec3 air=uE[2].rgb+uE[1].rgb*(pow(s,uE[1].w)*.75+pow(s,3.)*.25); c=mix(air,c,v.y<0.?0.:T); gl_FragColor=vec4(c,1.);}`}));
  this.mesh.frustumCulled=false;this.mesh.renderOrder=5;scene.add(this.mesh);
  this.sun=new THREE.DirectionalLight(0xffffff,1);this.sun.castShadow=true;const c=this.sun.shadow;c.mapSize.set(2048,2048);c.camera.near=1;c.camera.far=260;c.bias=-.0006;c.normalBias=.06;c.radius=2.2;scene.add(this.sun,this.sun.target);
  this.hemi=new THREE.HemisphereLight(0xffffff,0x443322,1);scene.add(this.hemi);scene.fog=new THREE.FogExp2(0x888888,.001);
  this.time=7.2;this.weather='clear';this.dir=new THREE.Vector3(0,1,0);this.exposure=1;this.sunI=0}
 load(n){return this.tex[n]??=(()=>{const o={t:null};this.loader.load(this.base+n+'.webp',t=>{t.colorSpace=THREE.NoColorSpace;t.wrapS=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;o.t=t});return o})()}
 name(k,c){return c===2?'overcast':c===3?(k[0]<15?'misty_morning':'overcast'):c===1?(k[0]<7.5||k[0]>16.5?'kloppenheim_06':'48d_partly_cloudy'):k[1]}
 async ready(){this.update(0,{x:0,y:0,z:0},1);const a=[...Object.values(this.tex)];while(a.some(o=>!o.t))await new Promise(r=>setTimeout(r,30));this.update(0,{x:0,y:0,z:0},1)}
 update(dt,cam,zoom,focus){const t=clamp(this.time,5.4,19),W=WEATHER[this.weather];let i=0;while(i<K.length-2&&K[i+1][0]<=t)i++;const A=K[i],B=K[i+1],f=clamp((t-A[0])/(B[0]-A[0]));
  const na=this.name(A,W.cloud),nb=this.name(B,W.cloud),ta=this.load(na),tb=this.load(nb);if(!ta.t||!tb.t){if(!this.u.a.value)return}else{this.u.a.value=ta.t;this.u.b.value=tb.t;this.u.m.value=smooth(.1,.9,f)}
  const ma=this.meta[na],mb=this.meta[nb],lum=m=>m.avg[0]*.21+m.avg[1]*.72+m.avg[2]*.07;const La=A[3]*W.sky,Lb=B[3]*W.sky;const ga=La/lum(ma),gb=Lb/lum(mb),m=this.u.m.value;this.u.ga.value=ga*ma.max;this.u.gb.value=gb*mb.max;
  const el=(SAV?Math.min(66,lerp(A[2],B[2],f)*(TEX?1.12:1.55)):JUR?Math.min(68,lerp(A[2],B[2],f)*1.55):lerp(A[2],B[2],f)*(AK?.80:1))*Math.PI/180,az=lerp(-1.25,1.35,(t-5.4)/13.6)+Math.PI/2;this.dir.set(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az));
  this.u.ya.value=ma.az/360-az/TAU;this.u.yb.value=mb.az/360-az/TAU;
  const I=lerp(A[4],B[4],f)*W.sun,sc=A[5].map((v,j)=>lerp(v,B[5][j],f)),cl=W.cloud===1?.55+.45*smooth(.3,.6,noise2(performance.now()/26000,3)):1;this.sunI=I*cl;this.sun.color.setRGB(...sc);this.sun.intensity=I*cl;
  const mixc=(k)=>[0,1,2].map(j=>lerp(ma[k][j]*ga,mb[k][j]*gb,m));const av=mixc('avg'),hz=mixc('hz');
  const g=av.map((v,j)=>v*.17*[1.15,.95,.7][j]+I*cl*sc[j]*.035*Math.max(.1,Math.sin(el))*[1.2,.9,.6][j]);this.hemi.color.setRGB(...av);this.hemi.groundColor.setRGB(...g);this.hemi.intensity=Math.PI*(JUR?1.22:.86);
  const fc=hz.map((v,j)=>lerp(v,av[j],.45)*.62);if(AK){fc[0]*=.94;fc[2]*=1.05}else if(JUR){fc[0]*=.95;fc[2]*=.97}else if(TEX){fc[0]*=1.02;fc[2]*=.96}else if(SAV){fc[0]*=1.06;fc[1]*=.98;fc[2]*=.90}const early=TEX?.6*(1-smooth(6,8.4,t)):SAV?.35*(1-smooth(6,8,t)):1-smooth(6.2,10.2,t)+.45*smooth(16.4,18,t);const mist=W.mist*(W.cloud===3?1:early)*.55;
  setE(0,this.dir.x,this.dir.y,this.dir.z,(E[3]+dt)%4000);setE(1,sc[0]*I*cl*.055,sc[1]*I*cl*.055,sc[2]*I*cl*.055,14);setE(2,...fc,W.fog*(AK?(W.cloud<2?.34:.8):TEX?1.1:SAV?1.35:JUR?(W.cloud<2?.95:1):1));setE(3,mist,WL+4,.085,W.wet||0);setE(4,cam.x,cam.y,cam.z);setE(7,sc[0]*I*cl/Math.PI,sc[1]*I*cl/Math.PI,sc[2]*I*cl/Math.PI,0);setE(8,...av,0);E[39]=zoom;
  // auto exposure: eyes adapt, but dusk still feels like dusk
  const bright=lerp(La,Lb,f)*1.0+I*cl*Math.max(.12,Math.sin(el))*.16;this.exposure=.78/Math.pow(bright+.03,.72);
  // under the jungle roof the eye opens up, or game standing in the shade is lost
  if(JUR){const c=coverAt(cam.x,cam.z,0);this.roof=lerp(this.roof??c,c,1-Math.exp(-Math.min(dt,.2)*1.1));this.exposure*=1+.26*this.roof}
  // Shadow box: how wide, and where. The width goes in steps so a sweep of the scope does not change it every frame
  let R=44;if(focus){const w=clamp(24+focus.d*.15,28,64),S=[28,35,44,54,64];R=this.R&&w<this.R*1.16&&w>this.R*.78&&S.includes(this.R)?this.R:S.reduce((a,b)=>Math.abs(b-w)<Math.abs(a-w)?b:a)}const Rw=this.R!==R;this.R=R;
  // Through a scope the box stays put until the crosshair has wandered a good part of its width, so breathing and sway never move it
  let c={x:cam.x,y:cam.y-1.6,z:cam.z};if(focus){const h=this.hc;if(!h||Rw||Math.hypot(focus.x-h.x,focus.z-h.z)>R*.4||Math.abs(focus.y-h.y)>R*.3)this.hc={x:focus.x,y:focus.y,z:focus.z};c=this.hc}else this.hc=null;const sh=this.sun.shadow.camera;const Rm=R+4;if(sh.right!==Rm){sh.left=-Rm;sh.right=Rm;sh.top=Rm;sh.bottom=-Rm;sh.updateProjectionMatrix()}
  let sd=this.dir.clone();if(sd.y<.16){sd.y=.16;sd.normalize()}this.sd=sd;this.shade=this.sun.shadow.intensity=smooth(.15,1.1,this.sunI);let p=new THREE.Vector3(c.x,c.y,c.z);if(this.trees)[p,sd]=this.trees.place(p,sd,Rm,this.sun.shadow.mapSize.x);this.sun.position.copy(p).addScaledVector(sd,130);this.sun.target.position.copy(p);setE(6,c.x,c.y,c.z,R);
 }
}
