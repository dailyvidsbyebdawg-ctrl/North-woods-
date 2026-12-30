// Graphics settings and the performance readout.
import {S} from './save.js';
import * as PF from './perf.js';
import {report as gpuReport} from './gputest.js';
// dpr = pixels per point on screen, scale = part of that drawn each frame, top = most the automatic mode may use
const PRE={auto:{dpr:2.25,scale:.72,top:.9,trees:1,grass:1,shadow:2,sharp:.165},low:{dpr:1.5,scale:.62,top:.62,trees:.7,grass:.75,shadow:1,sharp:.165},mid:{dpr:2,scale:.72,top:.72,trees:1,grass:1,shadow:2,sharp:.165},high:{dpr:2.75,scale:.86,top:.86,trees:1.2,grass:1.12,shadow:3,sharp:.165}};
const mix=(a,b,t)=>a+(b-a)*t,r2=x=>Math.round(x*100)/100;
const overall=p=>{const t=p/100;return{all:p,dpr:Math.round(mix(1.25,3,t)*4)/4,scale:r2(mix(.5,1,t)),trees:r2(mix(.6,1.7,t)),grass:r2(mix(.6,1.4,t)),shadow:Math.round(mix(1,4,t))}};
export const gfx=()=>S.set.q==='man'&&S.set.g?{...S.set.g,top:1}:PRE[S.set.q]||PRE.auto;
// Going manual starts from what is on screen now, so nothing jumps
export function manual(scale){const g=gfx();S.set.g=S.set.g||{all:45,dpr:g.dpr,scale:r2(scale||g.scale),trees:g.trees,grass:g.grass,shadow:g.shadow,sharp:g.sharp};S.set.q='man'}
// If the phone reloads the page soon after a manual setting took effect, that setting was too heavy: go back to Auto next time
let tt=0;const TRY='nw-try',ls=f=>{try{return f(localStorage)}catch{}};
export const trial=()=>{if(S.set.q!=='man')return;ls(l=>l.setItem(TRY,'1'));clearTimeout(tt);tt=setTimeout(()=>ls(l=>l.removeItem(TRY)),12000)};
addEventListener('pagehide',()=>ls(l=>l.removeItem(TRY)));
export const tooHeavy=()=>{const b=ls(l=>l.getItem(TRY));ls(l=>l.removeItem(TRY));if(b&&S.set.q==='man'){S.set.q='auto';return true}return false};
export function setG(k,v){manual();if(k==='all')Object.assign(S.set.g,overall(v));else S.set.g[k]=v}
const SL=[['all','Overall quality',0,100,5,v=>v+'%'],['dpr','Screen resolution',1,3,.25,v=>v.toFixed(2)+'×'],['scale','Render scale',.4,1,.02,v=>Math.round(v*100)+'%'],['trees','Full tree distance',.5,1.8,.05,v=>Math.round(v*48)+' m'],['grass','Grass and brush distance',.5,1.5,.05,v=>Math.round(v*72)+' m'],['shadow','Shadow detail',1,4,1,v=>['Low','Medium','High','Very high'][v-1]],['sharp','Sharpening',0,.24,.01,v=>Math.round(v/.24*100)+'%']];
export const label=(k,v)=>SL.find(s=>s[0]===k)[5](v);
export function html(){const q=S.set.q,g=S.set.g,seg=(a,cur,k)=>`<div class="seg">${a.map(([v,n])=>`<button aria-pressed="${String(cur)===String(v)}" data-${k}="${v}">${n}</button>`).join('')}</div>`;
 return`<h2>Graphics</h2>${seg([['auto','Auto'],['low','Battery'],['mid','Balanced'],['high','Best'],['man','Manual']],q,'gq')}${q==='man'?SL.map(([k,n,a,b,st,f])=>`<label class="gs"><span>${n}</span><b>${f(g[k])}</b><input type="range" data-g="${k}" min="${a}" max="${b}" step="${st}" value="${g[k]}"></label>`).join(''):''}<h2>Frame limit</h2>${seg([[0,'Off'],[30,'30 fps']],S.set.cap||0,'gcap')}<h2>Performance readout</h2>${seg([[1,'On'],[0,'Off']],S.set.dbg?1:0,'gdbg')}${S.set.dbg?`<button class="ghost" data-act="gputest" style="margin-top:12px">Test the graphics chip (about 20 seconds)</button>${gpuReport()}<button class="ghost" data-act="perflog" style="margin-top:12px">Save performance log</button><p class="dim">${PF.length()?`Recorded ${(PF.length()/1).toLocaleString()} frames. `:''}It records while you hunt, up to the last 10 minutes. Play until it lags, pause, then save it here.</p>`:''}`}

