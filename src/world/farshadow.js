// Tree shadows beyond the detailed ones. Every tree within 150 m is drawn as two flat cards, seen from the sun, into one wide shadow picture.
// It is redrawn only when you have walked a few steps or the sun has moved, so it costs next to nothing, and the detailed shadows blend into it.
import * as THREE from 'three';
import {FS} from '../core/env.js';
import {SAV,JUR} from './terrain.js';
const RF=150,PX=1024,DEEP=300,V=THREE.Vector3;
export class FarShadow{
 constructor(forest,max=14000){this.f=forest;const d=new THREE.DepthTexture(PX,PX,THREE.UnsignedIntType);d.compareFunction=THREE.LessEqualCompare;d.minFilter=d.magFilter=THREE.LinearFilter;this.rt=new THREE.WebGLRenderTarget(PX,PX,{depthTexture:d,generateMipmaps:false});FS.fsT.value=d;this.max=max;
  const g=this.g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0,-.5,0,1,.5,0,1,-.5,1,1,.5,1,1],3));g.setIndex([0,1,2,2,1,3,4,5,6,6,5,7]);this.a=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.b=new THREE.InstancedBufferAttribute(new Float32Array(max*2),2);this.a.setUsage(THREE.DynamicDrawUsage);this.b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iP',this.a);g.setAttribute('iR',this.b);
  // where the crown sits and how wide it is, by kind of tree
  const crown=SAV?[.78,.80]:[.62,.62];
  this.m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{iA:{value:forest.iA.texture},dim:{value:forest.dim.map(d=>new V(...d))},r:{value:new V},nzT:FS.nzT},
   vertexShader:`attribute vec4 iP; attribute vec2 iR; uniform vec3 dim[8],r; varying vec3 vU; varying float vK; void main(){int ty=int(iR.y+.5); vec3 D=dim[ty]*iP.w; vec3 p=iP.xyz; vK=fract(sin(dot(iP.xz,vec2(12.98,78.23)))*43758.5); if(position.z<.5){p+=r*position.x*2.*D.x+vec3(0.,position.y*D.y+D.z,0.); vU=vec3((float(ty)+.5+position.x*.985)/8.,(floor(vK*4.)+position.y*.99+.005)*.25,0.);}else{float w=D.x*2.*${crown[1].toFixed(2)}; p+=vec3(position.x*w,D.y*${crown[0].toFixed(2)},(position.y-.5)*w); vU=vec3(position.x*2.,position.y*2.-1.,1.);} gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform sampler2D iA,nzT; varying vec3 vU; varying float vK; void main(){if(vU.z<.5){if(texture2D(iA,vU.xy).a<.36)discard;}else{float n=textureLod(nzT,vU.xy*.011+vec2(vK,vK*7.3),0.).r; if(length(vU.xy)+n*.75>1.12)discard;} gl_FragColor=vec4(1.);}`});this.m.colorWrite=false;
  const me=new THREE.Mesh(g,this.m);me.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(me);this.cam=new THREE.OrthographicCamera(-RF,RF,RF,-RF,1,DEEP*2);this.c=new V(1e9,0,0);this.d=new V}
 // c: the point the shadows should surround; d: direction to the sun
 update(R,c,d,strength){FS.fsC.value.set(c.x,c.y,c.z,RF-10);FS.fsP.value.set(1.6/PX,strength,0,0);if(strength<=0)return false;if(Math.hypot(c.x-this.c.x,c.z-this.c.z)<9&&this.d.dot(d)>.999985)return false;this.c.copy(c);this.d.copy(d);
  const h=Math.hypot(d.x,d.z)||1,rx=-d.z/h,rz=d.x/h,far=Math.min(110,(SAV?15:JUR?36:24)*h/d.y),t=this.f.t,A=this.a.array,B=this.b.array,ex=d.x/h,ez=d.z/h;let n=0;this.f.each(c.x+ex*far*.5,c.z+ez*far*.5,RF+far*.5,o=>{if(n>=this.max)return false;A[n*4]=t[o];A[n*4+1]=t[o+1];A[n*4+2]=t[o+2];A[n*4+3]=t[o+3];B[n*2]=t[o+4];B[n*2+1]=t[o+5];n++});this.g.instanceCount=n;this.n=n;for(const [a,k]of[[this.a,4],[this.b,2]]){a.clearUpdateRanges();a.addUpdateRange(0,n*k);a.needsUpdate=true}
  this.m.uniforms.r.value.set(rx,0,rz);const C=this.cam,tx=2*RF/PX;C.up.set(0,1,0);C.position.copy(d);C.lookAt(0,0,0);C.updateMatrixWorld();const e=C.matrixWorld.elements,X=new V(e[0],e[1],e[2]),Y=new V(e[4],e[5],e[6]),u=c.dot(X),v=c.dot(Y),p=c.clone().addScaledVector(X,Math.round(u/tx)*tx-u).addScaledVector(Y,Math.round(v/tx)*tx-v);C.position.copy(p).addScaledVector(d,DEEP);C.updateMatrixWorld();
  FS.fsM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5-.7/(DEEP*2),0,0,0,1).multiply(C.projectionMatrix).multiply(C.matrixWorldInverse);const old=R.getRenderTarget(),ac=R.autoClear;R.autoClear=true;R.setRenderTarget(this.rt);R.render(this.sc,C);R.setRenderTarget(old);R.autoClear=ac;return true}
}
