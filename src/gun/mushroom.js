// What a bullet turns into. The jacket or copper nose is cut into petals that roll back from a neck, the way the real ones do:
// each has thickness, keeps some of the curve of the tube it came from, and is exactly as long as the expansion measured in the shot needs.
// Lead goes in after that, by how the bullet is built: fused to the petals, washed out of them, or gone.
import * as THREE from 'three';
import {CART} from '../sim/data.js';
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const n3=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-a),v=f(y-b),w=f(z-c);let r=0;for(let i=0;i<8;i++){const p=i&1,q=i>>1&1,s=i>>2;r+=h3(a+p,b+q,c+s)*(p?u:1-u)*(q?v:1-v)*(s?w:1-w)}return r*2-1};
const fb=(x,y,z)=>n3(x,y,z)*.62+n3(x*2.1+7,y*2.1,z*2.1)*.27+n3(x*4.3,y*4.3+3,z*4.3)*.11;
const C={cu:[.66,.30,.165],pure:[.72,.30,.15],torn:[.80,.37,.20],ni:[.60,.585,.55],lead:[.23,.235,.255],dull:[.155,.158,.17],brass:[.70,.48,.19],dark:[.13,.055,.03]};
const mix=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
/* How each build opens. n petals, nk = where the neck ends up (share of the bullet's length), turn = how far round the petals roll (degrees),
   th = wall at the neck and at the petal's end (share of the radius), w = petal width against the metal there is, rag = how torn the edges are,
   cap = lead: [share of the full width, height in radii, roughness, folds], wash = front lead gone, bits = pieces that came off */
const KIND={
 mono:{n:4,nk:.55,turn:216,th:[.44,.17],w:.98,rag:.03,sharp:1,metal:'pure'},
 bonded:{n:5,nk:.44,turn:182,th:[.17,.07],w:1.30,rag:.05,cap:[.985,.62,.05,.11],fuse:1},
 cup:{n:6,nk:.42,turn:196,th:[.15,.045],w:.98,rag:.20,uneven:.30,cap:[.76,.95,.16,.09],gap:1,tilt:.10,dome:.20},
 flat:{n:6,nk:.44,turn:186,th:[.15,.05],w:1.06,rag:.16,uneven:.22,cap:[.82,.85,.13,.09],gap:1,tilt:.07,dome:.16},
 eldx:{n:7,nk:.38,turn:208,th:[.15,.035],w:.90,rag:.26,uneven:.36,cap:[.60,.50,.17,.05],gap:1,tilt:.13,bits:3},
 part:{n:6,nk:.58,turn:226,th:[.19,.06],w:.94,rag:.12,uneven:.14,wash:1,bulge:.03,open:1},
 aframe:{n:5,nk:.52,turn:186,th:[.20,.09],w:1.26,rag:.05,cap:[.98,.58,.05,.12],fuse:1,bulge:.13,open:1,metal:'pure'},
 shank:{n:4,nk:.52,turn:180,th:[.22,.10],w:1.22,rag:.05,cap:[.93,.50,.06,.20],fuse:1,metal:'pure'},
 subx:{n:6,nk:.50,turn:178,th:[.13,.07],w:1.0,rag:.04,cap:[.66,.70,.06,.05],gap:1},
 jhp:{n:6,nk:.34,turn:200,th:[.13,.035],w:.84,rag:.34,uneven:.5,cap:[.66,.42,.20,.04],gap:1,tilt:.16,bits:5},
 match:{n:5,nk:.34,turn:120,th:[.11,.03],w:.80,rag:.5,uneven:.7,cap:[.62,.36,.24,.02],gap:1,tilt:.24,oval:.24,bits:7},
 varm:{n:7,nk:.20,turn:150,th:[.11,.03],w:.78,rag:.55,uneven:.7,cap:[.55,.20,.26,.02],gap:1,tilt:.18,oval:.12,bits:12},
 lrhp:{n:4,nk:.44,turn:168,th:[0,0],w:0,rag:0,cap:[1,.66,.10,.17],allLead:1,tilt:.08},
 slug:{n:5,nk:.28,turn:160,th:[0,0],w:0,rag:0,cap:[1,.42,.12,.16],allLead:1,tilt:.10}};
