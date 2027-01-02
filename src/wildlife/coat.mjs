import { Vector3 } from "three";
import { E } from "../core/env.js";
import { CUT, CUTF } from "../beast/cut.js";
import { pick } from "../sim/dinos.js";
// Linear RGB multipliers plus a power curve. Markings stay in bind space through animation.
const palette = {
  chestnut: [1, 1, 1, 1],
  bark: [0.72, 0.92, 1.15, 1.08],
  honey: [1.25, 1.15, 0.94, 0.93],
  red: [1, 1, 1, 1],
  flame: [1.22, 0.98, 0.72, 0.95],
  silver: [0.87, 0.96, 1.04, 1.14],
  bronze: [1, 1, 1, 1],
  iridescent: [0.76, 1.11, 1.34, 1.04],
  smoky: [0.92, 0.99, 1.06, 0.69],
  agouti: [1, 1, 1, 1],
  stone: [0.83, 0.94, 1.12, 1.04],
  pearl: [1, 1, 1, 1],
  sepia: [1.28, 1.12, 0.83, 0.94],
  charcoal: [0.85, 0.95, 1.09, 1.075],
  espresso: [1.1, 0.89, 0.77, 1.01],
  ash: [0.78, 0.98, 1.26, 0.92],
  fawn: [1.06, 1, 0.92, 1],
  smoke: [0.84, 0.99, 1.22, 1.06],
  sand: [1.19, 1.04, 0.84, 0.89],
  slate: [0.91, 0.96, 1.06, 1.035],
  granite: [1, 1, 1.03, 0.89],
  ochre: [1.28, 0.94, 0.68, 0.98],
  clay: [1.48, 0.8, 0.51, 1.02],
  wet: [0.75, 0.83, 0.93, 1.28],
  black: [1.01, 0.99, 0.97, 1],
  coal: [0.84, 0.92, 1.02, 1.08],
  umber: [1.22, 0.92, 0.73, 0.91],
  cinnamon: [1.68, 0.83, 0.43, 0.75],
  autumn: [1, 1, 1, 1],
  tawny: [1.25, 1.08, 0.78, 0.97],
  gray: [0.74, 0.96, 1.32, 1.04],
  russet: [1.35, 0.79, 0.56, 0.95],
  piebald: [0.89, 0.92, 1.02, 1],
  chocolate: [1, 1, 1, 1],
  dark: [0.8, 0.82, 0.85, 1.14],
  grizzled: [0.9, 1.06, 1.29, 0.9],
  copper: [1.33, 0.89, 0.68, 0.94],
  natural: [1, 1, 1, 1],
};
// Sunlit albedo trim so pale hides keep their markings in open light
const TRIM={duiker:.60,kudu:.62,scrub:.58,snowshoe:.80,fox:.85,elephant:.80,rhino:.78,coyote:.80,hog:.95,axis:.74,pronghorn:.68,javelina:.80,bobcat:.72,jackrabbit:.68,bobwhite:.80,snow:.82,canada:.92,...pick('tone')};
export function coatMaterial(source, traits, wounds) {
  const m = source.clone(),
    a = traits.appearance;
  const [r, g, b, power] = palette[a.coat];
  const tint = new Vector3(r * a.warmth, g, b / a.warmth).multiplyScalar(a.shade);
  m.customProgramCacheKey = () => "wildlife-coat-v7";
  m.envMapIntensity = 0;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uE: { value: E },
      ...CUT,
      wA: { value: wounds?.a ?? [] },
      wB: { value: wounds?.b ?? [] },
      wN: wounds?.n ?? { value: 0 },
      xR: wounds?.xray ?? { value: 0 },
      furOffset: { value: new Vector3(...a.pattern) },
      furTint: { value: tint },
      trim: { value: TRIM[traits.record.species] ?? 1 },
      furPower: { value: power },
      frost: { value: traits.record.winter ?? 0 },
      silverPhase: { value: a.coat === "silver" ? 1 : 0 },
      whiteType: { value: a.blaze ? 1 : a.coat === "piebald" ? 2 : 0 },
    });
    shader.vertexShader =
      "varying vec3 furP;\n#ifdef CUTAWAY\nvarying vec3 cW;\n#endif\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nfurP = position;",
      ).replace("#include <project_vertex>","#ifdef CUTAWAY\ncW=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\n#include <project_vertex>");
    shader.fragmentShader =
      `
    varying vec3 furP;
    uniform vec3 furOffset, furTint;
    uniform float trim, furPower, whiteType, frost, silverPhase, xR;
    uniform vec4 wA[6], wB[6];
    uniform int wN;
    float wetB;
    #ifdef CUTAWAY
    varying vec3 cW;
    ${CUTF}
    #endif
    float furWave(vec3 q){
      return sin(q.x+cos(q.z*1.3))*.41+cos(q.y+sin(q.x*1.86))*.33+sin(q.z+q.y*.8)*.26;
    }
  ` +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
    #ifdef CUTAWAY
    float skinE=0.;
    if(uCr.x>0.){ float rg=(furWave(furP*46./uCb.w)*.5+furWave(furP*150./uCb.w)*.22)*.014*uCb.w; float k=cutAt(cW,uCr.x+rg*smoothstep(0.,.3,uCr.w),0.,.18)+(CUTAWAY==1?.010:0.)*uCb.w; /* the far wall, seen from inside, always stays */ if(cutZ>0.||(!gl_FrontFacing&&CUTAWAY==0))k=-1.; if(k>0.)discard; skinE=smoothstep(-.013*uCb.w,-.002*uCb.w,k)*(CUTAWAY==1?0.:1.); }
    #endif
    #include <map_fragment>
    vec3 q = furP*14. + furOffset;
    float wave=furWave(q)+.39*furWave(q*2.14)+.19*furWave(q*5.3)+.08*furWave(q*15.);
    vec3 original=diffuseColor.rgb;
    float luma=dot(original,vec3(.299,.587,.114));
    float coverage=(1.-smoothstep(.36,.78,luma))*smoothstep(.0001,.005,luma);
    vec3 altered=pow(max(original,vec3(.00001)),vec3(furPower))*furTint*(1.+.165*wave);
    if(silverPhase>.5){
      altered=vec3(.86,.94,1.02)*pow(luma,1.42)*(.78+.38*wave);
    }
    float white=0.;
    if(whiteType>1.5){
      white=smoothstep(.015,.105,wave)*smoothstep(.055,.21,furP.y)*smoothstep(-.685,-.49,furP.x);
    }else if(whiteType>.5){
      float v=(furP.y-.627-abs(furP.z)*.61);
      white=(1.-smoothstep(.024,.04,abs(v+.016*wave)))*(1.-smoothstep(.085,.117,abs(furP.z)))
        *(1.-smoothstep(-.432,-.344,furP.x))*smoothstep(-.62,-.54,furP.x);
    }
    vec3 lightHair=vec3(1.,.935,.815)*clamp(.36+.66*sqrt(luma)+.07*wave,.1,.98);
    diffuseColor.rgb=mix(original,mix(altered,lightHair,white),max(white,coverage));
    if(frost>0.){
      float moltMask=furWave(q*5.)*.12+furWave(q*16.)*.078+.37*furP.y;
      float molt=smoothstep(.19,.56, frost-moltMask);
      vec3 whiteFur=vec3(.97,.976,1.)*clamp(.41+.55*sqrt(luma)+.03*wave,.29,.97);
      float tips=smoothstep(.31,.343,furP.y);
      float maskEye=smoothstep(.009,.018,length(vec3(furP.xy,abs(furP.z))-vec3(-.1925,.2154,.04)));
      float maskNose=smoothstep(.004,.014,length(furP.xy-vec2(-.241,.173)));
      diffuseColor.rgb=mix(diffuseColor.rgb,whiteFur,molt*(1.-tips)*mix(.26,1.,maskEye)*maskNose);
    }
    diffuseColor.rgb*=trim;
    wetB=0.;
    // entry and exit holes, soaked hair and blood running down the coat (rest pose, so it sticks to the body)
    for(int i=0;i<6;i++){ if(i>=wN)break; vec3 d=furP-wA[i].xyz; float r=length(d); float nz=furWave(furP*92.)*.5+.5*furWave(furP*190.); float hole=1.-smoothstep(wA[i].w*.75,wA[i].w*1.25,r+nz*.0012);
      float st=1.-smoothstep(wB[i].x*.35,wB[i].x,r*(1.+.30*nz)); float side=smoothstep(.16,.05,abs(d.z)); float wd=wB[i].x*(.34+.16*furWave(vec3(furP.x*60.,d.y*14.,2.))); float run=d.y<0.?(1.-smoothstep(wd*.5,wd,abs(d.x+.012*furWave(vec3(d.y*22.,1.,2.)))))*(1.-smoothstep(wB[i].y*.72,wB[i].y,-d.y))*side:0.;
      float b=clamp(max(st,run*.92),0.,1.)*(.72+.28*nz); vec3 bc=wB[i].z<.5?vec3(.155,.006,.006):wB[i].z<1.5?vec3(.24,.028,.026):wB[i].z<2.5?vec3(.060,.004,.005):vec3(.080,.062,.020); diffuseColor.rgb=mix(diffuseColor.rgb,bc*(.55+.6*luma*2.),b*.93); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.002,.002),hole); wetB=max(wetB,max(b*.85,hole)); }
    #ifdef CUTAWAY
    gl_FragDepth=gl_FragCoord.z;
    /* feathers are two sheets a hair apart: sink the underside so the flesh color never wins over the outside */
    if(!gl_FrontFacing&&CUTAWAY==0){ gl_FragDepth=min(1.,gl_FragCoord.z+.02*.02*uCb.w/max(vViewPosition.z*vViewPosition.z,1e-4)); diffuseColor.rgb=mix(vec3(.20,.045,.040),vec3(.34,.13,.10),.5+.5*furWave(furP*60./uCb.w)); wetB=.6; }
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.62,.30,.24),vec3(.24,.012,.014),smoothstep(-.2,.35,furWave(furP*210./uCb.w))),skinE); wetB=max(wetB,skinE*.8);
    #endif
  `,
      ).replace("#include <roughnessmap_fragment>","float roughnessFactor=mix(roughness,.26,wetB);")
       .replace("#include <opaque_fragment>",`if(xR>.001){ float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2); outgoingLight=mix(outgoingLight,vec3(.20,.42,.55)*(.05+1.3*rim),xR); diffuseColor.a=mix(1.,.05+.42*rim,xR); }
#include <opaque_fragment>`);
  };
  return m;
}
