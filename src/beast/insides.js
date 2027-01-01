// The real insides: skeleton, organs and muscle as detailed models on the animal's own bones, with the damage of every shot worked into the tissue.
// Each set is one file. Pictures are only on the graphics chip while someone is looking.
import * as THREE from 'three';
import {BASE,unpack} from '../core/assets.js';
import {upload,compile,isLive} from '../core/warm.js';
import {clamp,smooth} from '../core/util.js';
import {CUT,CUTF} from './cut.js';
const V=THREE.Vector3,SETS={},HITS=3,COLS=96;
/* ---------- files */
const read=n=>fetch(BASE+`anat/${n}.bin`).then(r=>{if(!r.ok)throw Error('No insides for '+n);return r.arrayBuffer().then(unpack)}).then(f=>{const hl=new DataView(f).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(f,4,hl))),o=4+hl;return{f,h,o,at:(T,a)=>new T(f,o+a[0],a[1]/T.BYTES_PER_ELEMENT)}});
// Eight sets hold the pictures and the build of every part. Each animal has its own shape of one of them
const SRC={},src=n=>SRC[n]??=read(n).catch(e=>{delete SRC[n];throw e}),PICS={};
const kind=t=>/rib|bone|spine|scapula|skull|legbone/.test(t)?1:/lung|airsac/.test(t)?2:t==='gut'?3:/liver|spleen|kidney/.test(t)?4:0;
export function fetchSet(n){return SETS[n]??=(async()=>{const me=await src(n),R=me.h.base===n?me:await src(me.h.base),bn=me.h.base;const S={n,L:{},b:PICS[bn]??={n:bn,R,pic:{},on:null,use:0}};
 me.h.layers.forEach((l,q)=>{const r=R.h.layers[q],g=new THREE.BufferGeometry,p=me.at(Uint16Array,l.P),P=new Float32Array(l.v*3);for(let i=0;i<P.length;i++){const k=i%3;P[i]=l.lo[k]+p[i]/65535*(l.hi[k]-l.lo[k])}
  const nn=me.at(Int8Array,l.N),N=new Int8Array(l.v*4);for(let i=0;i<l.v;i++){N[i*4]=nn[i*3];N[i*4+1]=nn[i*3+1];N[i*4+2]=nn[i*3+2]}const I=R.at(Uint16Array,r.I);
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(R.at(Uint16Array,r.U),2,true));g.setAttribute('skinWeight',new THREE.BufferAttribute(me.at(Uint8Array,l.W),4,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(me.at(Uint8Array,l.J),4));g.setIndex(new THREE.BufferAttribute(I,1));
  // what each point is made of: 0 soft, 1 bone, 2 lung, 3 gut, 4 liver and other dark organs
  const K=new Uint8Array(l.v);for(const p of r.parts)K.fill(kind(p.t),p.v0,p.v0+p.vn);g.setAttribute('aK',new THREE.BufferAttribute(K,1));
  let split=I.length;const a=r.parts.findIndex(p=>kind(p.t)===2);if(a>=0)split=r.parts[a].i0;g.addGroup(0,split,0);if(split<I.length)g.addGroup(split,I.length-split,1);S.L[l.k]={g,l:{...l,parts:r.parts,ns:r.ns}}});return ON[n]=S})().catch(e=>{delete SETS[n];throw e})}
