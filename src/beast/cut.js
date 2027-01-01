// The opening that follows a bullet through an animal. Hide draws back widest, muscle a little less, organs only beside the track,
// always on the side facing the eye, so you look down into the body at the bullet and everything behind it stays whole.
import {Vector3,Vector4} from 'three';
export const CUT={uCa:{value:new Vector4(0,0,0,0)},uCb:{value:new Vector4(0,0,0,0)},uCr:{value:new Vector4(0,0,0,0)},uCe:{value:new Vector3()},uCo:{value:0}};
// a = where it went in, b = where the bullet is now, k = 0 shut to 1 open, sz = size of the animal next to a deer
export function setCut(a,b,k,sz,o={}){CUT.uCa.value.set(a.x,a.y,a.z,o.hold||0);CUT.uCb.value.set(b.x,b.y,b.z,sz);CUT.uCr.value.set((o.hide??.235)*sz*k,(o.muscle??.165)*sz*k,(o.organ??.078)*sz*k,k)}
export const shut=()=>CUT.uCr.value.set(0,0,0,0);
export const CUTF=`uniform vec4 uCa,uCb,uCr; uniform vec3 uCe; uniform float uCo;
// how far past the track a point lies, seen from the eye. Above zero it is behind the bullet's path and stays
float cutZ;
// >0 inside the opening, in metres from its edge
float cutAt(vec3 p,float R,float lag,float bs){ vec3 v=p-uCe; float L=length(v); v/=L; vec3 u=uCb.xyz-uCa.xyz,w=uCe-uCa.xyz; float C=max(dot(u,u),1e-8),B=dot(v,u),D=dot(v,w),F=dot(u,w),s=clamp((F-B*D)/max(C-B*B,C*1e-4),0.,1.);
 vec3 q=uCa.xyz+u*s; float t=dot(q-uCe,v); float d=length(uCe+v*t-q),age=(1.-s)*sqrt(C)+uCa.w,r=R*(bs+(1.-bs)*smoothstep(0.,R*1.25+.02*uCb.w,age-lag))*smoothstep(-.001,.015*uCb.w,age-lag);
 cutZ=L-t-.004*uCb.w-.5*R*(1.-s); /* a head or leg held out in front is not part of this */ if(t-L>s*sqrt(C)*1.4+1.15*uCr.x)cutZ=1.; return r-d; }`;
