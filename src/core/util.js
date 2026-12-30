// Small math and noise helpers shared by everything.
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const TAU=Math.PI*2;
export const wrap=a=>{a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI};
export function rng(seed){let h=seed|0;return()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296}}
export const hash2=(x,y,s=0)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
export function noise2(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y);let u=x-xi,v=y-yi;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);
 const a=hash2(xi,yi,s),b=hash2(xi+1,yi,s),c=hash2(xi,yi+1,s),d=hash2(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
export function fbm(x,y,o=4,s=0){let a=.5,t=0,n=0;for(let i=0;i<o;i++){t+=a*noise2(x,y,s+i);n+=a;a*=.5;const q=x*1.62-y*1.18;y=x*1.18+y*1.62;x=q}return t/n}
export const gauss=(r=Math.random)=>{let u=0;for(let i=0;i<6;i++)u+=r();return(u-3)*1.4142};
export const $=(s,r=document)=>r.querySelector(s);