const ON={};
const tex=async(b,a,srgb)=>{const im=await createImageBitmap(new Blob([new Uint8Array(b.R.f,b.R.o+a[0],a[1])],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new THREE.Texture(im);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
// Bring one layer's pictures in; they are shared by every animal of the set
export function pictures(S,k){const b=S.b;return b.pic[k]??=(async()=>{const l=b.R.h.layers.find(q=>q.k===k),[c,n]=await Promise.all([tex(b,l.c,1),tex(b,l.n,0)]),box={c,n};const on=isLive();await upload({traverse:f=>f({material:{map:c,normalMap:n}})});/* the chip has its copy now; let go of ours */if(on)for(const t of[c,n])t.image.close?.();return(b.on??={})[k]=box})().catch(e=>{delete b.pic[k];throw e})}
// The scope is on one: have everything on the chip before the shot
export const ready=(n,now)=>isLive()&&fetchSet(n).then(S=>{S.b.seen=now;return Promise.all(['skeleton','organs','muscle'].map(k=>pictures(S,k)))}).catch(()=>{});
export const setNow=n=>{const S=ON[n];return S?.b.on?.organs&&S.b.on.skeleton?S:null};
// Nobody is looking any more: give the memory back
export function rest(now){for(const n in PICS){const b=PICS[n];if(b.use>0){b.seen=now;continue}if(b.on&&now-(b.seen??=now)>12){for(const k in b.on){for(const t of[b.on[k].c,b.on[k].n]){t.dispose();t.image?.close?.()}delete b.pic[k]}b.on=null}}}
/* ---------- drawing */
const NOISE=`float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const HEAD=`uniform sampler2D uTr; uniform vec4 uTa[${HITS}]; uniform vec3 uTd[${HITS}],uTu[${HITS}],uTv[${HITS}]; uniform vec2 uTt[${HITS}]; uniform float uSz,uMus;
vec4 trk(int i,float s){float f=clamp(s/uTa[i].w,0.,1.)*${COLS-1}.;float a=floor(f);return mix(texelFetch(uTr,ivec2(int(a),i),0),texelFetch(uTr,ivec2(min(${COLS-1},int(a)+1),i),0),f-a);}
`;
const VERT=`#include <begin_vertex>
 vRp=position; vK=aK; vPul=0.; if(aK>.5&&aK<1.5&&uMus!=0.&&position.y>uMus){ float up=smoothstep(uMus+.02,uMus+.30*uSz,position.y); transformed.z*=.86; transformed.y+=mix(.014,-.016,up)*uSz; }
 if(aK<.5||aK>1.5)for(int i=0;i<${HITS};i++){ if(uTa[i].w<=0.||uTt[i].y<=0.)continue; vec3 q=position-uTa[i].xyz; float s=dot(q,uTd[i]); if(s<-.04||s>uTa[i].w+.02)continue; float g=(uTt[i].x-s)*uTt[i].y; if(g<=0.||g>1.45)continue;
  float pu=g<.30?sin(g/.30*1.5708):g<1.?pow(max(0.,cos((g-.30)/.70*1.5708)),1.25):.16*sin((g-1.)/.45*3.1416); vec4 m=trk(i,s); vec3 r=q-uTd[i]*s-uTu[i]*m.x-uTv[i]*m.y; float l=max(length(r),1e-4),R=m.w*pu*.80; transformed+=r/l*(sqrt(l*l+R*R)-l); vPul=max(vPul,pu*smoothstep(m.w*2.2,0.,l)); }`;
// Where bones broke: a ragged gap, cracks running out, marrow in the break
const BONEF=`for(int i=0;i<12;i++){ float r=uF[i].w; if(r<=0.)break; vec3 d=vRp-uF[i].xyz; float l=length(d),s=uC[i],reach=max(r,.010)*(s>2.5?3.:s>1.5?2.5:2.2); if(l>reach)continue;
  vec3 q=vRp/max(r,.012); float edge=r*(.62+.75*n3(q*2.1+float(i)*7.)); if(s>.5&&l<edge*(s<1.5?.45:1.))discard; if(s>2.5&&l<edge*2.6&&abs(n3(q*1.3+5.)-.5)<.035)discard;
  marrow=max(marrow,1.-smoothstep(edge,edge*1.35+.0015,l)); stain=max(stain,(1.-smoothstep(edge,reach,l))*smoothstep(.25,.7,n3(q*1.4+2.)+.25)); float w=abs(n3(q*1.15+3.)-.5),w2=abs(n3(q*2.3+9.)-.5); crack=max(crack,(1.-smoothstep(.0,.022,min(w,w2*1.6)))*(1.-smoothstep(reach*.30,reach*.9,l))*step(.5,s)); }`;
const FRAG=`#include <map_fragment>
 float wet=0.,torn=0.,bruise=0.,marrow=0.,crack=0.,stain=0.; bool bone=vK>.5&&vK<1.5,lung=vK>1.5&&vK<2.5,gutt=vK>2.5&&vK<3.5; vec3 np=vRp/uSz; float n1=n3(np*95.),n2=n3(np*260.+4.),n4=n3(np*38.+8.);
 float cutE=0.;
 if(uCo>.5){ if(uCr.x<=0.||cutAt(cW,uCr.x*1.12,0.,.18)<-.02*uCb.w)discard; }
 if(uCr.x>0.&&!bone){
  #ifdef PEEL
  float R=uCr.y,lg=-.006*uCb.w,bs=.30;
  #else
  float R=uCr.z,lg=-.03*uCb.w,bs=.60;
  #endif
  float k=cutAt(cW,R*(.80+.30*n4+.14*n1),lg,bs); if(cutZ>0.)k=-1.; if(k>0.)discard; cutE=smoothstep(-.010*uSz,-.001,k); }
 for(int i=0;i<${HITS};i++){ if(uTa[i].w<=0.)continue; vec3 q=vRp-uTa[i].xyz; float s=dot(q,uTd[i]); if(s<-.05||s>uTa[i].w+.03||s>uTt[i].x+.02)continue; vec4 m=trk(i,s); vec3 rr=q-uTd[i]*s-uTu[i]*m.x-uTv[i]*m.y; float r=length(rr);
  #ifdef PEEL
  m.w=max(m.w,max(trk(i,s+.05).w,trk(i,s-.05).w)*.85);
  #endif
  float open=smoothstep(uTt[i].x+.01,uTt[i].x-.03,s), end=max(0.,max(-s,s-uTa[i].w)); r=length(vec2(r,end));
  if(bone){ stain=max(stain,(1.-smoothstep(m.z,m.z+(m.w-m.z)*.55+.012*uSz,r))*smoothstep(.30,.72,n1*.6+n4*.6)*open); continue; }
  // the hole: ragged, with splits running out where the tissue stretched too far
  float a=atan(dot(rr,uTv[i]),dot(rr,uTu[i])), sp=pow(max(0.,n3(vec3(cos(a)*2.6,sin(a)*2.6,s*22./uSz+float(i)*5.))-.42)*1.72,2.); float e=(m.z*(.72+.56*n1)+(m.w-m.z)*(vK>3.5?.62:.40)*sp)*open*(gutt?.8:1.); float rf=r+(n2-.5)*.004*uSz;
  if(rf<e)discard;
  torn=max(torn,(1.-smoothstep(e,e+.0055*uSz+m.z*.45,rf))*open);
  float reach=m.z+(m.w-m.z)*(lung?1.05:gutt?.50:.80)+.012*uSz; bruise=max(bruise,(1.-smoothstep(e*.9,reach*(.70+.6*n4),r))*smoothstep(.18,.62,n1*.45+n4*.5+.42*(1.-r/reach))*open); }
 if(bone){ ${BONEF} if(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.05,.035),.8); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.075,.055),stain*.88); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.035,.028)*(.6+.8*n2),marrow*.9); diffuseColor.rgb*=1.-.85*crack; wet=max(stain*.8,marrow); }
 else { vec3 bl=(lung?vec3(.32,.012,.022):vec3(.17,.006,.010))*(.55+.9*n2); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*vec3(.50,.10,.11),bl,.35+.5*bruise),bruise*.94); vec3 pulp=mix(vec3(.085,.003,.005),vec3(.44,.045,.04),smoothstep(.45,.85,n2*.6+n1*.45)); diffuseColor.rgb=mix(diffuseColor.rgb,pulp,torn); wet=max(bruise*.6,torn);
  if(!gl_FrontFacing)diffuseColor.rgb=mix(vec3(.13,.008,.010),vec3(.30,.03,.03),n1)*(lung?1.5:1.); diffuseColor.rgb*=1.+.25*vPul; }
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.022,.022)*(.5+.9*n2),cutE*.85); wet=max(wet,cutE);
 #ifdef PEEL
 { float k=uPeel*1.25-(n4*.32+n1*.10); if(uPeel>.001){ float z=1e3; for(int i=0;i<${HITS};i++){ if(uTa[i].w<=0.)continue; vec3 q=vRp-uTa[i].xyz; float s=clamp(dot(q,uTd[i]),0.,min(uTa[i].w,uTt[i].x)); z=min(z,length(q-uTd[i]*s)); break; } float w=k*uPw-z; if(w>0.)discard; float ed=smoothstep(-.02*uSz,0.,w); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.02,.02),ed*.8); wet=max(wet,ed); } }
 #endif`;