KIND.tmk={...KIND.match,bits:9,nk:.30};
export const styleOf=l=>/^(tbt|ta)\d/.test(l.id)?'shank':l.k==='hardslug'?'slug':l.k;
let bumpT=null;const bump=()=>{if(bumpT)return bumpT;const k=document.createElement('canvas'),S=128;k.width=k.height=S;const x=k.getContext('2d'),d=x.createImageData(S,S);for(let j=0;j<S;j++)for(let i=0;i<S;i++){let v=0,a=.5;for(let f=8;f<=64;f*=2){const X=i/S*f,Y=j/S*f,p=Math.floor(X),q=Math.floor(Y),u=X-p,w=Y-q,g=(m,n)=>h3((m%f+f)%f,(n%f+f)%f,f);v+=a*lp(lp(g(p,q),g(p+1,q),u),lp(g(p,q+1),g(p+1,q+1),u),w);a*=.62}const o=(j*S+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=cl(v)*255;d.data[o+3]=255}x.putImageData(d,0,0);bumpT=new THREE.CanvasTexture(k);bumpT.wrapS=bumpT.wrapT=THREE.RepeatWrapping;return bumpT};
const matOf=(kind,env)=>new THREE.MeshStandardMaterial({vertexColors:true,metalness:kind==='lead'?.82:1,roughness:kind==='lead'?.56:.33,envMap:env,bumpMap:bump(),bumpScale:kind==='lead'?1.5:.45,side:THREE.DoubleSide});
// a heap of surfaces that share one material
class Skin{constructor(){this.p=[];this.c=[];this.t=[];this.i=[]}
 // f(u,v) gives [x,y,z] in mm and k(u,v,p) its colour; wrap joins v=1 to v=0
 surf(nu,nv,wrap,f,k,flip=0){const o=this.p.length/3,W=wrap?nv:nv+1;for(let i=0;i<=nu;i++)for(let j=0;j<W;j++){const q=f(i/nu,j/nv),c=k(i/nu,j/nv,q);this.p.push(q[0],q[1],q[2]);this.c.push(c[0],c[1],c[2]);this.t.push((q[0]+q[2]*.7)*.16,(q[1]+q[2]*.7)*.16)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*W+j,b=o+i*W+(j+1)%(wrap?nv:1e9),d=a+W,e=b+W;flip?this.i.push(a,b,d,b,e,d):this.i.push(a,d,b,b,d,e)}}
 // warp everything afterwards
 bend(f){for(let i=0;i<this.p.length;i+=3){const q=f(this.p[i],this.p[i+1],this.p[i+2]);this.p[i]=q[0];this.p[i+1]=q[1];this.p[i+2]=q[2]}}
 mesh(m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p.map(v=>v*.001),3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.t,2));g.setIndex(this.i);g.computeVertexNormals();return new THREE.Mesh(g,m)}}