// ---- how much graphics memory the game itself has asked for
let bytes=0;const size=new WeakMap;
export function meter(gl){const B={},t=(n,b)=>{if(gl[n]!==undefined)B[gl[n]]=b};for(const n of['RGBA8','SRGB8_ALPHA8','DEPTH24_STENCIL8','DEPTH_COMPONENT24','DEPTH_COMPONENT32F','R11F_G11F_B10F','RG16F','R32F','RGBA','DEPTH_COMPONENT'])t(n,4);for(const n of['RGBA16F','RG32F'])t(n,8);t('RGBA32F',16);t('R8',1);t('RG8',2);t('R16F',2);t('DEPTH_COMPONENT16',2);
 const own={[gl.TEXTURE_2D]:gl.TEXTURE_BINDING_2D,[gl.TEXTURE_2D_ARRAY]:gl.TEXTURE_BINDING_2D_ARRAY,[gl.TEXTURE_3D]:gl.TEXTURE_BINDING_3D,[gl.TEXTURE_CUBE_MAP]:gl.TEXTURE_BINDING_CUBE_MAP,[gl.ARRAY_BUFFER]:gl.ARRAY_BUFFER_BINDING,[gl.ELEMENT_ARRAY_BUFFER]:gl.ELEMENT_ARRAY_BUFFER_BINDING,[gl.RENDERBUFFER]:gl.RENDERBUFFER_BINDING};
 const put=(target,n)=>{const o=own[target]&&gl.getParameter(own[target]);if(!o)return;bytes+=n-(size.get(o)||0);size.set(o,n)},drop=o=>{if(o&&size.has(o)){bytes-=size.get(o);size.delete(o)}};
 const wrap=(n,f)=>{const o=gl[n];if(!o)return;try{gl[n]=function(...a){const r=o.apply(gl,a);try{f(...a)}catch{}return r}}catch{}};
 wrap('texStorage2D',(t,l,f,w,h)=>put(t,w*h*(B[f]||4)*(l>1?1.333:1)*(t===gl.TEXTURE_CUBE_MAP?6:1)));wrap('texStorage3D',(t,l,f,w,h,d)=>put(t,w*h*d*(B[f]||4)*(l>1?1.333:1)));wrap('texImage2D',(t,l,f,w,h)=>{if(l===0&&typeof h==='number'&&t===gl.TEXTURE_2D)put(t,w*h*(B[f]||4))});wrap('renderbufferStorage',(t,f,w,h)=>put(t,w*h*(B[f]||4)));wrap('renderbufferStorageMultisample',(t,s,f,w,h)=>put(t,w*h*(B[f]||4)*Math.max(1,s)));wrap('bufferData',(t,d)=>put(t,typeof d==='number'?d:d?.byteLength||0));
 wrap('deleteTexture',drop);wrap('deleteBuffer',drop);wrap('deleteRenderbuffer',drop)}
export const vram=c=>bytes+(c?c.width*c.height*4*3:0);

