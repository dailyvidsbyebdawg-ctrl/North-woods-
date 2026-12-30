// HDR target, temporal anti-aliasing and upscaling, bloom, film curve, scope optics.
import * as THREE from 'three';
const VS=`varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post{
 constructor(r){this.r=r;const o={type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)};this.rt=new THREE.WebGLRenderTarget(4,4,o);const b={type:THREE.HalfFloatType,depthBuffer:false};this.b=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,b));this.hist=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,b));this.n=0;this.fresh=1;this.scale=.7;this.j=new THREE.Vector2;this.vp=new THREE.Matrix4;this.prev=new THREE.Matrix4;this.pp=new THREE.Vector3;
  this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(this.q);
  const M=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
  // Temporal upscaler. Each frame is drawn small and shifted by part of a pixel; frames are lined up by depth and camera motion and
  // gathered into a full-size picture. World depth lives in 0.1..1, the rifle in 0..0.1, so the rifle is never dragged along with the ground.
  this.res=M(`precision highp float; uniform highp sampler2D dt; uniform sampler2D t,hT; uniform vec2 rs,os,j; uniform mat4 inv,prev,gm; uniform float fresh; varying vec2 u;
   vec3 Y(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),c.r*.5-c.b*.5,-c.r*.25+c.g*.5-c.b*.25);} vec3 I(vec3 c){float a=c.x-c.z;return vec3(a+c.y,c.x+c.z,a-c.y);}
   vec3 H(vec2 q){vec2 p=q*os,c=floor(p-.5)+.5,f=p-c; vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2; vec2 a=(c-1.)/os,b=(c+w2/w)/os,d=(c+2.)/os;
    vec4 s=vec4(texture2D(hT,vec2(b.x,a.y)).rgb,1.)*w.x*w0.y+vec4(texture2D(hT,vec2(a.x,b.y)).rgb,1.)*w0.x*w.y+vec4(texture2D(hT,b).rgb,1.)*w.x*w.y+vec4(texture2D(hT,vec2(d.x,b.y)).rgb,1.)*w3.x*w.y+vec4(texture2D(hT,vec2(b.x,d.y)).rgb,1.)*w.x*w3.y; return max(s.rgb/s.a,0.);}
   void main(){ vec2 P=u*rs,b=floor(P-j); vec3 s=vec3(0.),m1=vec3(0.),m2=vec3(0.),lo=vec3(9.),hi=vec3(-9.); float W=0.,near=2.,best=9.; vec2 nd=P;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 i=clamp(b+vec2(x,y),vec2(0.),rs-1.); ivec2 k=ivec2(i); vec3 c=clamp(texelFetch(t,k,0).rgb,0.,400.); c=Y(c/(1.+max(c.r,max(c.g,c.b)))); vec2 d=P-(i+.5+j); float q=dot(d,d),w=exp(-q*2.4); s+=c*w; W+=w; m1+=c; m2+=c*c; lo=min(lo,c); hi=max(hi,c); best=min(best,q); float z=texelFetch(dt,k,0).r; if(z<near){near=z;nd=i+.5+j;} }
    s/=W; vec2 h=u; if(near>.1){ vec2 q=nd/rs; vec4 w=inv*vec4(q*2.-1.,(near-.1)/.9*2.-1.,1.); w=prev*vec4(w.xyz/w.w,1.); h=u-(q-(w.xy/w.w*.5+.5)); }
    else { vec2 q=nd/rs; vec4 w=gm*vec4(q*2.-1.,near*20.-1.,1.); h=u-(q-(w.xy/w.w*.5+.5)); } float gn=step(near,.1),gh=texture2D(hT,h).a;
    float up=os.x/rs.x,conf=exp(-best*up*up*1.1),off=step(.5,fresh); if(h.x<0.||h.y<0.||h.x>1.||h.y>1.)off=1.;
    vec3 o=s; if(off<.5){ m1/=9.; vec3 sd=sqrt(max(m2/9.-m1*m1,0.)); float mv=length((u-h)*os); float g=mix(1.35,.95,min(1.,mv*.12)); vec3 a=max(lo,m1-sd*g),z=min(hi,m1+sd*g); a=min(a,s);z=max(z,s); vec3 p=Y(H(h)),c=(a+z)*.5,e=(z-a)*.5+1e-4,v=p-c,r=abs(v/e); float mx=max(r.x,max(r.y,r.z)); if(mx>1.)p=c+v/mx; float al=clamp(.03+.09*conf+min(.05,mv*.004),0.,1.); if(abs(gn-gh)>.5)al=mix(al,.4,min(1.,mv*.35)); o=mix(p,s,al); }
    gl_FragColor=vec4(max(I(o),0.),gn); }`,{t:{value:null},dt:{value:null},hT:{value:null},rs:{value:new THREE.Vector2()},os:{value:new THREE.Vector2()},j:{value:this.j},inv:{value:new THREE.Matrix4()},prev:{value:new THREE.Matrix4()},gm:{value:new THREE.Matrix4()},fresh:{value:1}});
  this.down=M(`uniform sampler2D t; uniform float lin; uniform vec2 px; uniform float th; varying vec2 u; void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))-.5; vec3 s=texture2D(t,u+o*px*2.).rgb; if(lin>.5)s=s/max(1.-max(s.r,max(s.g,s.b)),.002); s=min(s,vec3(24.)); float l=max(max(s.r,s.g),s.b); c+=s*max(l-th,0.)/max(l,1e-3)/(1.+l*.12);} gl_FragColor=vec4(c*.25,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:1},lin:{value:1}});
  this.blur=M(`uniform sampler2D t; uniform vec2 px; varying vec2 u; void main(){vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+px*1.385).rgb+texture2D(t,u-px*1.385).rgb)*.316; c+=(texture2D(t,u+px*3.231).rgb+texture2D(t,u-px*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()}});
  this.fin=M(`uniform sampler2D t,b1,b2; uniform float ex,time,bloom,sc,hurt,night,flash; uniform vec2 res,eye; uniform vec3 px; varying vec2 u;
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   vec3 tm(vec3 x){ // filmic with soft shoulder, slight desaturation of hot colours
    float l=dot(x,vec3(.21,.72,.07)); x=mix(vec3(l),x,.94-.25*smoothstep(1.,7.,l)); x=max(x,0.);
    vec3 a=x*(x*2.35+.02),b=x*(x*2.25+.62)+.13; return clamp(a/b,0.,1.);}
   vec3 L(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.002);}
   void main(){ vec2 c=u-.5; vec2 p=c*vec2(res.x/res.y,1.); float R=length(p); vec2 q=u; float mask=1.; float ca=0.;
    if(sc>.001){ float rad=min(.485,.485*res.x/res.y); float rr=R/rad; vec2 e=p/rad; ca=smoothstep(.55,1.,rr)*.0022*sc; 
     float edge=1.-smoothstep(.985,1.,rr); float shade=1.-smoothstep(.72,1.02,length(e-eye*1.25)+.0); float sh2=1.-smoothstep(.80,1.15,length(e+eye*.6)); mask=mix(1.,edge*mix(.0,1.,clamp(shade*1.35,0.,1.))*sh2,sc); }
    vec3 m=max(texture2D(t,q).rgb,0.); if(ca>0.){m.r=texture2D(t,q+c*ca).r;m.b=texture2D(t,q-c*ca).b;} { vec3 a=texture2D(t,q+vec2(px.x,0.)).rgb,b=texture2D(t,q-vec2(px.x,0.)).rgb,d=texture2D(t,q+vec2(0.,px.y)).rgb,e=texture2D(t,q-vec2(0.,px.y)).rgb; vec3 lo=min(m,min(min(a,b),min(d,e))),hi=max(m,max(max(a,b),max(d,e))); vec3 w=sqrt(clamp(min(lo,1.-hi)/max(hi,1e-4),0.,1.))*-px.z; m=clamp((m+(a+b+d+e)*w)/(1.+4.*w),0.,.997); } vec3 col=L(m);
    col+= (texture2D(b1,u).rgb*.55+texture2D(b2,u).rgb*.75)*bloom; col*=ex; col+=flash*vec3(1.,.8,.5);
    col=tm(col); col=pow(col,vec3(1./2.2));
    float l=dot(col,vec3(.3,.6,.1)); col=mix(col,col*vec3(1.02,1.0,.97)+vec3(-.004,0.,.010)*(1.-l),1.); col=mix(vec3(l),col,mix(1.05,.72,night)); 
    if(sc<.5) col*=1.-.34*smoothstep(.45,1.05,length(c)*1.25);
    col=mix(col,col*vec3(1.,.55,.5)*(1.-.5*R),hurt); col*=mask; if(sc>.001&&mask<.02) col+=vec3(.006)*sc;
    col+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*mix(.011,.03,night); gl_FragColor=vec4(col,1.);}`,
   {t:{value:null},b1:{value:null},b2:{value:null},ex:{value:1},time:{value:0},bloom:{value:.10},sc:{value:0},hurt:{value:0},night:{value:0},flash:{value:0},res:{value:new THREE.Vector2()},eye:{value:new THREE.Vector2()},px:{value:new THREE.Vector3()}})}
 // w,h = picture on screen. The scene target is allocated once at its largest and drawn into in part, so changing detail never reallocates or blanks
 size(w,h){if(w===this.w&&h===this.h)return;const M=this.top||.9;this.rt.setSize(Math.ceil(w*M),Math.ceil(h*M));this.hist.forEach(t=>t.setSize(w,h));this.b[0].setSize(w>>2,h>>2);this.b[1].setSize(w>>2,h>>2);this.b[2].setSize(w>>4,h>>4);this.b[3].setSize(w>>4,h>>4);this.w=w;this.h=h;this.fresh=1}
 // call with the camera ready; shifts it by a fraction of a pixel and opens the target
 begin(cams,gun){{const m=this.res.uniforms.gm.value;if(gun){gun.updateWorldMatrix(true,false);const c=cams[1];c.updateMatrixWorld();const n=new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(gun.matrixWorld);if(this.gp&&this.go===gun)m.copy(n).invert().premultiply(this.gp);else m.identity();this.gp=n;this.go=gun}else{m.identity();this.gp=null}}const s=Math.min(this.scale,this.top||.9),w=this.rw=Math.max(8,Math.round(this.w*s)),h=this.rh=Math.max(8,Math.round(this.h*s)),n=this.n=(this.n+1)%64,ph=i=>{let f=1,r=0,k=n%16+1;while(k>0){f/=i;r+=f*(k%i);k=k/i|0}return r-.5};this.j.set(ph(2),ph(3));this.rt.viewport.set(0,0,w,h);this.rt.scissor.set(0,0,w,h);this.rt.scissorTest=true;this.keep=cams.map(c=>[c,c.projectionMatrix.elements[8],c.projectionMatrix.elements[9]]);
  const c=cams[0],V=new THREE.Matrix4().copy(c.matrixWorldInverse).setPosition(0,0,0),vp=this.vp.multiplyMatrices(c.projectionMatrix,V),U=this.res.uniforms;const dp=new THREE.Vector3().subVectors(c.position,this.pp);if(dp.length()>4)this.fresh=1;U.inv.value.copy(vp).invert();U.prev.value.copy(this.prev).multiply(new THREE.Matrix4().makeTranslation(dp.x,dp.y,dp.z));this.prev.copy(vp);this.pp.copy(c.position);
  for(const c of cams){c.projectionMatrix.elements[8]+=2*this.j.x/w;c.projectionMatrix.elements[9]+=2*this.j.y/h}this.r.getContext().depthRange(...(this.rng=[.1,1]))}
 gun(){this.r.getContext().depthRange(...(this.rng=[0,.1]))}
 end(){for(const [c,a,b]of this.keep){c.projectionMatrix.elements[8]=a;c.projectionMatrix.elements[9]=b}this.rng=null;this.r.getContext().depthRange(0,1)}
 pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.render(this.sc,this.cam)}
 finish(ex,dt){const T=this.res.uniforms;[this.hist[0],this.hist[1]]=[this.hist[1],this.hist[0]];T.t.value=this.rt.texture;T.dt.value=this.rt.depthTexture;T.hT.value=this.hist[1].texture;T.rs.value.set(this.rw,this.rh);T.os.value.set(this.w,this.h);T.fresh.value=this.fresh;this.fresh=0;this.pass(this.res,this.hist[0]);const src=this.hist[0].texture;const D=this.down.uniforms,B=this.blur.uniforms,F=this.fin.uniforms,b=this.b,inf=this.r.info;D.th.value=1.15/ex;D.lin.value=1;
  D.t.value=src;D.px.value.set(1/this.w,1/this.h);this.pass(this.down,b[0]);B.t.value=b[0].texture;B.px.value.set(4/this.w,0);this.pass(this.blur,b[1]);B.t.value=b[1].texture;B.px.value.set(0,4/this.h);this.pass(this.blur,b[0]);
  D.t.value=b[0].texture;D.px.value.set(4/this.w,4/this.h);D.th.value=0;D.lin.value=0;this.pass(this.down,b[2]);B.t.value=b[2].texture;B.px.value.set(16/this.w,0);this.pass(this.blur,b[3]);B.t.value=b[3].texture;B.px.value.set(0,16/this.h);this.pass(this.blur,b[2]);
  F.t.value=src;F.b1.value=b[0].texture;F.b2.value=b[2].texture;F.ex.value=ex;F.time.value+=dt;F.res.value.set(this.w,this.h);F.px.value.set(1/this.w,1/this.h,this.sharp??.165);this.pass(this.fin,null)}
}
