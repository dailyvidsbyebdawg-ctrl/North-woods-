// Grass that has been run through stays down. Every hard step of a fleeing or wounded animal bends the grass the way it went; the lane slowly stands up again.
// Kept as a list of marks, and painted into a small picture around the hunter that the grass reads as it is drawn
import * as THREE from 'three';
import {FS} from '../core/env.js';
const N=256,SPAN=160,K=N/SPAN;
export class Trample{
 constructor(){this.d=new Uint8Array(N*N*4);this.wipe();const t=this.t=new THREE.DataTexture(this.d,N,N,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;FS.tmT.value=t;this.p=[];this.cx=1e9;this.cz=1e9;this.dirty=false}
 wipe(){for(let i=0,d=this.d;i<d.length;i+=4){d[i]=d[i+1]=128;d[i+2]=0;d[i+3]=255}}
 // x,z where, dx,dz which way, r half width in meters, s 0..1 how flat
 add(x,z,dx,dz,r,s,now=0){const q=[x,z,dx,dz,r,s,now];this.p.push(q);if(this.p.length>4000)this.p.splice(0,500);this.paint(q)}
 paint([x,z,dx,dz,r,s]){const u=(x-this.cx)*K+N/2-.5,v=(z-this.cz)*K+N/2-.5,R=r*K+.7;if(u<-R||v<-R||u>N+R||v>N+R)return;const d=this.d;for(let j=Math.max(0,Math.ceil(v-R));j<=Math.min(N-1,v+R);j++)for(let i=Math.max(0,Math.ceil(u-R));i<=Math.min(N-1,u+R);i++){const e=Math.hypot(i-u,j-v)/R;if(e>=1)continue;const w=s*Math.min(1,(1-e)*2.2)*255,o=(j*N+i)*4,k=w>d[o+2]?1:.35;if(w<=2)continue;d[o]+=((dx*.5+.5)*255-d[o])*k;d[o+1]+=((dz*.5+.5)*255-d[o+1])*k;d[o+2]=Math.max(d[o+2],w)}this.dirty=true}
 update(x,z,now){const old=Math.hypot(x-this.cx,z-this.cz)>28;if(old){this.cx=Math.round(x/8)*8;this.cz=Math.round(z/8)*8;this.wipe();for(const q of this.p)this.paint(q);this.dirty=true;FS.tmC.value.set(this.cx,this.cz,1/SPAN,this.p.length?1:0)}if(this.dirty){this.dirty=false;FS.tmC.value.w=this.p.length?1:0;this.t.needsUpdate=true}}
 clear(){this.p.length=0;this.wipe();this.dirty=true;FS.tmC.value.w=0}
}
