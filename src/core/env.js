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
export const patch=(m,key,fn)=>{m.customProgramCacheKey=()=>key;m.onBeforeCompile=(s,r)=>{if(!s.uniforms.uE)s.uniforms.uE={value:E};fn(s,r)};return m};
export const VPARS=`
#ifndef HAS_UE
#define HAS_UE
uniform vec4 uE[12];
#endif
`;
// Dappled canopy light outside the shadow map. f = canopy cover 0..1
export const DAPPLE=NOISE+`
float dapple(vec3 p,float f){
 vec2 q=p.xz-uE[0].xz/max(uE[0].y,.12)*(p.y*.0+9.); 
 float n=vn(q*.42)*.55+vn(q*1.13+7.)*.45; float lit=smoothstep(.40,.66,n+(.62-f)*.55);
 float d=distance(p,uE[6].xyz); float k=smoothstep(uE[6].w*.78,uE[6].w*.96,d);
 return mix(1.,mix(1.,lit,min(1.,f*1.25)),k);
}
`;
export const shadeSun=(s,expr)=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',C.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*;/,m=>m+`\n directLight.color*=${expr};`))};
