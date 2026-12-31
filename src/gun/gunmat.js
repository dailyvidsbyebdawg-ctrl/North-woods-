// Object-space PBR for firearms: oiled walnut, bluing, stainless, anodizing, polymer, cut checkering, engraving, edge wear.
import * as THREE from 'three';
import {NOISE} from '../core/env.js';
import {tex} from '../core/assets.js';
let W=null;export async function loadGunTex(){return W??=await (async()=>{const [wood,wear]=await Promise.all([tex('tex/walnut.webp'),tex('tex/wear.webp',false)]);for(const t of[wood,wear]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}return{wood,wear}})()}
// kind: 0 metal 1 wood 2 polymer 3 laminate 4 camo ; c colour, r roughness, m metalness, sc scratch amount, br brushed amount, tx texture mode 0 none 1 checker 2 stipple
const D={blued:{k:0,c:[.022,.024,.029],r:.30,m:1,sc:.5,sp:.75},blued_gloss:{k:0,c:[.018,.020,.027],r:.15,m:1,sc:.3,sp:.85},blued_edge:{k:0,c:[.11,.112,.12],r:.26,m:1,sc:.5,sp:.9,ed:1},blued_gloss_edge:{k:0,c:[.09,.09,.10],r:.2,m:1,sc:.4,ed:1},
 stainless:{k:0,c:[.27,.265,.255],r:.36,m:1,sc:.35,br:.6},stainless_edge:{k:0,c:[.40,.395,.38],r:.26,m:1,sc:.3,br:.3},steel:{k:0,c:[.30,.30,.30],r:.33,m:1,sc:.5,br:.3},steel_bright:{k:0,c:[.36,.355,.34],r:.24,m:1,sc:.4,br:.6},steel_dark:{k:0,c:[.055,.055,.06],r:.38,m:1,sc:.4},steel_jewel:{k:0,c:[.50,.49,.47],r:.22,m:1,sc:.2,jw:1},
 parker:{k:0,c:[.026,.027,.028],r:.58,m:.8,sc:.25,gr:1},parker_edge:{k:0,c:[.13,.13,.13],r:.42,m:.95,sc:.4},anodized:{k:0,c:[.014,.0145,.016],r:.52,m:.6,sc:.22,gr:.7},anodized_edge:{k:0,c:[.055,.055,.058],r:.38,m:.8,sc:.4},cerakote:{k:0,c:[.115,.098,.070],r:.58,m:.12,sc:.12,gr:.8},scope:{k:0,c:[.012,.0125,.0135],r:.40,m:.55,sc:.12,gr:.5},brass:{k:0,c:[.62,.42,.16],r:.28,m:1,sc:.4},follower:{k:0,c:[.34,.33,.31],r:.4,m:1,sc:.4,br:.4},
 walnut:{k:1,c:[.36,.37,.38],r:.46,m:0},walnut_checker:{k:1,c:[.26,.26,.27],r:.6,m:0,tx:1},walnut_gloss:{k:1,c:[.46,.40,.36],r:.14,m:0},gloss_checker:{k:1,c:[.32,.28,.26],r:.4,m:0,tx:1},
 synthetic:{k:2,c:[.012,.0125,.013],r:.66,m:0,gr:1.4},synthetic_gray:{k:2,c:[.070,.074,.076],r:.62,m:0,gr:1.6,web:1},stipple:{k:2,c:[.009,.0095,.010],r:.78,m:0,tx:2},stipple_gray:{k:2,c:[.05,.053,.055],r:.76,m:0,tx:2},polymer:{k:2,c:[.010,.0105,.011],r:.56,m:0,gr:1},rubber:{k:2,c:[.017,.016,.0155],r:.88,m:0,gr:.6},white:{k:2,c:[.72,.70,.64],r:.4,m:0},
 lam_checker:{k:3,c:[.055,.055,.054],c2:[.026,.026,.028],c3:[.085,.084,.080],r:.55,m:0,tx:1},tan:{k:2,c:[.150,.118,.075],r:.68,m:0,gr:1.3},stipple_tan:{k:2,c:[.115,.090,.058],r:.8,m:0,tx:2},can:{k:0,c:[.021,.0215,.0225],r:.50,m:.7,sc:.25,gr:.9},red:{k:0,c:[.30,.012,.010],r:.34,m:.8,sc:.2},brass_dark:{k:0,c:[.20,.145,.065],r:.30,m:1,sc:.3},carbon:{k:7,c:[.0055,.0058,.0065],c2:[.024,.025,.028],r:.36,m:0},strap:{k:5,c:[.120,.058,.024],r:.62,m:0},web:{k:2,c:[.016,.0175,.014],r:.92,m:0,gr:1.6},
 laminate_green:{k:3,c:[.045,.055,.028],c2:[.105,.046,.020],c3:[.018,.021,.014],r:.34,m:0},laminate_gray:{k:3,c:[.085,.085,.083],c2:[.028,.028,.030],c3:[.15,.147,.14],r:.36,m:0},laminate_checker:{k:3,c:[.040,.043,.034],c2:[.060,.036,.022],c3:[.020,.021,.018],r:.55,m:0,tx:1},camo:{k:4,c:[.13,.105,.065],c2:[.055,.048,.032],c3:[.20,.17,.115],r:.62,m:0,gr:.8},bore:{k:2,c:[.004,.004,.004],r:.9,m:0},orange:{k:2,c:[.9,.20,.02],r:.5,m:0},glove:{k:5,c:[.085,.043,.020],r:.72,m:0},cuff:{k:5,c:[.075,.042,.022],r:.85,m:0},wool:{k:6,c:[.115,.008,.007],c2:[.010,.009,.009],r:.95,m:0}};
