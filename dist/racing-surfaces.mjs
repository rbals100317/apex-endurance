import * as T from './three.module.js';
import {renderQuality} from './render-quality.mjs';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function hash(x,y,seed=37){let h=Math.imul(x,374761393)^Math.imul(y,668265263)^seed;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;}
function texture(data,size,color=false){const t=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t;}
// Shared, generated albedo/normal/roughness maps: aggregate has correlated height,
// colour and roughness, rather than independent white noise in every channel.
export function roadMaps(size=512,anisotropy=8){const albedo=new Uint8Array(size*size*4),roughness=new Uint8Array(albedo.length),normal=new Uint8Array(albedo.length),height=new Float32Array(size*size),cell=6;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const cx=Math.floor(x/cell),cy=Math.floor(y/cell);let nearest=2,stone=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const ax=cx+i,ay=cy+j,dx=x/cell-ax-hash(ax,ay),dy=y/cell-ay-hash(ax,ay,79),d=(dx*dx+dy*dy)/(0.22+hash(ax,ay,17)*.22);if(d<nearest){nearest=d;stone=hash(ax,ay,523);}}const grain=hash(x,y,433),rock=clamp(1-nearest),h=rock*.68+grain*.09,p=(y*size+x)*4,v=74+rock*(15+stone*35)+(grain-.5)*13;height[y*size+x]=h;albedo[p]=v;albedo[p+1]=v*1.015;albedo[p+2]=v*1.025;albedo[p+3]=255;const r=205+grain*28-rock*10;roughness[p]=roughness[p+1]=roughness[p+2]=r;roughness[p+3]=255;}
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const at=(a,b)=>height[((b+size)%size)*size+(a+size)%size],dx=(at(x+1,y)-at(x-1,y))*1.1,dy=(at(x,y+1)-at(x,y-1))*1.1,n=new T.Vector3(-dx,-dy,1).normalize(),p=(y*size+x)*4;normal[p]=(n.x*.5+.5)*255;normal[p+1]=(n.y*.5+.5)*255;normal[p+2]=(n.z*.5+.5)*255;normal[p+3]=255;}
 const maps={albedo:texture(albedo,size,true),normal:texture(normal,size),roughness:texture(roughness,size)};Object.values(maps).forEach(t=>t.anisotropy=anisotropy);return maps;
}
export const surfaceNoiseGLSL=`float surfaceHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float surfaceNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(surfaceHash(i),surfaceHash(i+vec2(1,0)),f.x),mix(surfaceHash(i+vec2(0,1)),surfaceHash(i+vec2(1,1)),f.x),f.y);}`;
function worldVarying(shader){shader.vertexShader='varying vec3 vSurfacePosition;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','vSurfacePosition=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');shader.fragmentShader='varying vec3 vSurfacePosition;\n'+surfaceNoiseGLSL+'\n'+shader.fragmentShader;}
export function createRoadMaterial(world,name='Aggregate circuit asphalt'){
 const low=renderQuality(world.settings?.quality).lowSpec;const m=new (low?T.MeshStandardMaterial:T.MeshPhysicalMaterial)({name,map:world.asphalt,normalMap:low?null:world.roadMaps?.normal??null,normalScale:new T.Vector2(.55,.55),roughnessMap:world.asphaltRoughness??null,color:0xd7dcdf,roughness:1,metalness:0,...(low?{}:{clearcoat:0,clearcoatRoughness:.08}),envMapIntensity:.85,side:T.DoubleSide});m.userData.roadWet={value:0};m.userData.dryColor=m.color.clone();m.userData.roadSSR=renderQuality(world.settings?.quality).post;
 m.onBeforeCompile=shader=>{worldVarying(shader);shader.uniforms.roadWet=m.userData.roadWet;shader.fragmentShader='uniform float roadWet;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 float roadMacro=surfaceNoise(vSurfacePosition.xz*.083)*.7+surfaceNoise(vSurfacePosition.xz*.37)*.3;
 float roadPuddle=smoothstep(.36,.68,roadMacro);float wetFilm=roadWet*mix(.32,1.,roadPuddle);
 float roadCrack=pow(1.-abs(sin(vSurfacePosition.x*.035+surfaceNoise(vSurfacePosition.xz*.14)*13.)),24.)*.12;
 diffuseColor.rgb*=mix(.84,1.13,roadMacro)*(1.-roadCrack)*mix(1.,.65,wetFilm);
 roughnessFactor=mix(roughnessFactor,.055,wetFilm);`);if(m.userData.roadSSR)shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=1.+wetFilm;');};m.customProgramCacheKey=()=>`apex-road-v38-${m.userData.roadSSR}`;return m;
}
export function setRoadWetness(m,wet){if(m.userData.roadWet){m.userData.roadWet.value=clamp(wet);m.roughness=1;m.clearcoat=wet*.85;m.color.copy(m.userData.dryColor);}else{m.roughness=.9-wet*.66;m.clearcoat=wet*.9;m.color.setHex(0xa6adb2).multiplyScalar(1-wet*.27);}}
export function landscapeMaterial(desert,map){const m=new T.MeshStandardMaterial({name:'Layered terrain / soil / exposed stone',vertexColors:true,map,bumpMap:map,bumpScale:desert?.025:.04,roughness:1});m.onBeforeCompile=shader=>{worldVarying(shader);shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float terrainLarge=surfaceNoise(vSurfacePosition.xz*.018),terrainFine=surfaceNoise(vSurfacePosition.xz*.24);
 diffuseColor.rgb*=mix(.7,1.26,terrainLarge)*mix(.88,1.1,terrainFine);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(${desert?'1.09,.98,.84':'1.12,.90,.66'}),smoothstep(.57,.76,terrainLarge)*.55);`);};m.customProgramCacheKey=()=>`apex-terrain-v38-${desert}`;return m;}
// Stabilize the sun shadow on its texel lattice instead of crawling every frame.
export function snappedShadowFocus(point,range,mapSize,offset){const direction=offset.clone().normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),direction).normalize(),up=new T.Vector3().crossVectors(direction,right),step=2*range/mapSize,x=point.dot(right),y=point.dot(up);return point.clone().addScaledVector(right,Math.round(x/step)*step-x).addScaledVector(up,Math.round(y/step)*step-y);}

