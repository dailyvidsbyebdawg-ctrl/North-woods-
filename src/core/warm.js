// Builds every shader and uploads every texture before it is needed, so nothing is compiled in the middle of a hunt.
import * as THREE from 'three';
// three.js deletes a shader when its last user goes away and rebuilds it for the next one. Holding one extra use keeps it for good
export function pin(R){const L=R.info.programs;for(let i=L.length-1;i>=0;i--){const p=L[i];if(p.pinned)break;p.pinned=1;p.usedTimes++}}
// Draw everything once, hidden or not, however few copies there are, at almost no size
export function drawAll(R,sets,rt,shadow=true){const undo=[];const vp=rt.viewport.clone(),sc=rt.scissor.clone(),st=rt.scissorTest;rt.viewport.set(0,0,8,8);rt.scissor.set(0,0,8,8);rt.scissorTest=true;
 for(const [scene] of sets)scene.traverse(o=>{const v=o.visible,f=o.frustumCulled;let c,d;if(o.isInstancedMesh&&o.count<1){c=o.count;o.count=1}if(o.geometry&&!o.geometry.isInstancedBufferGeometry&&o.geometry.drawRange.count===0){d=o.geometry;d.setDrawRange(0,3)}const lod0=o.isMesh&&!o.geometry?.attributes?.position;if(!lod0)o.visible=true;o.frustumCulled=false;undo.push(()=>{o.visible=v;o.frustumCulled=f;if(c!==undefined)o.count=c;if(d)d.setDrawRange(0,0)})});
 try{for(const [scene,cam,sh] of sets){R.shadowMap.enabled=sh!==false;R.shadowMap.needsUpdate=shadow&&sh!==false;R.setRenderTarget(rt);R.render(scene,cam)}}finally{R.shadowMap.enabled=true;undo.reverse().forEach(f=>f());rt.viewport.copy(vp);rt.scissor.copy(sc);rt.scissorTest=st;R.setRenderTarget(null)}pin(R)}
// Animal textures go up one per frame; an animal keeps its simpler body until its better one is ready
const Q=[];let done=new WeakMap,live=null;export const goLive=R=>{live=R};
export function upload(src){if(!src||!live)return Promise.resolve();let p=done.get(src);if(p)return p;const T=new Set;(src.scene||src).traverse?.(o=>{for(const m of[].concat(o.material||[]))for(const k in m){const t=m[k];if(t?.isTexture&&t.image)T.add(t)}});p=T.size?new Promise(r=>{let n=T.size;for(const t of T)Q.push([t,()=>--n||r()])}):Promise.resolve();done.set(src,p);return p}
export function tick(R,n=1){while(n-->0&&Q.length){const [t,f]=Q.shift();try{R.initTexture(t)}catch{}f()}}

// Take a model's pictures back off the graphics chip. They go up again, one per frame, the next time it is needed
export function forget(src){let n=0;(src.scene||src).traverse?.(o=>{for(const m of[].concat(o.material||[]))for(const k in m){const t=m[k];if(t?.isTexture&&t.image){t.dispose();n++}}});done.delete(src);return n}
export function forgetAll(){done=new WeakMap;Q.length=0}