const rng=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296);
/* load, res {ratio, keep, build, yaw, bones}, open 0..1. d, L in mm. look = the bullet as it left the case */
export function mushroom(load,res,env,open,look){const B=res.build,st=styleOf(load),K=KIND[st]||KIND.cup,d=(load.d||CART[load.c].d)*25.4,R=d/2,L=load.len*25.4,o=cl(open);
 let sd=7;for(const c of load.id)sd=sd*31+c.charCodeAt(0)|0;const rnd=rng(sd),Z=rnd()*40;
 const met=new Skin,pb=new Skin,q=cl((res.ratio-1)/Math.max(.2,B.e-1),.15,1.25),er=R*Math.max(1.06,res.ratio),hard=(res.bones?.length||0)>0;
 const nickel=look.nickel,JC=K.allLead?(look.wash===0||st==='slug'?C.lead:mix(C.cu,C.lead,.15)):nickel?C.ni:C[K.metal||(look.j==='pure'?'pure':'cu')],IN=K.metal==='pure'?C.torn:mix(C.torn,C.cu,.5);
 // less speed, less of the nose used up
 const neck=L*lp(Math.min(.80,K.nk+.24),K.nk,cl(q*1.1)),turn=K.turn*lp(.42,1,cl(q))*Math.PI/180;
 // petals: length is what makes the widest point come out at the measured diameter
 const gE=u=>Math.pow(u,.82),path=(S,tn,k)=>{const N=26,P=[[R,neck,0]];let r=R,y=neck;for(let i=1;i<=N;i++){const u=(i-.5)/N,shut=-.62*u*(1-k),t=shut+tn*gE(u)*k;r+=Math.sin(t)*S/N;y+=Math.cos(t)*S/N;const e=i/N;P.push([r,y,-.62*e*(1-k)+tn*gE(e)*k])}return P};
 const wide=P=>P.reduce((a,p)=>Math.max(a,p[0]),0),unit=(wide(path(1,turn,1))-R),S1=cl((er-R)/unit,L*.06,L*.55),S=lp((L-neck)*.92,S1,sm(0,K.fuse?.35:.5,o)),ho=sm(0,1,o),hl=K.fuse?sm(0,.55,o):ho;
 const back=look.back,groove=look.grooves||[],can=look.can;
 // ---- the shank: base, grooves, rifling cut by the barrel
 const sr=(y,a)=>{let r=R;const e=y/L;if(back==='bt'&&y<L*.15)r=R*lp(.80,1,sm(0,1,y/(L*.15)));else if(y<.35)r=R-(.35-y)*.8;for(const g of groove){const t=Math.abs(e-g[0])*L;if(t<g[1])r=R*(1-.075*sm(g[1],g[1]*.7,t))}if(can){const t=Math.abs(e-can)*L;if(t<.55)r-=.16*(.6+.4*Math.sin(a*46))*sm(.55,.3,t)}
  if(st!=='slug'&&r>R*.985){const h=(((a+y*.034)/TAU*6)%1+1)%1;if(h<.34)r-=R*.030*sm(0,.07,h)*sm(.34,.27,h)}
  if(K.bulge)r+=R*K.bulge*ho*Math.exp(-Math.pow((y-neck*.66)/(neck*.24),2));return r};
 const ys=[];{const n=44;for(let i=0;i<=n;i++)ys.push(neck*i/n);for(const g of groove)for(const s of[-1,-.72,.72,1])ys.push(g[0]*L+s*g[1]);ys.push(.12,.35);ys.sort((a,b)=>a-b)}const Y=ys.filter(y=>y>=0&&y<=neck);
 const grime=(x,y,z)=>.80+.20*cl(.5+fb(x*.8+Z,y*.8,z*.8)*1.4);
 const tar=K.allLead?pb:met;tar.surf(Y.length-1,96,1,(u,v)=>{const y=Y[Math.round(u*(Y.length-1))],a=v*TAU,r=sr(y,a);return[Math.cos(a)*r,y,Math.sin(a)*r]},(u,v,p)=>{let c=JC;const k=grime(...p);if(K.allLead&&st!=='slug'&&look.wash!==0)c=mix(C.cu,C.lead,sm(.0,.5,fb(p[0]*1.1,p[1]*.8+Z,p[2]*1.1)+.18+p[1]/neck*.5));if(nickel)c=mix(c,C.cu,sm(.25,.6,fb(p[0]*1.5+Z,p[1]*1.1,p[2]*1.5))*.55);const r=Math.hypot(p[0],p[2]);return mul(c,k*(p[1]>L*.16?lp(.66,1,sm(.962,.995,r/R)):1))});
 // base
 {const lead=K.open||K.allLead||look.base==='lead',s=lead?pb:met,b=back==='bt'?.80:.90,hol=st==='slug'?-5:lead?-.25:.18;s.surf(6,48,1,(u,v)=>{const a=v*TAU,r=R*b*(1-u),y=hol<0?-hol*sm(0,.35,u):hol*sm(0,.5,u);return[Math.cos(a)*r,y+(lead?fb(Math.cos(a)*r*1.3,3,Math.sin(a)*r*1.3)*.10:0),Math.sin(a)*r]},(u,v,p)=>mul(lead?C.dull:JC,grime(...p)*.85))}
 // ---- petals
 const P0=K.n,NP=[],spin=rnd()*TAU;
 if(K.w)for(let i=0;i<P0;i++){const f=1-(K.uneven||0)*rnd(),lost=(K.uneven||0)>.4&&rnd()<.25;NP.push({a:spin+(i+(rnd()-.5)*(K.uneven||.02)*.5)/P0*TAU,S:S*(lost?.34:f),t:turn*(1+(rnd()-.5)*(.05+(K.uneven||0)*.6)),k:rnd()*50,tw:(rnd()-.5)*(.03+(K.uneven||0)*.5)})}
 for(const e of NP){const P=path(e.S,e.t,ho),N=P.length-1,nw=18,full=TAU*R/P0;
  // the nose narrows, so each piece of it starts wide at the neck and ends narrow
  const wd=u=>{const r=Math.pow(1-Math.pow(u*.94,2.1),.8),tip=K.sharp?.40:.36;return full*K.w*Math.max(tip,lp(r,1,.30))*(K.sharp?1+.10*Math.sin(u*Math.PI):1)*(1+.10*ho*Math.sin(u*2.6))},
   thk=u=>R*lp(K.th[0],K.th[1],Math.pow(u,.7)),pt=(u,x,top)=>{const s=u*N,i=Math.min(N-1,Math.floor(s)),t=s-i,A=P[i],D=P[i+1],r=lp(A[0],D[0],t),y=lp(A[1],D[1],t),th=lp(A[2],D[2],t),ss=u*e.S;
   // torn end and sides
   const end=K.rag*(1.2*n3(x*3.1+e.k,2,1)+.8*n3(x*8+e.k,5,1))*e.S*.30*u*u-(K.sharp?e.S*.10*Math.pow(Math.abs(x),1.6)*Math.pow(u,5):0),sd_=1+K.rag*(n3(u*5+e.k,Math.sign(x)*9,1))*1.1*sm(0,.25,u);
   const w=wd(u)/2*sd_,rc=lp(R,R*lp(1.05,K.sharp?2.6:1.9,u),ho),ph=x*w/rc,tw=e.tw*u*ho*3,nr=Math.cos(th),ny=-Math.sin(th),h=top?0:-thk(u)*(1-.55*Math.pow(Math.abs(x),K.sharp?5:3)),bx=rc*Math.sin(ph),n=rc*(Math.cos(ph)-1)+h+tw*bx*.5;
   const rr=r+nr*n+Math.sin(th)*end,yy=y+ny*n+Math.cos(th)*end,a=e.a,rag=K.rag*.16*fb(rr*1.2+e.k,yy*1.2,bx*1.2)*u;return[Math.cos(a)*(rr+rag)-Math.sin(a)*bx,yy+rag,Math.sin(a)*(rr+rag)+Math.cos(a)*bx]};
  // once round the edge: the old outside, then the torn inside
  met.surf(N,nw*2,1,(u,v)=>{const top=v<.5,x=top?v*4-1:3-v*4;return pt(u,cl(x,-1,1),top)},(u,v,p)=>{const top=v<.5,x=Math.abs(top?v*4-1:3-v*4);let c=top?JC:IN;if(nickel&&top)c=mix(c,C.cu,sm(.55,1,u+fb(p[0],p[1]+Z,p[2])*.5)*.7);if(!top&&K.fuse)c=mix(C.lead,c,sm(.55,.95,x)*.5+sm(.82,1,u)*.4);else if(!top&&K.gap)c=mix(c,C.lead,cl(.45+fb(p[0]*1.4+Z,p[1]*1.4,p[2]*1.4)*1.4)*.75);let k=grime(...p);if(!top)k*=lp(.55,1,sm(0,.35,u));if(x>.90)k*=1.22;if(top&&u<.16&&x>.75)k*=.7;return mul(c,k)});
  // the cut end
  met.surf(3,nw,0,(u,v)=>{const x=v*2-1,A=pt(1,x,1),D=pt(1,x,0);return[lp(A[0],D[0],u),lp(A[1],D[1],u),lp(A[2],D[2],u)]},(u,v,p)=>mul(IN,grime(...p)*1.1))}
 // ---- the floor between the petals
 if(!K.cap||K.wash||K.gap){const ri=R*(1-K.th[0]*.9),dp=st==='mono'?R*.62:R*.34,s=K.wash||K.gap?pb:met;s.surf(12,48,1,(u,v)=>{const a=v*TAU,r=ri*1.05*(1-u),y=neck+R*.10*(1-u)-dp*ho*(1-Math.pow(1-u,2.6))+fb(Math.cos(a)*r+Z,1,Math.sin(a)*r)*R*(K.wash?.16:.10)*sm(0,.3,u);return[Math.cos(a)*r,y,Math.sin(a)*r]},(u,v,p)=>mul(K.wash?mix(C.dull,C.cu,sm(.1,.5,fb(p[0]*1.3+Z,p[1],p[2]*1.3))*.8):K.gap?C.dull:mix(C.torn,C.dark,.35+.4*u),grime(...p)*lp(1,.6,u)));
  if(K.wash)/* a little lead left smeared on the petals */for(let i=0;i<5;i++){const a=rnd()*TAU,r0=R*(.35+rnd()*.5),s0=R*(.14+.16*rnd());pb.surf(6,10,1,(u,v)=>{const b=v*TAU,w=s0*Math.sin(u*Math.PI*.5),x=r0+Math.cos(b)*w*(1.3+.4*n3(b,i,1)),z=Math.sin(b)*w;return[Math.cos(a)*x-Math.sin(a)*z,neck-R*.12+s0*.42*Math.cos(u*Math.PI*.5)+R*.10*sm(R*.5,R,x),Math.sin(a)*x+Math.cos(a)*z]},(u,v,p)=>mul(C.lead,grime(...p)))}}
 // ---- lead
 if(K.cap&&!K.wash){const [wf,hf,ro,fo]=K.cap,crest=(NP.length?Math.max(...NP.map(e=>Math.max(...path(e.S,e.t,ho).map(p=>p[1])))):neck+(er-R)*.55+R*.1),cr=er*wf,y0=neck-R*.05,top0=neck+(L-neck)*.80,top1=crest+R*hf*(K.fuse?.12:.10)+(K.gap?-R*.06:0)+R*(K.dome||0),mid=K.fuse?lp(neck,crest,.60):lp(neck,crest,.50);
  const ridge=NP.length?path(S,turn,ho):null,onTop=q=>{let y=ridge[0][1];for(const p of ridge){if(p[0]>q)break;y=Math.max(y,p[1])}return y};
  const ph0=K.allLead?2.5:K.fuse?2.05:2.25;
  pb.surf(30,84,1,(u,v)=>{const a=v*TAU,ph=ph0*(1-u),n=P0;// between two petals the lead tears back with them
   let cut=0;for(const e of NP.length?NP:[...Array(n)].map((_,i)=>({a:spin+i/n*TAU})))cut=Math.max(cut,Math.cos(Math.min(Math.PI/2,Math.abs(Math.atan2(Math.sin(a-e.a),Math.cos(a-e.a)))*n/4)));const notch=Math.pow(1-sm(.62,.86,cut),1.3);
   const sq=Math.sin(ph),edge=Math.pow(cl(sq),.62),r1=cr*edge*(1-notch*fo*2.1*sm(.35,1,sq))*(1+ro*1.3*fb(Math.cos(a)*1.7+Z,ph*1.3,Math.sin(a)*1.7)),c=Math.cos(ph),y1=c>0?lp(mid,top1,Math.pow(c,.72)):lp(mid,y0,Math.min(1,-c*1.15));
   // folds run in from the tears, and the middle is hollowed where the tip or cavity was
   let y2;const dish=(/^(tip|tbt|ta|tmk|tac)$|hp|otm|ftx/.test(load.look)||st==='lrhp'||st==='shank'?.34:.14)*R*Math.exp(-Math.pow(sq/.42,2)),y2_=y1-(c>0?dish+notch*fo*R*1.5*sm(.15,.8,sq):0)+ro*R*.75*fb(Math.cos(a)*sq*2.4+Z,4,Math.sin(a)*sq*2.4)*(c>0?1:.3);y2=y2_;
   if(K.fuse&&ridge){const w=cl(r1/er),t=onTop(r1)+R*(K.th[0]*.9+.20*(1-Math.pow(w,5))+.10*(1-w));if(c>-.05)y2=Math.max(onTop(R)+R*.2-dish*.6,t)-notch*fo*R*1.1*sm(.35,.85,sq)+ro*R*1.1*fb(Math.cos(a)*sq*2.4+Z,4,Math.sin(a)*sq*2.4)-(c<.3?(.3-c)*R*.5:0);else y2=lp(y2,Math.min(y2,t-R*.3),.6)}
   const rc=R*.90*Math.pow(cl(Math.sin(Math.min(Math.PI/2,ph*.9))),.8),yc=ph>1.57?lp(neck,y0,.5):lp(neck,top0,Math.pow(Math.cos(ph),.9));
   const r=lp(rc,r1*(K.fuse?lp(Math.min(1,wide(ridge||[[er]])/er),1,ho):1),hl),y=lp(yc,y2,hl);return[Math.cos(a)*r,y,Math.sin(a)*r]},(u,v,p)=>{const r=Math.hypot(p[0],p[2])/cr,f=fb(p[0]*1.1+Z,p[1]*1.1,p[2]*1.1);let c=mix(C.dull,C.lead,cl(.55+f*1.5));if(K.fuse)c=mix(c,IN,sm(.90,1.0,r)*.75);if(K.allLead&&look.wash!==0&&st!=='slug')c=mix(c,C.cu,sm(.10,.45,f)*.35*sm(.5,1,r));return mul(c,grime(...p)*lp(.72,1.08,sm(.05,.8,r)))})}
 // ---- lopsided: nothing that hit an animal stays true
 if(ho>0&&(K.tilt||hard)){const t=(K.tilt||.02)*(hard?1.7:1)*ho,ta=rnd()*TAU,cx=Math.cos(ta),cz=Math.sin(ta),ov=(K.oval||0)*ho*(1+(res.yaw||0)*.3);for(const s of[met,pb])s.bend((x,y,z)=>{const k=sm(neck*.35,neck*1.1,y),g=x*cx+z*cz,y2=y+g*t*k,x2=x+cx*t*R*.8*k,z2=z+cz*t*R*.8*k;if(!ov)return[x2,y2,z2];const m=x2*cx+z2*cz,w=-x2*cz+z2*cx,A=m*(1-ov),W=w*(1+ov*.7);return[A*cx-W*cz,y2,A*cz+W*cx]})}
 // ---- what came off
 if(K.bits){const f=sm(.25,1,o),m=Math.round(K.bits*lp(.4,1,cl(q)));for(let i=0;i<m;i++){const a=i*2.4+rnd(),far=(er*1.25+rnd()*R*2.2)*f,y=neck+(rnd()-.35)*L*.85*f,cu=rnd()<.55,z=R*(cu?.34:.20)*(.5+rnd())*Math.max(.01,sm(.25,.45,o)),ax=new THREE.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),Q=new THREE.Quaternion().setFromAxisAngle(ax,rnd()*6),cu_=.8+rnd()*1.4,v3=new THREE.Vector3,k0=rnd()*50;
  if(cu)met.surf(5,14,1,(u,v)=>{const t=v<.5,x=(t?v*4-1:3-v*4)*z*(1+.5*n3(u*3,k0,1))*(1-.5*u*u),l=(u-.5)*z*3*(1+.25*n3(x*2,k0,3)),b=l/z*cu_*.5;v3.set(x,Math.sin(b)*z/cu_*1.6,z*(Math.cos(b)-1)/cu_*1.6+(t?0:z*.16)).applyQuaternion(Q);return[Math.cos(a)*far+v3.x,y+v3.y,Math.sin(a)*far+v3.z]},(u,v,p)=>mul(v<.5?JC:mix(IN,C.lead,.5),grime(...p)));
  else pb.surf(7,10,1,(u,v)=>{const p=u*Math.PI,b=v*TAU;v3.set(Math.sin(p)*Math.cos(b),Math.cos(p)*.6,Math.sin(p)*Math.sin(b)*1.3);const g=1+.6*n3(v3.x*1.6+k0,v3.y*1.6,v3.z*1.6);v3.multiplyScalar(z*g).applyQuaternion(Q);return[Math.cos(a)*far+v3.x,y+v3.y,Math.sin(a)*far+v3.z]},(u,v,p)=>mul(C.lead,grime(...p)))}}
 const g=new THREE.Group();if(met.p.length)g.add(met.mesh(matOf('cu',env)));if(pb.p.length)g.add(pb.mesh(matOf('lead',env)));let hi=0;for(const s of[met,pb])for(let i=1;i<s.p.length;i+=3)if(s.p[i]>hi)hi=s.p[i];g.userData.len=Math.min(hi,L)*.001;return g}
