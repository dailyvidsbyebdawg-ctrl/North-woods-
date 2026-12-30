// Slow-motion bullet camera. Plays only for shots that drop the animal where it stands.
import * as THREE from 'three';
import {channel,bulletMesh,recovered} from './fx.js';
import {clamp,lerp,smooth} from '../core/util.js';
import {heightAt} from '../world/terrain.js';
import {E} from '../core/env.js';
import * as A from '../core/audio.js';
const V=THREE.Vector3;
export class Cine{
 constructor(scene,cam,env,shot,ev,done){Object.assign(this,{scene,cam,shot,ev,done});this.t=0;this.b=ev.b;const r=ev.r;this.g=new THREE.Group();scene.add(this.g);this.bul=bulletMesh(shot.load,env,96,1);this.bul.traverse(o=>{if(o.isMesh)o.material.envMapIntensity=.7});this.g.add(this.bul);this.ch=channel(r);this.ch.visible=false;this.g.add(this.ch);this.pts=shot.pts;this.P=r.path.filter(p=>p.t!=='air');const d=ev.d;this.d=new V(d.x,d.y,d.z);this.side=new V(-d.z,0,d.x).normalize();const L=this.pts.at(-1).t;this.tf=clamp(L*3.6,1.1,2.4);const len=this.P.length*.002;this.ti=clamp(1.7+len*2.4,2.2,3.6);this.th=1.7;this.pt=innerWidth<innerHeight;this.cam.fov=this.pt?56:38;this.cam.updateProjectionMatrix();this.ex=r.exit?new V(r.exit.x,r.exit.y,r.exit.z):null;A.whoosh(this.tf*.9);this.last=new V;this.c=new V;this.q=new V;
  // look from whichever side is clear
  this.b.lod('high')}
 at(t){const P=this.pts;let i=1;while(i<P.length-1&&P[i].t<t)i++;const a=P[i-1],b=P[i],f=clamp((t-a.t)/Math.max(1e-6,b.t-a.t));return this.q.set(lerp(a.x,b.x,f),lerp(a.y,b.y,f),lerp(a.z,b.z,f))}
 update(dt){this.t+=dt;const t=this.t,cam=this.cam,up=new V(0,1,0);let look=this.c,pos=new V;
  if(t<this.tf){const f=t/this.tf,e=f<.5?f*.92:lerp(.46,1,Math.pow((f-.5)/.5,.72)),p=this.at(this.pts.at(-1).t*e);this.bul.position.copy(p);this.orient(this.d,t*40);this.bul.scale.setScalar(1.5);const k=smooth(0,.8,f);pos.copy(p).addScaledVector(this.d,-lerp(.26,.10,k)).addScaledVector(this.side,lerp(.07,.135,k)*(this.pt?.5:1)).addScaledVector(up,lerp(.05,.028,k));look.copy(p).addScaledVector(this.d,lerp(1.2,this.pt?.05:.16,k));E[40]=0;this.xr=0}
  else if(t<this.tf+this.ti){if(!this.hit){this.hit=1;this.b.xray(1);A.impact(this.ev.r.bones.length?'bone':'flesh',0,1.2);A.thud(0,.8)}const f=(t-this.tf)/this.ti,e=smooth(0,1,Math.pow(f,.85)),i=Math.min(this.P.length-1,Math.floor(e*(this.P.length-1))),p=this.P[i];this.bul.position.set(p.x,p.y,p.z);this.orient(this.d,t*14);if(p.o>.15&&!this.mush){this.mush=1}const o=p.o;if(this.mush&&(this.lo===undefined||Math.abs(o-this.lo)>.12)){this.lo=o;this.g.remove(this.bul);const nb=recovered(this.shot.load,{...this.ev.r,ratio:p.d/(this.P[0].d||p.d)<1?1:Math.max(1,p.d/(this.shot.load?this.ev.r.exp/this.ev.r.ratio*.0254:.007)),open:o},this.bul.children[0]?.material.envMap,o);nb.position.copy(this.bul.position);this.bul=nb;this.g.add(nb);this.orient(this.d,t*14)}this.bul.scale.setScalar(1.7);
   this.ch.visible=true;const n=this.ch.pc.geometry.index.count,seg=n/Math.max(1,Math.ceil(e*999)/999);this.ch.pc.geometry.setDrawRange(0,Math.floor(n*e/96)*96);if(this.ch.tc)this.ch.tc.geometry.setDrawRange(0,Math.floor(n*e/96)*96);if(this.ch.tc)this.ch.tc.material.opacity=.16;this.xr=smooth(0,.12,f);const R=this.b.len;pos.copy(this.bul.position).addScaledVector(this.side,R*lerp(.34,.62,smooth(0,.5,f))*1.1).addScaledVector(this.d,-R*lerp(.30,.50,smooth(0,.6,f))).addScaledVector(up,R*lerp(.10,.22,f));look.lerp(new V(this.b.x,this.bul.position.y,this.b.z).lerp(this.bul.position,.62),1-Math.exp(-dt*7))}
  else{const f=(t-this.tf-this.ti)/this.th;if(!this.fell){this.fell=1;this.onHit?.();}this.b.kit.wounds.xray.value=1;if(this.ch.tc)this.ch.tc.material.opacity=.16*(1-smooth(0,.5,f));const c=new V(this.b.x,this.b.y+this.b.hgt*.55,this.b.z);if(f<.62){this.xr=1;const R=this.b.len;pos.copy(this.lastPos).addScaledVector(this.side,dt*R*.10).addScaledVector(up,dt*.1);look.lerp(c,1-Math.exp(-dt*2.4));this.bul.visible=!this.ev.r.exit}else{if(this.xr){this.xr=0;this.b.xray(0);this.g.visible=false}const R=this.b.len;pos.copy(this.lastPos).addScaledVector(this.side,dt*R*.5).addScaledVector(up,dt*.15);look.lerp(c,1-Math.exp(-dt*4))}if(f>=1){this.end();return}}
  const gy=heightAt(pos.x,pos.z)+.25;if(pos.y<gy)pos.y=gy;(this.lastPos??=new V).copy(pos);cam.position.copy(pos);cam.up.set(0,1,0);cam.lookAt(look);E[40]=this.xr||0}
 orient(d,s){this.bul.quaternion.setFromUnitVectors(new V(0,1,0),d).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),s))}
 get slow(){return this.t<this.tf+this.ti?0:.42}
 end(){if(this.over)return;this.over=1;E[40]=0;if(!this.fell){this.fell=1;this.onHit?.()}this.b.xray(0);this.scene.remove(this.g);this.done()}
}
