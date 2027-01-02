// What a body does once the animal inside it is gone. The skeleton becomes a set of weights joined by rods that start with the exact pose and speed
// the animal died with, so a runner tumbles, a standing one folds at the knees and a bedded one slumps where it lies.
import * as THREE from 'three';
import {heightAt} from '../world/terrain.js';
import {clamp,lerp,smooth} from '../core/util.js';
const V=THREE.Vector3,Q=THREE.Quaternion,M=THREE.Matrix4,H=1/120,G=9.81,ONE=new Q;
const a=new V,b=new V,c=new V,d=new V,n=new V,m4=new M;
const basis=(z,y)=>{const Z=z.clone().normalize(),Y=y.clone().addScaledVector(Z,-y.dot(Z)).normalize();return new Q().setFromRotationMatrix(new M().makeBasis(new V().crossVectors(Y,Z),Y,Z))};
// How thick each leg bone really is on this animal's model, at its upper joint, so a dead leg rests on the ground and not half in it
const THICK={};
function thick(B,bones){const key=B.species;if(THICK[key])return THICK[key];const out={},h=B.hideMesh?.(),P=B.rig.P;if(!h)return out;const g=h.geometry.attributes,ps=g.position,si=g.skinIndex,sw=g.skinWeight,nm=h.skeleton.bones.map(b=>b.name);for(let i=0;i<bones.length-1;i++){const k=bones[i],n=bones[i+1],A=P[k],C=P[n];if(!A||!C)continue;const id=nm.indexOf(B.rig.b[k].name);if(id<0)continue;a.set(...A);b.set(...C).sub(a);const L=b.length()||1;b.divideScalar(L);const q=[];for(let v=0;v<ps.count;v++){let w=0;for(let j=0;j<4;j++)if(si.getComponent(v,j)===id)w+=sw.getComponent(v,j);if(w<.35)continue;c.fromBufferAttribute(ps,v).sub(a);const t=c.dot(b)/L;if(t<-.05||t>.40)continue;q.push(c.addScaledVector(b,-t*L).length())}if(q.length>7){q.sort((x,y)=>x-y);out[k]=q[q.length*.35|0]}}return THICK[key]=out}
export class Ragdoll{
 // kind: how it was lost. drop = nerves cut, fold = ran out of blood on its feet, run = the same at speed, bed = already lying. o: {brain, vy, solid}
 constructor(B,kind,o={}){this.B=B;this.kind=kind;this.o=o;const R=B.rig,P=this.P=R.P,S=this.S=B.traits.scale,bird=this.bird=!!R.bird,hgt=B.hgt,hw=B.halfW,L=this.L=hgt;this.t=0;this.rest=0;this.done=false;this.q=[];this.names=[];
  B.grp.updateMatrixWorld(true);this.g0=B.grp.position.clone();this.yaw=B.grp.rotation.y;this.w2l=new M().compose(this.g0,new Q().setFromAxisAngle(new V(0,1,0),this.yaw),new V(1,1,1)).invert();
  const J=(k)=>new V(P[k][0]*S[0],P[k][1]*S[1],P[k][2]*S[2]);this.J=J;
  // rest position in metres, the bone it rides on, size, weight
  const add=(k,bone,r,rad,w)=>{this.names.push(k);this.q.push({k,bone,r,off:new V(r.x/S[0]-P[bone][0],r.y/S[1]-P[bone][1],r.z/S[2]-P[bone][2]),rad,w:1/w,p:new V,o:new V,v:new V,gy:0});return this.q.length-1};
  const legs=bird?[['ThighL','ShankL','FootL'],['ThighR','ShankR','FootR']]:['L','R'].flatMap(s=>[['FrontUpper'+s,'FrontLower'+s,'FrontCannon'+s,'FrontFoot'+s],['RearUpper'+s,'RearLower'+s,'RearCannon'+s,'RearFoot'+s]]);
  const fu=bird?null:J('FrontUpperL'),ru=J(bird?'ThighL':'RearUpperL'),cj=J('Chest'),pj=J('Pelvis'),top=bird?cj.y+hgt*.16:hgt*.97,cx=bird?cj.x:fu.x,two=!!R.Z?.biped,bot=bird?cj.y-hgt*.26:two?cj.y-hw*1.1:J('FrontLowerL').y,rad=.012*L,cy=(top+bot)/2,pt=pj.y+(top-cj.y)*.85,pb=bird?pj.y-hgt*.16:two?pj.y-hw*1.05:J('RearLowerL').y,pyy=(pt+pb)/2;
  const chest=[add('CT','Chest',new V(cx,top,0),rad,7),add('CB','Chest',new V(cx,bot,0),rad,7),add('CL','Chest',new V(cx,cy,hw*.94),rad,7),add('CR','Chest',new V(cx,cy,-hw*.94),rad,7),add('N1','Neck',J('Neck'),hw*.45,4)];
  const pel=[add('PT','Pelvis',new V(ru.x,pt,0),rad,6),add('PB','Pelvis',new V(ru.x,pb,0),rad,6),add('PL','Pelvis',new V(ru.x,pyy,hw*.84),rad,6),add('PR','Pelvis',new V(ru.x,pyy,-hw*.84),rad,6)];
  this.C=[];const rod=(i,j,k=1,mode=0,f=1)=>{const l=this.q[i].r.distanceTo(this.q[j].r)*f;this.C.push([i,j,l,k,mode])};
  const N2=add('N2','Neck2',J('Neck2'),hw*.36,2),HD=add('H','Head',J('Head'),hw*.30,2),hj=J('Head'),hl=(R.Z?.hl||(bird?.11:B.species==='elephant'?.20:.26))*L*(B.species==='bear'?.9:1);
  const MZ=add('M','Head',new V(hj.x-hl,hj.y-hl*(R.Z?.hl?.18:.55),0),hw*(bird?.08:.17),1.2),ew=hw*.34,EL=add('EL','Head',new V(hj.x,hj.y+hw*.18,ew),.01*L,.7),ER=add('ER','Head',new V(hj.x,hj.y+hw*.18,-ew),.01*L,.7),head=[HD,MZ,EL,ER];
  // antlers and horns keep the head from sinking into the ground
  const an=B.kit.antlers;if(an){const g=an.geometry.attributes.position,best={};for(let i=0;i<g.count;i+=3){a.fromBufferAttribute(g,i);const s=a.z>0?'L':'R';for(const [k,v]of[['y',a.y],['z',Math.abs(a.z)],['x',-a.x]]){const q=best[k+s];if(!q||v>q.v)best[k+s]={v,p:a.clone()}}}for(const k in best){const q=best[k].p;head.push(add('A'+k,'Head',new V((P.Head[0]+q.x)*S[0],(P.Head[1]+q.y)*S[1],(P.Head[2]+q.z)*S[2]),.008*L,.5))}}
  this.rigid=[chest,pel,head];for(const g of this.rigid)for(let i=0;i<g.length;i++)for(let j=0;j<i;j++)rod(g[i],g[j]);
  // a back that bends and twists a little
  const [CT,CB,CL,CR,N1]=chest,[PT,PB,PL,PR]=pel,back=[[CT,PT,.6],[CB,PB,.22],[CL,PL,.45],[CR,PR,.45],[CL,PR,.16],[CR,PL,.16],[CT,PB,.12],[CB,PT,.12]];for(const [i,j,k]of back)rod(i,j,k);
  rod(N1,N2);rod(N2,HD);rod(N1,HD,1,1,.86);rod(N2,MZ,1,1,.86);rod(N1,MZ,1,1,.80);rod(HD,CT,.8,1,.80);rod(HD,CB,.8,1,.80);rod(MZ,CB,.8,1,.72);rod(MZ,CT,.6,1,.72);for(const e of[EL,ER]){rod(N2,e,.6,1,.8);rod(N1,e,.8,1,.86)}for(const s of[CL,CR]){rod(N2,s,.8,1,.80);rod(HD,s,.8,1,.74)}for(const [i,j]of[[CT,PT],[CB,PB],[CL,PL],[CR,PR]])rod(i,j,.9,1,.86);for(const i of[N2,...head])this.q[i].head=1;
  this.legs=legs.map((bn,li)=>{const front=!bird&&li%2===0,g=front?chest:pel,s=bn[0].endsWith('L')?1:-1,id=bn.map((k,i)=>add(k,k,J(k),(i===0?.9:i===1?.55:.32)*hw*(bird?.12:.20),i===0?4:i===1?1.6:.8)),f=J(bn.at(-1)),toe=add(bn.at(-1)+'T',bn.at(-1),new V(f.x-(bird?.10:.035)*L,Math.min(.004*L,f.y*.2),f.z),.006*L,.5);id.push(toe);for(const k of g)rod(id[0],k);for(let i=1;i<id.length;i++)rod(id[i-1],id[i]);
   // each joint folds one way only and not flat
   const seg=(i,j)=>this.q[id[i]].r.distanceTo(this.q[id[j]].r);const hinge=[];for(let i=1;i<id.length-1;i++){hinge.push([id[i-1],id[i],id[i+1]]);const sum=seg(i-1,i)+seg(i,i+1);this.C.push([id[i-1],id[i+1],sum*(i===id.length-2?(two?.55:.84):bird?.34:two?.30:.50),.6,1])}
   // knees bend: elbow and hock point back, stifle and knee point forward
   const sign=bird?[-1,1]:front?[1,-1,-1]:[-1,1,-1];return{id,front,s,g,hinge:hinge.map((h,i)=>[...h,sign[i]]),len:id.slice(1).reduce((q,_,i)=>q+seg(i,i+1),0),lm:R.limp?.[(front?0:2)+(s>0?0:1)]||0,ph:Math.random()*6.3,bn}});
  if(!bird){const s0=(S[1]+S[2])/2;for(const l of this.legs){const T=thick(B,l.bn);/* the thigh and shoulder are held up by the body they hang from */l.bn.forEach((k,i)=>{const q=this.q[l.id[i]],w=T[k]??(i===l.bn.length-1&&T[l.bn[i-1]]);if(w)q.rad=clamp(w*s0*.9,q.rad,(i===0?.34:i===1?.30:.2)*hw)});this.q[l.id.at(-1)].rad=Math.max(this.q[l.id.at(-1)].rad,this.q[l.id.at(-2)].rad*.55)}}
  const chain=(bn,off,r,w)=>{const id=bn.map(k=>add(k,k,J(k),r,w)),l=J(bn.at(-1)).add(off);id.push(add(bn.at(-1)+'E',bn.at(-1),l,r,w));for(let i=1;i<id.length;i++)rod(id[i-1],id[i]);return{bn,id}};this.chains=[];
  if(R.b.Tail4){/* a long heavy tail that bends, but not like rope */const bn=['Tail','Tail2','Tail3','Tail4'],e=J('Tail4').sub(J('Tail3')),T=chain(bn,e,.05*L,1.6),q=T.id;q.forEach((i,j)=>{this.q[i].rad=hw*[.55,.36,.24,.15,.08][j];this.q[i].w=1/[5,3,2,1.2,.6][j]});for(const k of pel)rod(q[0],k);const two_=(i,j,f,s)=>this.C.push([i,j,this.q[i].r.distanceTo(this.q[j].r)*f,s,1]);for(let i=2;i<q.length;i++)two_(q[i-2],q[i],two?.82:.93,two?.5:.8);/* on two legs the tail is half the animal. Held out straight it would prop the hips up in the air */for(const k of pel)two_(k,q[1],two?.68:.88,two?.4:.7);if(!two)for(const k of chest.slice(0,4))two_(k,q[1],.9,.5);T.g='P';this.chains.push(T)}else if(R.b.Tail){const T=chain(['Tail'],new V(.10*L,bird?-.02*L:-.12*L,0),.012*L,.3);for(const k of pel)rod(T.id[0],k);T.g='P';this.chains.push(T)}
  if(R.b.Trunk0){const T=chain(['Trunk0','Trunk1','Trunk2','Trunk3','Trunk4','Trunk5'],new V(0,-.2*S[1],0),.055*L,1);for(const k of head.slice(0,4))rod(T.id[0],k);T.g='H';this.chains.push(T);for(let i=2;i<T.id.length;i++)this.C.push([T.id[i-2],T.id[i],this.q[T.id[i-2]].r.distanceTo(this.q[T.id[i]].r)*.7,.4,1])}
  // Start from the pose and the motion of the last living moment
  this.sample('p');const w=B.want||{},sp=o.v??Math.max(B.v||0,B.v0||0,w.v||0);const p0=this.q.map(q=>q.p.clone());if(kind!=='bed'&&sp>.05){R.update(1/60,{...w,v:sp});B.grp.updateMatrixWorld(true);this.sample('p')}const vm=6+sp*.8;this.q.forEach((q,i)=>{q.v.subVectors(q.p,p0[i]).multiplyScalar(60);if(q.v.length()>vm)q.v.setLength(vm);q.v.x-=sp;q.v.y+=o.vy||0;q.o.copy(q.p)});
  this.q0={};for(const k in R.b)this.q0[k]=R.b[k].quaternion.clone();
  // The last of its muscle: legs hold their shape for a moment, then give way one after another
  for(const l of this.legs)l.wait=kind==='fold'?.7*Math.sqrt(L):kind==='bed'?.5:0;const T={drop:.05,run:.16,fold:.85,bed:.7}[kind]??.4,die=clamp(Math.sqrt(L),.55,1.7);this.hold=[];for(const l of this.legs){const t0=T*die*(kind==='fold'?(l.front?.8:1)*(.75+.5*Math.random())*(1-.7*l.lm):.5+Math.random()),id=l.id,keep=(i,j)=>this.hold.push([i,j,this.q[i].p.distanceTo(this.q[j].p),t0]);for(let i=0;i+2<id.length;i++)keep(id[i],id[i+2]);keep(id[0],id.at(-2));for(const k of l.g.slice(0,4))keep(id.at(-2),k);for(const k of l.g.slice(0,4))keep(id[1],k)}
  {const t0=(kind==='bed'?.5:kind==='fold'?.7:.06)*die*(.7+.6*Math.random());for(const [i,j]of[[N1,HD],[HD,CT],[HD,CB],[N2,CB],[MZ,N2],[MZ,CB]])this.hold.push([i,j,this.q[i].p.distanceTo(this.q[j].p),t0])}
  // nothing may start out of joint: limits open to whatever pose it died in, and anything sunk in the grass eases out of it
  for(const c of this.C)if(c[4]===1)c[2]=Math.min(c[2],this.q[c[0]].p.distanceTo(this.q[c[1]].p));const up0=this.torso(chest),up1=this.torso(pel);for(const l of this.legs){const z=(l.front?up0:up1)[0];for(const h of l.hinge){const A=this.q[h[0]],B=this.q[h[1]],C=this.q[h[2]];d.subVectors(C.p,A.p);const r=d.length()||1e-6;n.crossVectors(z,d).multiplyScalar(-h[3]/r);h[4]=Math.min(.02*r,c.subVectors(B.p,A.p).dot(n))}}
  for(const q of this.q){q.gy=this.ground(q);q.sink=Math.max(0,q.gy+q.rad-q.p.y)}
  {let my=0,m=0;for(const q of this.q){my+=q.v.y/q.w;m+=1/q.w}my/=m;const air=this.B.alt>.2,leg=new Set(this.legs.flatMap(l=>l.id.slice(1)));this.q.forEach((q,i)=>{const f=leg.has(i)?.6:.25;q.v.set(-sp+(q.v.x+sp)*f,(air?my:my*.35)+(q.v.y-my)*f,q.v.z*f)})}
  this.side=o.side||(Math.random()<.5?1:-1);this.kick=o.brain?1:kind==='drop'?.34:kind==='bed'?.05:.14;this.k0=this.kick;
  // most animals end up on their side; one that was bedded may stay propped on its chest
  this.lean=kind==='bed'&&Math.random()<.35?0:kind==='run'?.7:1;this.spin=sp>3&&kind!=='bed'?1:0;
  // a runner's front end stops before the rest of it does: over it goes, more or less, with some twist
  if(this.spin){const r=Math.sqrt(L),f=clamp(sp/10,.3,1.1)*r*(R.Z?.hl&&L>2?.3:1)/* tons do not somersault */,over=(.5+1.5*Math.random())*f,roll=this.side*(.6+1.6*Math.random())*f;for(const i of chest)this.q[i].v.y-=over*.7;for(const l of this.legs)for(const i of l.front?l.id:l.id.slice(0,2))this.q[i].v.y+=l.front?-over*.5:over;for(const i of pel)this.q[i].v.y+=over*1.15;for(const g of[chest,pel]){this.q[g[0]].v.z+=roll;this.q[g[1]].v.z-=roll}}}
 sample(f){for(const q of this.q){a.copy(q.off).applyMatrix4(this.B.rig.b[q.bone].matrixWorld).applyMatrix4(this.w2l);q[f].copy(a)}}
 ground(q){const s=Math.sin(this.yaw),k=Math.cos(this.yaw);return heightAt(this.g0.x+q.p.x*k+q.p.z*s,this.g0.z-q.p.x*s+q.p.z*k)-this.g0.y}
 torso(g){const q=this.q;return[a.subVectors(q[g[2]].p,q[g[3]].p).normalize().clone(),b.subVectors(q[g[0]].p,q[g[1]].p).normalize().clone()]} // left, up
 sub(){const q=this.q,t=this.t,up=this.torso(this.rigid[0]),upP=this.torso(this.rigid[1]);const top=this.o.solid;
  // nerves firing after the brain is gone: legs run on their own for a few seconds
  const k=this.kick*(this.k0>.6?smooth(.15,.6,t):1);this.kick*=Math.exp(-H*(this.k0>.6?.42:1.3));
  for(const l of this.legs)if(k>.01){const f=q[l.id.at(-2)],e=q[l.id[2]],[z,y]=l.front?up:upP;n.crossVectors(y,z);const s=Math.sin(t*(this.bird?26:12)/Math.sqrt(Math.max(.25,this.L))+l.ph+(l.front?0:1.6))*k*(1-l.lm*.8)*(l.front?26:40)*Math.sqrt(Math.min(1,this.L))*Math.min(1,1.1/this.L)**1.6*(y.y>.75?.35:1)*H;f.v.addScaledVector(n,s);e.v.addScaledVector(n,s*.5)}
  if(this.kick>.2&&this.bird)for(const p of this.rigid[0])q[p].v.y+=Math.sin(t*19)*k*28*H;
  // tip a body that is balanced upright
  const tip=this.lean*smooth(.05,.35,t)*(1-smooth(3,4.5,t));if(tip>0&&up[1].y>.22){const s=this.side*tip*4.6*Math.sqrt(this.L)*H;for(const [g,u]of[[this.rigid[0],up],[this.rigid[1],upP]]){d.set(0,0,s);q[g[0]].v.add(d);q[g[1]].v.sub(d)}}
  // on two legs there is no front pair to fold first: the hips have to come down and over with the rest, or they stay up like a tent
  if(this.B.rig.Z?.biped&&t<8){const P_=this.rigid[1],h=(q[P_[2]].p.y+q[P_[3]].p.y-q[P_[2]].gy-q[P_[3]].gy)/2,w=clamp((h-this.B.halfW*1.25)/this.L*3,0,1)*smooth(.1,.5,t)*H*Math.sqrt(this.L);if(w>0){for(const i of P_){q[i].v.z+=this.side*3.4*w;q[i].v.y-=(this.L>2.2?7:2.6)*w}for(const l of this.legs)if(!l.front){q[l.id[1]].v.z+=this.side*5*w;q[l.id[2]].v.z-=this.side*2*w}}}
  // nor does anything stay balanced on its rump or its nose
  {const A=this.rigid[0],Bk=this.rigid[1];a.addVectors(q[A[0]].p,q[A[1]].p).sub(q[Bk[0]].p).sub(q[Bk[1]].p);const e=a.y/(a.length()||1);if(Math.abs(e)>.42&&t>(this.spin?.9:.25)){const g=e>0?A:Bk,w=5*Math.sqrt(this.L)*H*Math.min(1,(Math.abs(e)-.42)*4);for(const i of g)q[i].v.z+=this.side*w;if(e>0)for(const i of this.rigid[2])q[i].v.z+=this.side*w}}
  let E0=0;for(const p of q){p.o.copy(p.p);E0+=(.5*p.v.lengthSq()+G*p.p.y)/p.w;p.v.y-=G*H;p.p.addScaledVector(p.v,H);if(p.sink)p.sink=Math.max(0,p.sink-H*.12*this.L)}
  for(let it=0;it<9;it++){
   for(const [i,j,l,s,mode]of this.C){const A=q[i],B=q[j];d.subVectors(B.p,A.p);const r=d.length()||1e-6;if(mode===1&&r>=l)continue;const w=A.w+B.w,e=(r-l)/r/w*s;A.p.addScaledVector(d,e*A.w);B.p.addScaledVector(d,-e*B.w)}
   if(t<2.2)for(const [i,j,l,t0]of this.hold){const s=.28*(1-smooth(t0*.3,t0*1.15,t));if(s<=.002)continue;const A=q[i],B=q[j];d.subVectors(B.p,A.p);const r=d.length()||1e-6,w=A.w+B.w,e=(r-l)/r/w*s;A.p.addScaledVector(d,e*A.w);B.p.addScaledVector(d,-e*B.w)}
   // joints only push one part of a body against another, so whatever they do, its middle stays where it is (sideways: the ground answers for up and down). Without this, bent knees shove a heavy body metres across the ground
   let cx=0,cz=0;const in_=it%2===0||it%3===1;if(in_)for(const p of q){cx-=p.p.x/p.w;cz-=p.p.z/p.w}
   if(it%2===0)for(const l of this.legs){const [z,y]=l.front?up:upP;
    for(const [i,j,h,sg,hm]of l.hinge){const A=q[i],B=q[j],C=q[h];d.subVectors(C.p,A.p);const r=d.length()||1e-6;n.crossVectors(z,d).multiplyScalar(-sg/r);const x=c.subVectors(B.p,A.p).dot(n),want=Math.max(-1,Math.min((.02+.10*smooth(.02,.45,t-l.wait))*r,hm+t*.5*this.L));if(x<want){const e=(want-x)*.5;B.p.addScaledVector(n,e);A.p.addScaledVector(n,-e*.35);C.p.addScaledVector(n,-e*.5)}const zz=c.dot(z)-d.dot(z)*.5,lim=r*.16;if(Math.abs(zz)>lim){const e=(zz-Math.sign(zz)*lim)*.5;B.p.addScaledVector(z,-e);A.p.addScaledVector(z,e*.3);C.p.addScaledVector(z,e*.5)}}
    // hips and shoulders only open so far
    const U=q[l.id[0]],K=q[l.id[1]],F=q[l.id[2]];for(const [X,f]of[[K,.6],[F,1]]){d.subVectors(X.p,U.p);const r=d.length()||1e-6,zc=d.dot(z)*l.s,yc=d.dot(y);let e=0;if(zc<-.30*r)e=-.30*r-zc;else if(zc>.50*r)e=.50*r-zc;if(e){X.p.addScaledVector(z,e*l.s*.4*f);U.p.addScaledVector(z,-e*l.s*.08)}if(yc>.10*r)X.p.addScaledVector(y,(.10*r-yc)*.4*f);/* nor swing so far back or forward that the hide stretches into a sheet */if(!this.bird){n.crossVectors(y,z);const xc=d.dot(n),hi=(l.front?(X===K?.62:.60):(X===K?.42:.62))*r,lo=-(l.front?.72:.80)*r,x=xc>hi?hi-xc:xc<lo?lo-xc:0;if(x){X.p.addScaledVector(n,x*.5*f);U.p.addScaledVector(n,-x*.1)}}}}
   // head, antlers and feet rest against the body, not inside it
   if(it%3===1){const[ct,cb,cl,cr]=this.rigid[0],[pt,pb,pl,pr]=this.rigid[1],R=this.B.halfW*.86;a.addVectors(q[cl].p,q[cr].p).multiplyScalar(.5);b.addVectors(q[pl].p,q[pr].p).multiplyScalar(.5);d.subVectors(b,a);const L2=d.lengthSq();for(const [i,f,lg]of this.outs??=[...this.rigid[2].map(i=>[i,1]),...this.legs.flatMap(l=>l.id.slice(-3).map(i=>[i,.62,l]))]){const p=q[i];c.subVectors(p.p,a);const u=clamp(c.dot(d)/L2,-.12,1);c.addScaledVector(d,-u);const r=c.length()||1e-6,o0=this.near0??=new Map;if(!o0.has(i))o0.set(i,r*.95);const w=Math.min(R*f+p.rad*.5,o0.get(i));if(r<w&&lg){q[i].p.addScaledVector((lg.front?up:upP)[1],-(w-r)*.6)}else if(r<w){const e=(w-r)/r;p.p.addScaledVector(c,e*.8);const k=-e*.05;for(const j of[ct,cb,cl,cr])q[j].p.addScaledVector(c,k*(1-Math.max(0,u)));for(const j of[pt,pb,pl,pr])q[j].p.addScaledVector(c,k*Math.max(0,u))}}}
   if(in_){let m=0;for(const p of q){cx+=p.p.x/p.w;cz+=p.p.z/p.w;m+=1/p.w}cx/=m;cz/=m;for(const p of q){p.p.x-=cx;p.p.z-=cz}}
   if(it%3===2)for(const p of q){const h=p.gy+p.rad-p.sink;if(p.p.y<h){const pen=h-p.p.y;p.p.y=h;const mu=clamp(.10+pen*22/this.L,0,.42)*(p.head?.35:1);p.p.x+=(p.o.x-p.p.x)*mu;p.p.z+=(p.o.z-p.p.z)*mu}}}
  // hindquarters settle; only a fast runner goes over its own nose
  const cap=this.spin?3.2*Math.sqrt(this.L):.12;for(const g of [this.rigid[1],...(this.spin?[]:[this.rigid[0].slice(0,4)]),...this.legs.filter(l=>!l.front).map(l=>l.id.slice(0,2))])for(const i of g){const p=q[i],y=(p.p.y-p.o.y)/H;if(y>cap)p.p.y=Math.max(p.o.y+cap*H,Math.min(p.p.y,p.gy+p.rad-p.sink))}/* never held down inside a hillside */
  const dr=Math.exp(-H*(t>1.2?1.1:.35));let vm=0;for(const p of q){p.v.subVectors(p.p,p.o).divideScalar(H).multiplyScalar(dr);const s=p.v.length(),mx=16;if(s>mx)p.v.multiplyScalar(mx/s);if(p.p.y-p.gy-p.rad<.002){const f=Math.exp(-H*7);p.v.x*=f;p.v.z*=f;if(p.v.y>0)p.v.y*=.7}vm=Math.max(vm,s*(p.w>1.1?.5:1))}
  // and it stays where it fell: joints pushing against each other must not walk the whole body over the ground
  if(t>1.2&&!this.spin||t>3){let x=0,z=0,m=0;for(const p of q){x+=p.v.x/p.w;z+=p.v.z/p.w;m+=1/p.w}const f=1-Math.exp(-H*6);x*=f/m;z*=f/m;for(const p of q){p.v.x-=x;p.v.z-=z}}
  // a dead body only ever loses energy
  let K=0,U=0;for(const p of q){K+=.5*p.v.lengthSq()/p.w;U+=G*p.p.y/p.w}const room=E0-U;if(K>room){const f=room>0?Math.sqrt(room/K):0;for(const p of q)p.v.multiplyScalar(Math.max(f,.55))}
  this.t+=H;return vm}
 step(dt){if(this.done||dt<=0){this.apply();return}this.acc=Math.min(.1,(this.acc||0)+dt);for(const p of this.q)p.gy=this.ground(p);
  // trunks and rocks stop a sliding body
  const sol=this.o.solid;if(sol&&this.t<3){const s=Math.sin(this.yaw),k=Math.cos(this.yaw);for(const g of this.rigid){const p=this.q[g[0]],o=this.q[g[1]],x=(p.p.x+o.p.x)/2,z=(p.p.z+o.p.z)/2,w={x:this.g0.x+x*k+z*s,z:this.g0.z-x*s+z*k},x0=w.x,z0=w.z;sol(w,this.B.halfW*(g===this.rigid[2]?.4:.85));const ex=w.x-x0,ez=w.z-z0;if(ex||ez)for(const i of g){this.q[i].p.x+=(ex*k-ez*s)*.5;this.q[i].p.z+=(ex*s+ez*k)*.5}}}
  let vm=0;while(this.acc>=H){this.acc-=H;vm=this.sub()}this.rest=vm<.05*Math.sqrt(this.L)&&this.kick<.03?this.rest+dt:0;if((this.rest>.5&&this.t>1)||this.t>11)this.done=true;this.apply()}
 // Turn the weights back into bones
 apply(){const B=this.B,R=B.rig,o=R.b,q=this.q,S=this.S,J=this.J,idx=this.ix??=Object.fromEntries(this.names.map((k,i)=>[k,i])),at=k=>q[idx[k]].p,rs=k=>q[idx[k]].r;
  const fr=(g,l,r,t,b_)=>{const f=k=>basis(new V().subVectors(k(l),k(r)),new V().subVectors(k(t),k(b_)));return f(at).multiply(f(rs).invert())};const qc=fr(0,'CL','CR','CT','CB'),qp=fr(0,'PL','PR','PT','PB');const mid=(f,...k)=>k.reduce((s,x)=>s.add(f(x)),new V).divideScalar(k.length);
  const rp=J('Pelvis'),pc=mid(at,'PT','PB','PL','PR').add(rp.clone().sub(mid(rs,'PT','PB','PL','PR')).applyQuaternion(qp)),cc=mid(at,'CT','CB','CL','CR').add(J('Chest').sub(mid(rs,'CT','CB','CL','CR')).applyQuaternion(qc));
  const rel=qp.clone().invert().multiply(qc),third=new Q().slerpQuaternions(ONE,rel,1/3),bl=smooth(0,this.kind==='bed'?.45:.16,this.t),set=(k,x)=>{const y=o[k];if(!y)return;bl<1&&this.q0[k]?y.quaternion.slerpQuaternions(this.q0[k],x,bl):y.quaternion.copy(x)};
  {let p=rp.clone(),r=new Q;for(const k of['Spine','Mid','Chest']){const pa={Spine:'Pelvis',Mid:'Spine',Chest:'Mid'}[k];p.add(J(k).sub(J(pa)).applyQuaternion(r));r.multiply(third)}p.sub(rp).applyQuaternion(qp).add(pc);pc.addScaledVector(cc.sub(p),.5)}
  B.grp.position.copy(this.g0);B.grp.rotation.set(0,this.yaw,0);B.tilt.quaternion.copy(qp);B.tilt.position.copy(pc);B.kit.object.position.copy(rp).negate();
  const bs=R.base;for(const k in o){if(bs[k]&&k!=='Root')o[k].position.set(bs[k][0],bs[k][1],bs[k][2]??o[k].position.z)}
  if(o.Pelvis)o.Pelvis.quaternion.identity();set('Spine',third);set('Mid',third);set('Chest',third);
  const swing=(par,bone,from,to,r0)=>{const r=r0||new V().subVectors(rs(to),rs(from)),w=r.clone().applyQuaternion(par).normalize(),x=new V().subVectors(at(to),at(from)).normalize(),z=new Q().setFromUnitVectors(w,x).multiply(par);set(bone,par.clone().invert().multiply(z));return z};
  let z=swing(qc,'Neck','N1','N2');z=swing(z,'Neck2','N2','H');const hf=f=>basis(new V().subVectors(f('EL'),f('ER')),new V().subVectors(f('H'),f('M')).cross(new V().subVectors(f('EL'),f('ER'))).negate()),qh=hf(at).multiply(hf(rs).invert());set('Head',z.clone().invert().multiply(qh));
  for(const l of this.legs){let w=l.front?qc:qp;for(let i=0;i<l.bn.length;i++)w=swing(w,l.bn[i],this.names[l.id[i]],this.names[l.id[i+1]])}
  for(const c of this.chains){let w=c.g==='H'?qh:qp;for(let i=0;i<c.bn.length;i++)w=swing(w,c.bn[i],this.names[c.id[i]],this.names[c.id[i+1]])}
  if(R.shut){if(R.wOut&&this.t>.35)R.shut()}else if(this.bird){const f=this.kick*.9,t=this.t;for(const [k,s]of[['WingL',1],['WingR',-1]]){const w=o[k];if(!w)continue;const e=Math.min(1,.16+f);w.rotation.set(-s*f*.8*Math.sin(t*31+s),-s*1.1*e,0);w.scale.set(1+.7*e,1+.3*e,1)}}
  if(o.Trunk0)for(const k of['EarL','EarR'])if(o[k]&&this.q0[k])o[k].quaternion.slerpQuaternions(this.q0[k],ONE,smooth(0,.8,this.t));
  // the animal is wherever its body came to rest
  const s=Math.sin(this.yaw),k=Math.cos(this.yaw),x=(pc.x+cc.x*0+at('CT').x+at('CB').x)/3,zz=(pc.z+at('CT').z+at('CB').z)/3;B.x=this.g0.x+x*k+zz*s;B.z=this.g0.z-x*s+zz*k;B.y=heightAt(B.x,B.z);B.alt=0;B.grp.updateMatrixWorld(true)}
}