export function gunMaterial(name,env,decal){name=name.replace(/\.\d+$/,'');if(name==='glass'){return new THREE.MeshStandardMaterial({color:0x0a0d12,metalness:.0,roughness:.05,envMap:env,envMapIntensity:1.6,transparent:true,opacity:.82})}
 if(name.endsWith('_checker')&&name==='laminate_checker')name='laminate_checker';const d=D[name]||D.steel,V=(a,b)=>new THREE.Vector3(...(a||b));
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:d.r,metalness:d.m,envMap:env,envMapIntensity:d.k===0?(d.m>.9?1:.62):d.k===2?.45:d.k===7?.34:.8,vertexColors:true});m.name=name;
 const def={K:d.k,TX:d.tx||0,BR:(d.br||0).toFixed(2),SC:(d.sc||0).toFixed(2),GR:(d.gr||0).toFixed(2),JW:d.jw||0,WEB:d.web||0,DEC:decal&&d.k===0?1:0};m.defines={...m.defines,...def};
 m.customProgramCacheKey=()=>'gun'+JSON.stringify(def);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{gW:{value:W.wood},gR:{value:W.wear},c1:{value:V(d.c)},c2:{value:V(d.c2,d.c)},c3:{value:V(d.c3,d.c)},dT:{value:decal?.t||null},dR:{value:new THREE.Vector4(...(decal?.r||[0,0,1,1]))}});m.userData.s=s;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=(modelMatrix*vec4(0.,0.,0.,1.)).xyz*0.+position; vNo=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vO,vNo; uniform sampler2D gW,gR,dT; uniform vec3 c1,c2,c3; uniform vec4 dR; vec3 gBump; float gRo;
 ${NOISE}
 vec3 tri(sampler2D t,float k){vec3 w=pow(abs(normalize(vNo)),vec3(4.)); w/=w.x+w.y+w.z; vec3 p=vO*k; return texture2D(t,p.yz).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z;}`)
  .replace('#include <map_fragment>',`
 gBump=vec3(0.); gRo=0.; vec3 No=normalize(vNo); vec3 wr=tri(gR,9.); float fw=length(fwidth(vO)); vec3 col=c1;
 #if K==1
  vec2 wp=abs(No.y)>.75?vec2(vO.x*2.1,vO.z*3.2+.3):vec2(vO.x*2.1,vO.y*3.2+.02*sin(vO.x*9.)+sign(No.z)*.21); vec3 wd=texture2D(gW,wp).rgb; wd=pow(wd,vec3(1.15)); col=c1*wd*1.45; float pore=vn(vec2(vO.x*160.,(abs(No.y)>.75?vO.z:vO.y)*1900.)); col*=1.-.28*smoothstep(.72,.95,pore)*(1.-smoothstep(.0003,.0012,fw)); gRo+=.10*(wr.r-.5)+.06*(1.-wd.r);
 #elif K==3
  float ly=vO.z+.0035*sin(vO.x*3.); float L=floor(ly/.0016); float q=h12(vec2(L,3.)); col=q<.38?c1:q<.72?c2:c3; float gw=vn(vec2(vO.x*70.,vO.y*900.+L*17.)); col*=.78+.42*gw; float e=abs(fract(ly/.0016)-.5); col*=1.-.35*smoothstep(.42,.5,e);
 #elif K==4
  float a1=vn(vO.xy*22.+vO.z*9.),a2=vn(vO.xy*46.+31.); float st=vn(vec2(vO.x*14.+vO.y*30.,vO.y*160.-vO.x*70.)); col=mix(c1,c2,smoothstep(.52,.56,a1)); col=mix(col,c3,smoothstep(.60,.64,a2)*.9); col=mix(col,c2*.5,smoothstep(.76,.80,st)*.85);
 #elif K==5
  vec3 w2=tri(gR,34.); float cr=smoothstep(.10,.0,abs(vn(vO.xy*70.+vO.z*55.)-.5)); col=c1*(.72+.75*wr.r)*(1.-.28*cr); float lg=vn(vO.xz*620.+vO.y*300.); gBump+=vec3(w2.b-.5,lg-.5,0.)*.35*(1.-smoothstep(.0003,.0012,fw)); gRo+=(.5-wr.r)*.2;
 #elif K==6
  vec2 pc=vec2(vO.x*.8+vO.y*.6,vO.z*1.1-vO.y*.75+vO.x*.2)/.052; float A=step(.5,fract(pc.x)),B2=step(.5,fract(pc.y)); float tw=step(.5,fract((vO.x+vO.y+vO.z)*420.)); float mixr=(A+B2)*.5; mixr=mixr>.4&&mixr<.6?mix(.35,.75,tw):mixr; col=mix(c2,c1,mixr); float fz=vn(vec2(vO.x+vO.y,vO.z)*900.); col*=.65+.7*fz; gBump+=vec3(fz-.5,vn(vO.zy*900.)-.5,0.)*.8*(1.-smoothstep(.0004,.0015,fw));
 #elif K==7
  { vec2 cq=vec2(vO.x,abs(No.y)>.7?vO.z:vO.y)/.0036; vec2 ci=floor(cq); float tw7=mod(ci.x+ci.y,4.); float hv=step(tw7,1.5); vec2 cf=fract(cq)-.5; float ff=1.-smoothstep(.0008,.0030,fw); float cv7=hv>.5?cf.y:cf.x; float shn=.5+.5*dot(normalize(vNormal),normalize(vec3(hv>.5?.5:-.5,.6,.6))); col=mix(c1,c2,mix(.35,clamp(shn*(1.-abs(cv7)*1.1)*(hv>.5?1.:.45),0.,1.),ff)); gBump+=vec3(hv>.5?0.:cf.x,hv>.5?cf.y:0.,0.)*.10*ff; }
 #else
  col=c1*(1.+(wr.r-.5)*.35);
 #endif
 #if WEB
  float wb=smoothstep(.028,.0,abs(vn(vO.xy*95.+vO.z*60.)-.5)); col=mix(col,vec3(.012),wb*.8);
 #endif
 #if K==0
  col+=c1*SC*wr.g*1.6+vec3(.05)*SC*wr.g*float(METALB); gRo+=(wr.r-.5)*.16+SC*wr.g*.12;
  #if JW
   vec2 jp=vec2(vO.x,atan(vO.y,vO.z)*.0088)/.0042; vec2 ji=fract(jp)-.5; float jr=length(ji); float ja=atan(ji.y,ji.x); gBump+=vec3(sin(jr*90.)*cos(ja),sin(jr*90.)*sin(ja),0.)*.10*(1.-smoothstep(.0002,.001,fw));
  #endif
 #endif
 #if DEC
  if(No.z<-.12){vec2 du=vec2((vO.x-dR.x)/(dR.z-dR.x),(vO.y-dR.y)/(dR.w-dR.y)); if(du.x>0.&&du.x<1.&&du.y>0.&&du.y<1.){float t=texture2D(dT,vec2(1.-du.x,du.y)).r; col=mix(col,vec3(.30,.29,.27)*(.35+length(c1)),t*.75); gRo+=t*.2;}}
 #endif
 #if TX==1
  vec2 cp=vec2(vO.x,abs(No.y)>.8?vO.z:vO.y*1.06); float sp=.00145; float u1=(cp.x*.5+cp.y*.866)/sp,u2=(cp.x*.5-cp.y*.866)/sp; float f1=abs(fract(u1)-.5)*2.,f2=abs(fract(u2)-.5)*2.; float fd=1.-smoothstep(sp*.25,sp*.9,fw); float s1=(fract(u1)<.5?-1.:1.),s2=(fract(u2)<.5?-1.:1.); gBump+=vec3((s1+s2)*.5,(s1-s2)*.866,0.)*.42*fd; float gv=max(f1,f2); col*=1.-.55*smoothstep(.62,1.,gv)*fd-.18*(1.-fd); 
 #elif TX==2
  float sq=vn(vO.xy*1500.+vO.z*700.); float sf=1.-smoothstep(.0002,.0009,fw); gBump+=vec3(vn(vO.xy*1500.+vO.z*700.+vec2(.4,0.))-sq,vn(vO.xy*1500.+vO.z*700.+vec2(0.,.4))-sq,0.)*1.3*sf; col*=.75+.5*sq*sf+.25*(1.-sf);
 #endif
 { float g1=wr.b-.5; float bf=1.-smoothstep(.0002,.0012,fw); gBump+=vec3(dFdx(g1),dFdy(g1),0.)*0.; col*=1.+g1*GR*.5*bf; gRo+=abs(g1)*GR*.3*bf; }
 #ifdef BRUSH
  float bl=vn(vec2(vO.x*22.,(abs(No.y)>.75?vO.z:vO.y)*2600.)); col*=1.+BR*(bl-.5)*.30; gRo+=BR*(bl-.5)*.14; gBump.y+=BR*(bl-.5)*.10*(1.-smoothstep(.0002,.0009,fw));
 #endif
 diffuseColor.rgb=col;`.replace('float(METALB)','1.'))
  .replace('#include <color_fragment>','float ao=vColor.r; diffuseColor.rgb*=mix(1.,.45+.55*ao,.9);')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness+gRo+.18*(1.-ao),.06,1.);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{ vec3 vb=normalize(cross(dFdy(-vViewPosition),dFdx(-vViewPosition))); normal=normalize(normal+normalize((viewMatrix*vec4(0.,0.,0.,1.)).xyz+1e-5)*0.+mat3(gVx,gVy,gVz)*gBump); }')
  .replace('#include <envmap_fragment>','#include <envmap_fragment>').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=mix(.12,1.,smoothstep(.2,.9,ao)); reflectedLight.directSpecular*=mix(.4,1.,ao);');
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 gVx,gVy,gVz;').replace('#include <begin_vertex>','#include <begin_vertex>\ngVx=normalize(normalMatrix*vec3(1.,0.,0.)); gVy=normalize(normalMatrix*vec3(0.,1.,0.)); gVz=normalize(normalMatrix*vec3(0.,0.,1.));');
  s.fragmentShader=s.fragmentShader.replace('varying vec3 vO,vNo;','varying vec3 vO,vNo,gVx,gVy,gVz;')};
 if(d.br)m.defines.BRUSH=1;return m}
export function markDecal(lines,r){const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,128);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';lines.forEach((t,i)=>{let f=lines.length>1?46:64;do{x.font=`600 ${f}px "Arial Narrow",Arial,sans-serif`;f-=2}while(x.measureText(t).width>980);x.fillText(t,512,lines.length>1?36+i*56:64)});const t=new THREE.CanvasTexture(c);t.anisotropy=8;return{t,r}}
