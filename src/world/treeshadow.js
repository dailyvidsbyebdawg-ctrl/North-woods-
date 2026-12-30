// Trees, brush and rocks stand still, so their shadows do not need drawing again and again. They are drawn a share at a time into a picture of their own,
// a little wider than the detailed shadow box, and that picture is laid into the real shadow map in one go. Animals and camp are then drawn on top as always.
// If the box ever jumps further than the picture reaches (a scope swung far away), everything is drawn directly for that moment.
import * as THREE from 'three';
const V=THREE.Vector3,NEAR=1,FAR=260,BACK=130;
export class TreeShadow{
 constructor(forest,under,sky,scene){this.f=forest;this.sky=sky;this.scene=new THREE.Scene();this.scene.matrixWorldAutoUpdate=false;const dep=forest.mats.depS;const solid=new THREE.MeshDepthMaterial({side:THREE.BackSide});solid.colorWrite=dep.colorWrite=false;
  const twin=(m,mat)=>{const t=new THREE.InstancedMesh(m.geometry,mat,1);t.instanceMatrix=m.instanceMatrix;t.frustumCulled=false;t.visible=false;t.matrixAutoUpdate=false;this.scene.add(t);return{t,m}};
  // twelve or so kinds of thing, dealt into five shares of about the same work
  const T=forest.inst.map(l=>l[1].userData.shadow);this.trees=T;this.low=[];under.group.traverse(m=>{if(m.isInstancedMesh&&m.castShadow)this.low.push(m)});
  this.steps=[[0,7],[1,6],[2,5],[3,4]].map(a=>a.map(i=>twin(T[i],dep)));this.steps.push(this.low.map(m=>twin(m,m.customDepthMaterial?dep:solid)));
  this.cam=new THREE.OrthographicCamera(-1,1,1,-1,NEAR,FAR);this.front=null;this.back=null;this.k=-1;this.direct=true;this.free=[];
  this.u={t:{value:null},o:{value:new THREE.Vector3},n:{value:new THREE.Vector2}};
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  this.lay=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));this.lay.customDepthMaterial=new THREE.ShaderMaterial({uniforms:this.u,depthTest:true,depthWrite:true,side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float; uniform highp sampler2D t; uniform vec3 o; uniform vec2 n; void main(){ivec2 p=ivec2(gl_FragCoord.xy+o.xy); if(p.x<0||p.y<0||p.x>=int(n.x)||p.y>=int(n.x))discard; float d=texelFetch(t,p,0).r; if(d>=1.)discard; gl_FragDepth=clamp(d+o.z,0.,1.); gl_FragColor=vec4(1.);}'});this.lay.customDepthMaterial.colorWrite=false;
  this.lay.castShadow=true;this.lay.frustumCulled=false;this.lay.layers.set(1);this.lay.matrixAutoUpdate=false;scene.add(this.lay)}
 target(n){let r=this.free.find(q=>q.width===n);if(r){this.free.splice(this.free.indexOf(r),1);return r}for(const q of this.free){q.depthTexture.dispose();q.dispose()}this.free=[];const d=new THREE.DepthTexture(n,n,THREE.UnsignedShortType);d.minFilter=d.magFilter=THREE.NearestFilter;r=new THREE.WebGLRenderTarget(n,n,{format:THREE.RedFormat,type:THREE.UnsignedByteType,depthTexture:d,generateMipmaps:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});r.scissorTest=false;return r}
 // the two sideways directions of the shadow box for sun direction d
 static basis(d){const x=new V(d.z,0,-d.x).normalize();return[x,new V().crossVectors(d,x)]}
 // Put the box on whole shadow dots, so the edges of shadows never crawl while walking
 static snap(c,d,tx){const [X,Y]=TreeShadow.basis(d),u=c.dot(X),v=c.dot(Y);return c.clone().addScaledVector(X,Math.round(u/tx)*tx-u).addScaledVector(Y,Math.round(v/tx)*tx-v)}
 begin(c,d,R,N){const M=Math.round(N/16),n=N+2*M,tx=2*R/N,[X,Y]=TreeShadow.basis(d);if(this.back)this.free.push(this.back.rt);this.back={c:TreeShadow.snap(c,d,tx),d:d.clone(),R,N,M,n,X,Y,W:R*n/N,rt:this.target(n)};this.k=0;this.f.casters(this.back.c.x,this.back.c.z,this.back.W,this.back.d);this.listed=this.back}
 step(R,warm){const b=this.back;if(!b)return;const C=this.cam;C.left=-b.W;C.right=b.W;C.top=b.W;C.bottom=-b.W;C.updateProjectionMatrix();C.position.copy(b.c).addScaledVector(b.d,BACK);C.up.set(0,1,0);C.lookAt(b.c);C.updateMatrixWorld();
  this.steps.forEach((s,i)=>s.forEach(({t,m})=>{t.count=warm?Math.max(1,m.count):m.count;t.visible=i===this.k&&t.count>0}));const old=R.getRenderTarget(),ac=R.autoClear,sm=R.shadowMap.enabled,G=R.getContext(),cc=R.getClearColor(new THREE.Color),ca=R.getClearAlpha();R.autoClear=false;R.shadowMap.enabled=false;G.depthRange(0,1);R.setRenderTarget(b.rt);if(this.k===0)R.clear();R.render(this.scene,C);R.setRenderTarget(old);R.autoClear=ac;R.shadowMap.enabled=sm;R.setClearColor(cc,ca);
  if(++this.k>=this.steps.length){if(this.front)this.free.push(this.front.rt);this.front=b;this.back=null;this.k=-1}}
 // Decide for this frame. c = where the shadows should be centered, d = direction to the sun, R = half width of the box, N = dots across.
 // Returns the center and sun direction the shadow map must use
 place(c,d,R,N){let f=this.front;const fits=q=>q&&q.R===R&&q.N===N&&q.d.dot(d)>.99993;const off=q=>{const s=TreeShadow.snap(c,q.d,2*R/N),e=s.clone().sub(q.c),tx=2*R/N;return{s,x:Math.round(e.dot(q.X)/tx),y:Math.round(e.dot(q.Y)/tx),z:e.dot(q.d)/(FAR-NEAR)}};let o=fits(f)?off(f):null;if(o&&(Math.abs(o.x)>f.M||Math.abs(o.y)>f.M))o=null;
  if(this.back&&(!fits(this.back)||(e=>Math.abs(e.x)>this.back.M*.8||Math.abs(e.y)>this.back.M*.8)(off(this.back)))){this.free.push(this.back.rt);this.back=null;this.k=-1}
  this.want=[c.clone(),d.clone(),R,N];this.direct=!o;let s;if(o){s=o.s;this.u.t.value=f.rt.depthTexture;this.u.o.value.set(f.M+o.x,f.M+o.y,o.z);this.u.n.value.set(f.n,0);this.lay.customDepthMaterial.uniformsNeedUpdate=true;d=f.d}else s=TreeShadow.snap(c,d,2*R/N);
  this.lay.visible=!this.direct;for(const m of this.trees)m.visible=this.direct&&m.count>0;for(const m of this.low)m.castShadow=this.direct;return[s,d]}
 // A share of the next picture. Called on the frames when the shadow map itself is left alone
 work(R){if(!this.want)return;if(!this.back)this.begin(...this.want);this.step(R)}
 // drawing directly needs a list of trees too
 need(){const [c,d,R]=this.want,l=this.listed;if(!l||Math.hypot(l.c.x-c.x,l.c.z-c.z)>3||l.W<R||l.d.dot(d)<.9995){if(this.back){this.free.push(this.back.rt);this.back=null;this.k=-1}this.listed={c:c.clone(),W:R+4,d:d.clone()};this.f.casters(c.x,c.z,R+4,d);for(const m of this.trees)m.visible=m.count>0}}
 // everything at once, behind the loading screen
 all(R,warm){if(!this.want)return;if(this.back){this.free.push(this.back.rt);this.back=null}this.begin(...this.want);while(this.back)this.step(R,warm)}
 lost(){this.front=this.back=null;this.free=[];this.k=-1;this.u.t.value=null;this.listed=null}
}
