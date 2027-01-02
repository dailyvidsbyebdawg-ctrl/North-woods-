// Global lighting/atmosphere state pushed to every shader through one array uniform.
import * as THREE from 'three';
export const E=new Float32Array(48);
// 0 sunDir,time | 1 sun inscatter rgb,g | 2 fog rgb,density | 3 height density,base,falloff,wet | 4 cam xyz, nearR | 5 wind x,z,strength,phase | 6 shadow centre xyz,R | 7 sun rgb, canopy shade | 8 sky up rgb,- | 9 focus xyz, R | 10,11 spare
export const setE=(i,x,y,z,w)=>{const o=i*4;E[o]=x;E[o+1]=y;E[o+2]=z;if(w!==undefined)E[o+3]=w};
for(const k of['standard','physical','lambert','basic','phong'])THREE.ShaderLib[k].uniforms.uE={value:E};
const C=THREE.ShaderChunk;
export const NOISE=`
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
`;
// The same soft noise read from a small table instead of worked out from scratch: one lookup in place of four hashes. .rg are two independent noises
const NT=(()=>{const n=256,d=new Uint8Array(n*n*4);let s=9176;for(let i=0;i<d.length;i++){s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x9e3779b9|0;let t=Math.imul(s^s>>>12,0x297a2d39);d[i]=(t^t>>>15)>>>9&255}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
// Shared by every scenery shader: the noise table and the wide tree shadow (see farshadow.js). fsC = centre and reach, fsP = softness, strength
export const FS={nzT:{value:NT},fsT:{value:null},fsM:{value:new THREE.Matrix4},fsC:{value:new THREE.Vector4(0,0,0,1)},fsP:{value:new THREE.Vector4},tmT:{value:null},tmC:{value:new THREE.Vector4}};
export const TNOISE=NOISE+`
uniform sampler2D nzT;
vec2 vt2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(nzT,(i+f+.5)/256.,0.).rg;}
float vt(vec2 p){return vt2(p).r;}
`;
C.fog_pars_vertex=`#ifdef USE_FOG
varying vec3 vWP;
#endif`;
C.fog_vertex=`#ifdef USE_FOG
{ vec4 wp_=vec4(transformed,1.);
#ifdef USE_INSTANCING
 wp_=instanceMatrix*wp_;
#endif
 vWP=(modelMatrix*wp_).xyz; }
#endif`;
C.fog_pars_fragment=`#ifdef USE_FOG
varying vec3 vWP;
#ifndef HAS_UE
#define HAS_UE
uniform vec4 uE[12];
#endif
vec3 airlight(vec3 c,vec3 wp){
 vec3 d=wp-uE[4].xyz; float L=length(d); vec3 v=d/max(L,1e-3);
 float k=uE[3].z, a=uE[3].x*exp(-k*(uE[4].y-uE[3].y)), dy=v.y*k*L;
 float h=a*L*(abs(dy)>1e-3?(1.-exp(-dy))/dy:1.);
 float T=exp(-(uE[2].w*L+h));
 float s=max(dot(v,uE[0].xyz),0.); vec3 air=uE[2].rgb+uE[1].rgb*(pow(s,uE[1].w)*.75+pow(s,3.)*.25);
 return mix(air,c,T);
}
#endif`;
C.fog_fragment=`#ifdef USE_FOG
 gl_FragColor.rgb=airlight(gl_FragColor.rgb,vWP);
#endif`;
// Everything uses its own lighting curve in the final pass.
// Blood on plants, trunks and rocks is painted onto them by their own shaders: the few spots nearest the eye, each a place, a reach, and how it got there.
// uBl place, reach | uBk kind, minute it was shed, rain so far then, smear 0..1 plus 2 when picked out | uBt how many, minute now, rain so far, strength of the picking out
export const NB=10,BL={uBl:{value:Array.from({length:NB},()=>new THREE.Vector4)},uBk:{value:Array.from({length:NB},()=>new THREE.Vector4)},uBt:{value:new THREE.Vector4(0,0,0,0)}};
export const BLOODC=`
#ifndef HAS_BL
#define HAS_BL
uniform vec4 uBl[${NB}],uBk[${NB}],uBt;
#endif
vec3 bloodCol(float kind,float age,float thick){ vec3 c=kind<.5?vec3(.215,.0070,.0030):kind<1.5?vec3(.230,.020,.014):kind<2.5?vec3(.070,.0045,.0032):kind<3.5?vec3(.085,.050,.014):vec3(.145,.0062,.0032);
 c*=mix(1.30,.50,thick); float dry=smoothstep(3.,45.,age),old=smoothstep(40.,180.,age); c=mix(c,c*vec3(.46,.55,.55)+vec3(.008,.0014,.0008),dry); return mix(c,vec3(.040,.017,.009),old*.85); }
`;
export const bloodVP=`
#ifndef HAS_BL
#define HAS_BL
uniform vec4 uBl[${NB}],uBk[${NB}],uBt;
#endif
varying vec4 vBx;`;
// goes right after the resting position is known, before any wind
export const bloodV=reach=>`
 vBx=vec4(0.,0.,0.,-1.);
#ifdef USE_INSTANCING
 if(uBt.x>.5){ vec3 o_=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz; float b_=${reach}; for(int i=0;i<${NB};i++){ if(float(i)>=uBt.x)break; float d_=distance(o_.xz,uBl[i].xz)-uBl[i].w; if(d_<b_){ b_=d_; vBx.w=float(i); } } if(vBx.w>-.5)vBx.xyz=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz-uBl[int(vBx.w)].xyz; }
#endif`;
export const bloodF=`
 float bA_=0.,bH_=0.;
 if(vBx.w>-.5){ int i_=int(vBx.w+.5); vec4 B_=uBl[i_],K_=uBk[i_]; float sm_=mod(K_.w,2.); bH_=step(1.5,K_.w)*uBt.w; vec3 w_=vBx.xyz+B_.xyz; float l_=length(vBx.xyz*vec3(1.,mix(.9,vBx.y<0.?.45:1.2,sm_),1.))/B_.w;
  if(l_<1.25){ float u_=w_.x*.78+w_.z*.63; for(int o=0;o<2;o++){ vec2 c_=vec2(u_,w_.y*.85)*(o==0?52.:118.),d_=floor(c_); float n_=h12(d_+B_.xz+float(o)*9.),m_=h12(d_+27.3); vec2 f_=fract(c_)-.5-(vec2(n_,m_)-.5)*.5; float r_=.10+.34*m_*m_; if(n_<(1.05-l_)*(o==0?.55:.75))bA_=max(bA_,smoothstep(r_,r_-.11,length(f_))); }
   if(B_.w>.24){ vec2 c_=vec2(u_,w_.y*.7)*17.,d_=floor(c_); float n_=h12(d_+B_.xz+5.),m_=h12(d_+61.7); vec2 f_=fract(c_)-.5-(vec2(n_,m_)-.5)*.5; float r_=.16+.30*m_; if(n_<(1.10-l_)*.85)bA_=max(bA_,smoothstep(r_,r_-.14,length(f_)+.10*vn(vec2(u_*90.,w_.y*60.)))); }
   float s_=vn(vec2(u_*64.,w_.y*9.))*.6+vn(vec2(u_*23.,w_.y*5.))*.4; bA_=max(bA_,sm_*smoothstep(.02,.24,(1.-l_)*1.05+s_-.92)); if(vBx.y<0.)bA_=max(bA_,sm_*smoothstep(.70,.78,vn(vec2(u_*88.,1.7)))*smoothstep(1.2,.5,l_)*.9);
   bA_*=exp(-max(0.,uBt.z-K_.z)/16.); diffuseColor.rgb=mix(diffuseColor.rgb,bloodCol(K_.x,max(0.,uBt.y-K_.y),.25+.5*s_)*1.15,bA_*.94); } }`;
export const bloodHi=`outgoingLight+=(diffuseColor.rgb*1.6+vec3(.10,.006,.004))*bA_*bH_*2.4;
#include <opaque_fragment>`;
export const patch=(m,key,fn)=>{m.defines={...m.defines,FARSH:1};m.customProgramCacheKey=()=>key;m.onBeforeCompile=(s,r)=>{if(!s.uniforms.uE)s.uniforms.uE={value:E};Object.assign(s.uniforms,FS,BL);fn(s,r)};return m};
export const VPARS=`
#ifndef HAS_UE
#define HAS_UE
uniform vec4 uE[12];
#endif
#ifndef HAS_TM
#define HAS_TM
uniform sampler2D tmT; uniform vec4 tmC;
#endif
`;
// Dappled canopy light outside the shadow map. f = canopy cover 0..1
export const DAPPLE=TNOISE+`
#ifndef HAS_FSC
#define HAS_FSC
uniform vec4 fsC;
#endif
float dapple(vec3 p,float f){
 float k=smoothstep(fsC.w*.68,fsC.w,distance(p.xz,fsC.xz)); if(k<=0.||f<=.004)return 1.;
 vec2 q=p.xz-uE[0].xz/max(uE[0].y,.12)*9.;
 float n=vt(q*.42)*.55+vt(q*1.13+7.)*.45; float lit=smoothstep(.40,.66,n+(.62-f)*.55);
 return mix(1.,mix(1.,lit,min(1.,f*1.25)),k);
}
`;
// Leaves let light through using the sun shadow that was already looked up, instead of looking it up twice
// Detailed shadows end in a wide soft blend into the far tree shadows, and those fade out in turn, so there is no edge to see
C.lights_pars_begin=`float gSun=1.,gFleck=0.;
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0 && defined(USE_FOG)
float nearEnd(){return smoothstep(uE[6].w*.62,uE[6].w*.97,distance(vWP,uE[6].xyz));}
#ifdef FARSH
#ifndef HAS_FSC
#define HAS_FSC
uniform vec4 fsC;
#endif
uniform highp sampler2DShadow fsT; uniform mat4 fsM; uniform vec4 fsP;
float farSun(){ float e=1.-smoothstep(fsC.w*.68,fsC.w,distance(vWP.xz,fsC.xz)); if(e<=0.||fsP.y<=0.)return 1.; vec3 q=(fsM*vec4(vWP,1.)).xyz; float n=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))+uE[10].z)*6.2832; vec2 o=vec2(cos(n),sin(n))*fsP.x,w=vec2(-o.y,o.x)*.55;
 return mix(1.,max(gFleck,(texture(fsT,vec3(q.xy+o,q.z))+texture(fsT,vec3(q.xy-o,q.z))+texture(fsT,vec3(q.xy+w,q.z))+texture(fsT,vec3(q.xy-w,q.z)))*.25),e*fsP.y); }
#else
float farSun(){return 1.;}
#endif
#else
float nearEnd(){return 0.;}
float farSun(){return 1.;}
#endif
`+C.lights_pars_begin;C.lights_fragment_begin=C.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*);/,'if(directLight.visible&&receiveShadow){float kN=nearEnd(); if(kN<1.)gSun=$1; if(kN>0.)gSun=mix(gSun,farSun(),kN);} directLight.color*=gSun;');
export const shadeSun=(s,expr)=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',C.lights_fragment_begin.replace(/directLight\.color\*=gSun;/,m=>m+`\n directLight.color*=${expr};`))};
// Leaf shadows stir a little with the wind. The shadow picture itself stands still; the place it is read from moves
C.shadowmap_pars_vertex=`#ifndef HAS_UE
#define HAS_UE
uniform vec4 uE[12];
#endif
`+C.shadowmap_pars_vertex;
{const a=C.shadowmap_vertex,b=a.replace(/shadowWorldPosition = worldPosition \+ ([^;]*directionalLightShadows?\[ i \][^;]*);/,(m)=>m+`
 { float ph=worldPosition.x*.21+worldPosition.z*.27,tt=uE[0].w; shadowWorldPosition.xz+=uE[5].xy*(sin(tt*.9+ph)+.5*sin(tt*2.1+ph*1.7))*.022*uE[5].z; }`);if(a===b)console.warn('shadow sway not applied');C.shadowmap_vertex=b}