// ---- readout
const N=1200,ft=new Float32Array(N);let n=0,at=0,cpuSum=0,ftSum=0,cnt=0,acc=0,box,cv,txt,press='',po,wk,sp=[],best=1e9;
export function forget(){n=at=0;cpuSum=ftSum=cnt=0}
export const stats=()=>{const m=Math.min(n,N);if(!m)return null;const a=Array.from(ft.subarray(0,m)).sort((x,y)=>y-x),k=Math.max(1,Math.round(m*.01));let w=0;for(let i=0;i<k;i++)w+=a[i];return{low:1000/(w/k),worst:a[0],frames:m}};
const onOff=on=>{if(!box){box=document.createElement('div');box.id='dbg';box.setAttribute('aria-hidden','true');box.innerHTML='<canvas width="300" height="56"></canvas><pre></pre>';document.body.append(box);cv=box.firstChild;txt=box.lastChild}box.hidden=!on;
 if(on){if(!po&&window.PressureObserver)try{po=new PressureObserver(r=>{press=r.at(-1).state});po.observe('cpu',{sampleInterval:1000})?.catch?.(()=>{po=null})}catch{po=null}
  // Browsers never reveal temperature. A fixed sum timed on another thread shows when the phone slows its processor, which is what heat does
  if(!wk)try{const u=URL.createObjectURL(new Blob(['const f=()=>{let b=1e9;for(let k=0;k<4;k++){const t=performance.now();let x=1;for(let i=0;i<4e6;i++)x=(x*16807+i)%2147483647;b=Math.min(b,performance.now()-t+(x<0?1:0))}postMessage(b);setTimeout(f,15000)};f()'],{type:'text/javascript'}));wk=new Worker(u);wk.onmessage=e=>{sp.push(e.data);PF.event('cpu test '+e.data.toFixed(1)+' ms');sl.push(+e.data.toFixed(1));if(sp.length>5)sp.shift();const m=[...sp].sort((a,b)=>a-b)[sp.length>>1];best=Math.min(best,m);wk.now=m};wk.onerror=()=>{wk=0}}catch{wk=0}}
 else if(wk){wk.terminate();wk=null;sp=[];best=1e9}};
export const showDbg=()=>{onOff(!!S.set.dbg);if(S.set.dbg)PF.start();else PF.stop()};
const sl=[];export const speeds=()=>sl.slice(-160);
// A line appears only when this browser really supplies the number. raw = true time since the last drawn frame (ms), cpu = time the game code took (ms)
export function tickDbg(raw,cpu,R,post,extra){if(raw>3000){forget();return}ft[at]=raw;at=(at+1)%N;n++;if(!S.set.dbg||!box)return;cpuSum+=cpu;ftSum+=raw;cnt++;acc+=raw;if(acc<500)return;const f=ftSum/cnt,c=cpuSum/cnt,s=stats(),h=performance.memory?.usedJSHeapSize,i=R.info.render,el=R.domElement,mb=x=>Math.round(x/1048576)+' MB';acc=cpuSum=ftSum=cnt=0;
 txt.textContent=`FPS ${Math.round(1000/f)}   1% low ${Math.round(s.low)}\nFrame ${f.toFixed(1)} ms   worst ${s.worst.toFixed(0)}\nGame CPU ${c.toFixed(1)} ms   ${Math.min(100,Math.round(c/f*100))}%${press?`\nPhone CPU ${press}`:''}${wk?.now?`\nCPU speed ${Math.round(best/wk.now*100)}% of best`:''}${h?`\nRAM ${mb(h)} script`:''}\nGPU mem ~${mb(vram(el))}\nDraws ${i.calls}   ${(i.triangles/1e6).toFixed(2)}M tris\n${extra}`;
 const g=cv.getContext('2d'),W=cv.width,H=cv.height;g.clearRect(0,0,W,H);g.fillStyle='#ffffff30';for(const y of[16.7,33.3])g.fillRect(0,H-y/50*H,W,1);const m=Math.min(n,150);for(let k=0;k<m;k++){const v=ft[(at-1-k+N*2)%N],y=Math.min(1,v/50)*H;g.fillStyle=v>34?'#ff6a3d':v>20?'#ffc66b':'#8fd6a0';g.fillRect(W-2-k*2,H-y,2,y)}}