// a turned part meets itself along one line: share the light across it
export function weld(g){const p=g.attributes.position,n=g.attributes.normal,M=new Map;for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*4e5)+','+Math.round(p.getY(i)*4e5)+','+Math.round(p.getZ(i)*4e5);let a=M.get(k);if(!a)M.set(k,a=[]);a.push(i)}for(const a of M.values())if(a.length>1&&a.length<5){let x=0,y=0,z=0;for(const i of a){x+=n.getX(i);y+=n.getY(i);z+=n.getZ(i)}const l=Math.hypot(x,y,z)||1;for(const i of a)n.setXYZ(i,x/l,y/l,z/l)}n.needsUpdate=true}
/* Bullets that do not open: bent, flattened, scuffed or hardly marked */
export function scuffed(mesh,load,res,open=1){const k=load.k,d=(load.d||CART[load.c].d)*25.4,R=d/2*.001,L=mesh.userData.len||load.len*.0254,o=sm(0,1,open);let sd=5;for(const c of load.id)sd=sd*31+c.charCodeAt(0)|0;const Z=Math.abs(sd%97),yw=cl(res.yaw||0);
 for(const q of mesh.children){const a=q.geometry?.attributes.position;if(!a)continue;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);const u=y/L,N=fb(x/R*1.6+Z,y/R*1.6,z/R*1.6);
   if(k==='fmj'){/* turned over in flight: squeezed flat at the back and bent like a banana */const f=o*(.35+.65*yw),s=sm(.95,.05,u);x*=1+.24*f*s;z*=1-.30*f*s;x+=R*.55*f*Math.pow(u*2-1,2)-R*.30*f}
   else if(k==='lrn'){const s=sm(.62,1,u);if(u>.64)y=lp(y,L*(.64+.17*(1-Math.exp(-(u-.64)/.15))),o);const w=1+.16*sm(.45,.85,u)*o;x=x*w+R*.16*s*o;z*=w;x+=N*R*.07*s;y+=N*R*.10*s}
   else if(k==='hard'){const s=sm(.70,1,u);y-=L*.045*s*o;const w=1+.11*sm(.72,.98,u)*o;x*=w;z*=w;y+=N*R*.09*s;x+=N*R*.05*s}
   else if(k==='solid'){const s=sm(.86,1,u);y+=N*R*.03*s-L*.008*s*o}
   else if(k==='pellet'){/* each ball comes out with flats on it */for(let j=0;j<5;j++){const t=j*2.4+Z,c=Math.cos(j*1.9+Z),e=Math.sqrt(1-c*c),nx=Math.cos(t)*e,nz=Math.sin(t)*e,h=R*(.78+.16*h3(j,Z,1)),cy=y,p=x*nx+cy*c+z*nz;if(p>h){const g=(p-h)*.92*o;x-=nx*g;y-=c*g;z-=nz*g}}}
   else if(u>.9){y-=L*.03*(u-.9)*10*o}
   a.setXYZ(i,x,y,z)}a.needsUpdate=true;q.geometry.computeVertexNormals();weld(q.geometry)}
 if(k==='fmj'&&yw>.3){const s=new Skin;const b=R*1000;s.surf(8,24,1,(u,v)=>{const a=v*TAU,r=b*.80*(1-u*.9);return[Math.cos(a)*r*(1+.24*yw)+b*.25*yw,-b*.34*sm(0,.9,u)*yw-fb(Math.cos(a)*2,u*3,Math.sin(a)*2)*b*.10,Math.sin(a)*r*(1-.30*yw)]},(u,v,p)=>mul(C.lead,.9));mesh.add(s.mesh(matOf('lead',mesh.children[0].material.envMap)))}return mesh}