export class Insides{
 constructor(b,S){Object.assign(this,{b,S});S.b.use++;const h=b.hideMesh();this.grp=new THREE.Group;h.parent.add(this.grp);this.M={};this.sz=clamp(Math.cbrt(b.lb/195),.2,3);const D=this.D=new Float32Array(COLS*HITS*4),T=this.T=new THREE.DataTexture(D,COLS,HITS,THREE.RGBAFormat,THREE.FloatType);T.needsUpdate=true;const A=(n,f)=>({value:Array.from({length:n},f)});
  this.U={uTr:{value:T},uTa:A(HITS,()=>new THREE.Vector4(0,0,0,0)),uTd:A(HITS,()=>new V(1,0,0)),uTu:A(HITS,()=>new V(0,1,0)),uTv:A(HITS,()=>new V(0,0,1)),uTt:A(HITS,()=>new THREE.Vector2(99,0)),uSz:{value:this.sz},uPeel:{value:0},uMus:{value:0},uPw:{value:this.b.len*.55}};this.n=0;this.seen=[];this.hold=h;
  this.layer('skeleton');this.layer('organs')}
 mat(k,o={}){const pic=this.S.b.on?.[k],me=this;if(!pic)throw Error('pictures not ready');const m=new THREE.MeshStandardMaterial({map:pic.c,normalMap:pic.n,roughness:1,metalness:0,side:THREE.DoubleSide,transparent:true,...o});if(!o.opacity)m.forceSinglePass=true;m.normalScale.setScalar(this.S.L[k].l.ns);if(k==='muscle')m.defines={...m.defines,PEEL:1};m.customProgramCacheKey=()=>'insides2'+(k==='muscle'?'p':'')+(o.opacity?'t':'');b0(this.b);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,me.U,CUT,{uF:me.b.uF,uC:me.b.uC});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aK; varying float vK,vPul; varying vec3 vRp,cW;\n'+HEAD).replace('#include <begin_vertex>',VERT).replace('#include <project_vertex>','cW=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vK,vPul; varying vec3 vRp,cW; uniform vec4 uF[12]; uniform float uC[12],uPeel,uPw;\n${CUTF}\n${HEAD}${NOISE}\n#ifndef HAS_UE\n#define HAS_UE\nuniform vec4 uE[12];\n#endif`).replace('#include <map_fragment>',FRAG).replace('#include <roughnessmap_fragment>','vec4 nr=texture2D(normalMap,vNormalMapUv); float roughnessFactor=mix(nr.b,.16,wet*.85);')
    .replace('#include <normal_fragment_maps>','{ vec3 mN=vec3(nr.xy*2.-1.,0.); mN.xy+=vec2(n1-.5,n2-.5)*wet*.9; mN.z=sqrt(max(.05,1.-dot(mN.xy,mN.xy))); mN.xy*=normalScale; normal=normalize(tbn*mN); }')
    .replace('#include <opaque_fragment>','{ float rm=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5); outgoingLight=outgoingLight*.82+diffuseColor.rgb*(uE[8].rgb*(.26+.34*rm)+vec3(1.,.97,.93)*uE[10].x*(.03+.16*rm)); }\n#include <opaque_fragment>')};return m}
 layer(k){if(this.M[k])return this.M[k];const L=this.S.L[k],m=[this.mat(k)];if(L.g.groups.length>1)m.push(this.mat(k,{opacity:.62}));const h=this.hold,o=new THREE.SkinnedMesh(L.g,m);o.userData.in=1;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.bind(h.skeleton,h.bindMatrix);o.renderOrder={skeleton:2,organs:2.2,muscle:2.4}[k];this.grp.add(o);return this.M[k]=o}
 // Put one shot's path into the body's own resting shape, so the damage stays with the tissue however the animal moves
 track(r,i){const b=this.b,P=r.path.filter(p=>p.t!=='air');if(P.length<4)return;const keep=b.snap();if(r.snap)b.restore(r.snap);const q=b.posed().an,W=b.an.w,J=b.an.ji,B=q.P.B,all=q.P,n=Math.min(33,P.length),R=[],mm=new THREE.Matrix4,e=new Array(16);
  // only the points near the track can be the nearest ones
  const p0=P[0],p1=P.at(-1),dx=p1.x-p0.x,dy=p1.y-p0.y,dz=p1.z-p0.z,dl=Math.max(1e-6,dx*dx+dy*dy+dz*dz);let C=[];for(const w of[.10*this.sz,.25*this.sz,9]){C=[];const w2=w*w;for(let v=0;v<all.length;v+=3){const x=all[v]-p0.x,y=all[v+1]-p0.y,z=all[v+2]-p0.z,t=Math.min(1,Math.max(0,(x*dx+y*dy+z*dz)/dl)),a=x-dx*t,b=y-dy*t,c=z-dz*t;if(a*a+b*b+c*c<w2)C.push(v)}if(C.length>300)break}
  for(let k=0;k<n;k++){const p=P[Math.round(k/(n-1)*(P.length-1))];let bi=0,bd=1e9;for(const v of C){const d=(all[v]-p.x)**2+(all[v+1]-p.y)**2+(all[v+2]-p.z)**2;if(d<bd){bd=d;bi=v/3}}e.fill(0);let sw=0;for(let c=0;c<4;c++){const w=W[bi*4+c];if(!w)continue;sw+=w;const m=B[J[bi*4+c]];for(let j=0;j<16;j++)e[j]+=m[j]*w}R.push([new V(p.x,p.y,p.z).applyMatrix4(mm.fromArray(e.map(v=>v/sw)).invert()),p])}b.restore(keep);
  const a=R[0][0],z=R.at(-1)[0],d=z.clone().sub(a),len=Math.max(.004,d.length());d.divideScalar(len);const u=new V().crossVectors(d,Math.abs(d.y)>.9?new V(1,0,0):new V(0,1,0)).normalize(),v=new V().crossVectors(d,u),sc=1/((b.traits.scale[0]+b.traits.scale[1])/2),D=this.D,U=this.U;
  const S=R.map(([p])=>p.clone().sub(a).dot(d));let j=0;const row=[];for(let c=0;c<COLS;c++){const s=c/(COLS-1)*len;while(j<S.length-2&&S[j+1]<s)j++;const f=clamp((s-S[j])/Math.max(1e-5,S[j+1]-S[j])),p=R[j][0].clone().lerp(R[j+1][0],f).sub(a);row.push([p.dot(u),p.dot(v),(R[j][1].pc*(1-f)+R[j+1][1].pc*f)*sc,(R[j][1].tc*(1-f)+R[j+1][1].tc*f)*sc])}
  for(let c=0;c<COLS;c++)for(let ch=0;ch<4;ch++){let x=0,m=0;for(let k=-3;k<=3;k++){const q=row[c+k];if(!q)continue;const w=4-Math.abs(k);x+=q[ch]*w;m+=w}D[(i*COLS+c)*4+ch]=x/m}
  // a load of shot is a cloud of small tracks, a bullet one big one
  U.uTa.value[i].set(a.x,a.y,a.z,len);U.uTd.value[i].copy(d);U.uTu.value[i].copy(u);U.uTv.value[i].copy(v);this.T.needsUpdate=true}
 // hits = the shots to show. live = one still travelling, at = how far along it is in metres, rate = how fast the shock passes
 hits(L,live=null){if(!live&&this.live>=0&&L.includes(this.seen[this.live]))return;const l=L.slice(-HITS);if(live&&!l.includes(live)){l.push(live);if(l.length>HITS)l.shift()}for(let i=0;i<HITS;i++){const r=l[i];if(!r){this.U.uTa.value[i].w=0;this.seen[i]=null;continue}if(this.seen[i]!==r){this.seen[i]=r;this.track(r,i)}this.U.uTt.value[i].set(r===live?-.05:99,0)}this.live=live?l.indexOf(live):-1}
 at(s,rate){if(this.live>=0)this.U.uTt.value[this.live].set(s,rate)}
 show(v){this.grp.visible=!!v}
 cut(on){CUT.uCo.value=on?1:0;this.cutOn=on;this.uncut=!on;this.grp.visible=true;this.U.uPeel.value=0;this.U.uMus.value=0;if(this.M.muscle)this.M.muscle.visible=!!on;this.M.organs.visible=true;this.hold.visible=true}
 view(k){this.muscle=k;if(k&&!this.M.muscle){pictures(this.S,'muscle').then(()=>{if(!this.dead){this.layer('muscle');this.view(this.muscle)}},()=>{});return}if(this.M.muscle)this.M.muscle.visible=!!k;this.M.organs.visible=true;this.U.uMus.value=k?this.under??=this.belly():0;this.hold.visible=!k}
 belly(){const l=this.S.L.skeleton.l,g=this.S.L.skeleton.g.attributes.position.array,p=l.parts.find(p=>/^(keel|sternum)$/i.test(p.n));let y=9;if(p)for(let i=p.v0;i<p.v0+p.vn;i++)y=Math.min(y,g[i*3+1]);return p?y-.004:.0001}
 peel(f){const m=this.M.muscle;if(!m)return;this.U.uPeel.value=f;m.visible=f<1}
 free(){if(this.dead)return;this.dead=1;this.S.b.use--;this.S.b.seen=undefined;this.grp.removeFromParent();for(const k in this.M)for(const m of this.M[k].material)m.dispose();this.T.dispose()}
}
// The track itself: torn, blood-soaked tissue instead of a smooth pipe
export function gore(ch,r){const m=new THREE.MeshStandardMaterial({color:0x5a0a0c,roughness:.62,envMapIntensity:.35,side:THREE.DoubleSide,transparent:true,forceSinglePass:true}),o={value:new V(r.entry.x,r.entry.y,r.entry.z)};m.customProgramCacheKey=()=>'gore1';m.onBeforeCompile=s=>{s.uniforms.uO=o;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uO; varying vec3 vQ;\n'+NOISE).replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position-uO; transformed+=normal*(n3(vQ*70.)*.6+n3(vQ*190.)*.4-.58)*.010;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;\n#ifndef HAS_UE\n#define HAS_UE\nuniform vec4 uE[12];\n#endif\n'+NOISE).replace('#include <map_fragment>','float a=n3(vQ*74.),b=n3(vQ*210.+3.),c=n3(vQ*26.+7.); if(a*.5+b*.12+c*.45<.50)discard; diffuseColor.rgb=mix(vec3(.050,.002,.003),vec3(.25,.014,.014),smoothstep(.35,.75,a*.6+b*.4)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.12,.10),smoothstep(.66,.9,b)*.35); if(!gl_FrontFacing)diffuseColor.rgb*=.45;')
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+vec3(a-.5,b-.5,c-.5)*.6);').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*(uE[8].rgb*.2+uE[10].x*.4);\n#include <opaque_fragment>')};if(ch.pc){ch.pc.material=m;ch.pc.renderOrder=2.1}if(ch.sh){ch.sh.geometry.scale(.62,.55,.75);ch.sh.material.color.set(0xb8644e);ch.sh.material.emissive?.set(0x1a0503)}if(ch.tc){ch.remove(ch.tc);ch.tc=null}return ch}
const b0=b=>{if(!b.uF)b.breaks()};
