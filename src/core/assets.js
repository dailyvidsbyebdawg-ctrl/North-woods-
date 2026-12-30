// Loads textures and models with real progress.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const BASE=new URL('../../assets/',import.meta.url).href;
// Decode model textures through <img>: hosts that block fetch() of blob: URLs would otherwise leave them blank.
export function imgLoader(l){l.register(p=>{p.textureLoader=new THREE.TextureLoader(p.options.manager);return{name:'IMG_TEXTURES'}});return l}
const TL=new THREE.TextureLoader(),GL=imgLoader(new GLTFLoader());
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Could not load '+u.split('/').pop()));i.src=u});
export const gltf=n=>GL.loadAsync(BASE+n);
export async function texArray(urls,w,h,srgb){const im=await Promise.all(urls.map(u=>img(BASE+u)));const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(w*h*4*im.length);im.forEach((q,i)=>{x.clearRect(0,0,w,h);x.drawImage(q,0,0,w,h);d.set(x.getImageData(0,0,w,h).data,w*h*4*i)});
 const t=new THREE.DataArrayTexture(d,w,h,im.length);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
export async function tex(u,srgb=true,o={}){const t=await TL.loadAsync(BASE+u);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;Object.assign(t,o);return t}
export async function worldAssets(tick,low){const n=low?512:1024;const J={ground:texArray([0,1,2,3,4,5].map(i=>`tex/g${i}.webp`),n,n,true),groundN:texArray([0,1,2,3,4,5].map(i=>`tex/g${i}n.webp`),n,n),bark:texArray([0,1,2,3,4].map(i=>`tex/b${i}.webp`),512,1024,true),barkN:texArray([0,1,2,3,4].map(i=>`tex/b${i}n.webp`),512,1024),foliage:tex('tex/foliage.webp'),fernT:tex('tex/fern.webp',true,{flipY:false}),
  fern:gltf('models/fern_02.glb'),rocks1:gltf('models/rock_moss_set_01.glb'),rocks2:gltf('models/rock_moss_set_02.glb'),stump1:gltf('models/tree_stump_01.glb'),stump2:gltf('models/tree_stump_02.glb'),log1:gltf('models/dead_tree_trunk.glb'),log2:gltf('models/dead_tree_trunk_02.glb'),meta:fetch(BASE+'sky/meta.json').then(r=>r.json())};
 const o={};await Promise.all(Object.entries(J).map(async([k,p])=>{const v=await p;o[k]=v.scene??v;tick?.(k)}));return o}