/* The same bullet opening, for slow motion. Stages are made one at a time while there is time to spare, and the shape slides between them */
export class Opening{constructor(load,res,env,look){Object.assign(this,{load,res,env,look});this.K=[.12,.24,.36,.50,.66,.82,1];this.s=[];this.g=null}
 // makes one stage; true when all are there
 build(){if(this.s.length<this.K.length)this.s.push(mushroom(this.load,this.res,this.env,this.K[this.s.length],this.look));return this.s.length>=this.K.length}
 // the bullet at o. Anything not made yet is made now
 at(o){while(!this.build());if(!this.g){this.g=mushroom(this.load,this.res,this.env,this.K[0],this.look);for(const m of this.g.children)m.geometry.attributes.position.usage=m.geometry.attributes.normal.usage=THREE.DynamicDrawUsage}
  const K=this.K;let i=0;while(i<K.length-2&&o>K[i+1])i++;const t=cl((o-K[i])/(K[i+1]-K[i])),k=i+t;if(k===this.k)return this.g;this.k=k;this.g.children.forEach((m,j)=>{const A=this.s[i].children[j].geometry.attributes,D=this.s[i+1].children[j].geometry.attributes,G=m.geometry.attributes;for(const n of['position','normal']){const a=A[n].array,d=D[n].array,g=G[n].array;for(let q=0;q<g.length;q++)g[q]=a[q]+(d[q]-a[q])*t;G[n].needsUpdate=true}});return this.g}
 drop(){if(this.g)this.g.removeFromParent();for(const s of[this.g,...this.s])s?.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}});this.s=[];this.g=null}}
