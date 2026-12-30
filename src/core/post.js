// HDR target, bloom, film curve, scope optics.
import * as THREE from 'three';
const VS=`varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post{
 constructor(r){this.r=r;const o={type:THREE.HalfFloatType,samples:4,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};this.rt=new THREE.WebGLRenderTarget(4,4,o);const b={type:THREE.HalfFloatType,depthBuffer:false};this.b=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,b));
  this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(this.q);
  const M=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
  this.down=M(`uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 u; void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))-.5; vec3 s=min(texture2D(t,u+o*px*2.).rgb,vec3(24.)); float l=max(max(s.r,s.g),s.b); c+=s*max(l-th,0.)/max(l,1e-3)/(1.+l*.12);} gl_FragColor=vec4(c*.25,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:1}});
  this.blur=M(`uniform sampler2D t; uniform vec2 px; varying vec2 u; void main(){vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+px*1.385).rgb+texture2D(t,u-px*1.385).rgb)*.316; c+=(texture2D(t,u+px*3.231).rgb+texture2D(t,u-px*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()}});
  this.fin=M(`uniform sampler2D t,b1,b2; uniform float ex,time,bloom,sc,hurt,night,flash; uniform vec2 res,eye; uniform vec3 px; varying vec2 u;
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   vec3 tm(vec3 x){ // filmic with soft shoulder, slight desaturation of hot colours
    float l=dot(x,vec3(.21,.72,.07)); x=mix(vec3(l),x,.94-.25*smoothstep(1.,7.,l)); x=max(x,0.);
    vec3 a=x*(x*2.35+.02),b=x*(x*2.25+.62)+.13; return clamp(a/b,0.,1.);}
   void main(){ vec2 c=u-.5; vec2 p=c*vec2(res.x/res.y,1.); float R=length(p); vec2 q=u; float mask=1.; float ca=0.;
    if(sc>.001){ float rad=min(.485,.485*res.x/res.y); float rr=R/rad; vec2 e=p/rad; ca=smoothstep(.55,1.,rr)*.0022*sc; 
     float edge=1.-smoothstep(.985,1.,rr); float shade=1.-smoothstep(.72,1.02,length(e-eye*1.25)+.0); float sh2=1.-smoothstep(.80,1.15,length(e+eye*.6)); mask=mix(1.,edge*mix(.0,1.,clamp(shade*1.35,0.,1.))*sh2,sc); }
    vec3 col; if(ca>0.) col=vec3(texture2D(t,q+c*ca).r,texture2D(t,q).g,texture2D(t,q-c*ca).b); else { vec3 m=texture2D(t,q).rgb; vec3 n=(texture2D(t,q+vec2(px.x,0.)).rgb+texture2D(t,q-vec2(px.x,0.)).rgb+texture2D(t,q+vec2(0.,px.y)).rgb+texture2D(t,q-vec2(0.,px.y)).rgb)*.25; m=max(m,0.); vec3 k=m/(1.+m),kn=n/(1.+n); k=clamp(k+(k-kn)*px.z,min(k,kn)*.8,min(max(k,kn)*1.2,vec3(.995))); col=k/(1.-k); }
    col+= (texture2D(b1,u).rgb*.55+texture2D(b2,u).rgb*.75)*bloom; col*=ex; col+=flash*vec3(1.,.8,.5);
    col=tm(col); col=pow(col,vec3(1./2.2));
    float l=dot(col,vec3(.3,.6,.1)); col=mix(col,col*vec3(1.02,1.0,.97)+vec3(-.004,0.,.010)*(1.-l),1.); col=mix(vec3(l),col,mix(1.05,.72,night)); 
    if(sc<.5) col*=1.-.34*smoothstep(.45,1.05,length(c)*1.25);
    col=mix(col,col*vec3(1.,.55,.5)*(1.-.5*R),hurt); col*=mask; if(sc>.001&&mask<.02) col+=vec3(.006)*sc;
    col+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*mix(.026,.05,night); gl_FragColor=vec4(col,1.);}`,
   {t:{value:null},b1:{value:null},b2:{value:null},ex:{value:1},time:{value:0},bloom:{value:.10},sc:{value:0},hurt:{value:0},night:{value:0},flash:{value:0},res:{value:new THREE.Vector2()},eye:{value:new THREE.Vector2()},px:{value:new THREE.Vector3()}})}
 size(w,h){this.rt.setSize(w,h);this.b[0].setSize(w>>2,h>>2);this.b[1].setSize(w>>2,h>>2);this.b[2].setSize(w>>4,h>>4);this.b[3].setSize(w>>4,h>>4);this.w=w;this.h=h}
 pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.render(this.sc,this.cam)}
 finish(ex,dt){const D=this.down.uniforms,B=this.blur.uniforms,F=this.fin.uniforms,b=this.b,inf=this.r.info;D.th.value=1.15/ex;
  D.t.value=this.rt.texture;D.px.value.set(1/this.w,1/this.h);this.pass(this.down,b[0]);B.t.value=b[0].texture;B.px.value.set(4/this.w,0);this.pass(this.blur,b[1]);B.t.value=b[1].texture;B.px.value.set(0,4/this.h);this.pass(this.blur,b[0]);
  D.t.value=b[0].texture;D.px.value.set(4/this.w,4/this.h);D.th.value=0;this.pass(this.down,b[2]);B.t.value=b[2].texture;B.px.value.set(16/this.w,0);this.pass(this.blur,b[3]);B.t.value=b[3].texture;B.px.value.set(0,16/this.h);this.pass(this.blur,b[2]);
  F.t.value=this.rt.texture;F.b1.value=b[0].texture;F.b2.value=b[2].texture;F.ex.value=ex;F.time.value+=dt;F.res.value.set(this.w,this.h);F.px.value.set(1/this.w,1/this.h,.38);this.pass(this.fin,null)}
}
