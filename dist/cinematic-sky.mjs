import * as T from './three.module.js';
export const lightingProfiles={night:{sky:0x031026,horizon:0x162744,sun:0xa7c6ff,ground:0x101722,strength:.2,ambient:.30,elevation:35},golden:{sky:0x789bc9,horizon:0xf0cf9f,sun:0xffd29b,ground:0x495440,strength:4.2,ambient:.68,elevation:19},day:{sky:0x6296d0,horizon:0xd9e7ed,sun:0xfff4df,ground:0x506548,strength:4.3,ambient:.8,elevation:58},dusk:{sky:0x263d69,horizon:0xc99598,sun:0xbcd0ff,ground:0x273a4b,strength:1.5,ambient:.62,elevation:12}};
export function sunOffset(lighting){const p=lightingProfiles[lighting]||lightingProfiles.golden,angle=p.elevation*Math.PI/180;return new T.Vector3(-.8*Math.cos(angle),Math.sin(angle),.6*Math.cos(angle)).multiplyScalar(340);}
export const skyVertex=`varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const skyFragment=`
#ifndef CLOUD_OCTAVES
#define CLOUD_OCTAVES 5
#endif
varying vec3 vDir;uniform vec3 top,horizon,sunColor,sunDir;uniform float time,night,rain;
 float shash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float snoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(shash(i),shash(i+vec2(1,0)),f.x),mix(shash(i+vec2(0,1)),shash(i+vec2(1,1)),f.x),f.y);}
 float cloudField(vec2 p){float n=0.,a=.52;for(int i=0;i<CLOUD_OCTAVES;i++){n+=snoise(p)*a;p=mat2(.8,.6,-.6,.8)*p*2.12+7.7;a*=.48;}return n;}
 void main(){vec3 d=normalize(vDir);float h=max(d.y,0.),toward=clamp(dot(d,sunDir),0.,1.);vec3 c=mix(horizon,top,pow(h,.45));float haze=pow(toward,7.)*(1.-smoothstep(.15,.7,h));c+=sunColor*haze*.19*(1.-night);
 c+=sunColor*pow(toward,80.)*.35*(1.-rain);float disc=smoothstep(cos(.006),cos(.0038),toward);c+=sunColor*disc*mix(9.,1.4,night)*(1.-rain);
 vec2 plane=d.xz/max(d.y,.09),uv=plane*.65+vec2(time*.0012,time*.00035);float n=cloudField(uv),coverage=mix(.52,.36,rain),cloud=smoothstep(coverage,coverage+.16,n)*smoothstep(.04,.20,h),edge=cloudField(uv+sunDir.xz*.045)-n;
 vec3 cloudLight=mix(vec3(1.05,1.03,.97),vec3(.09,.13,.20),night),cloudShadow=mix(vec3(.43,.51,.62),vec3(.018,.031,.06),night);vec3 lit=mix(cloudShadow,cloudLight,clamp(.58+edge*8.-(n-.6)*1.8,0.,1.));lit+=sunColor*pow(toward,20.)*(1.-night)*smoothstep(0.,.06,edge)*.38;
 c=mix(c,lit,cloud*.93);float wisps=pow(snoise(plane*vec2(.8,5.)+time*.0006),5.)*smoothstep(.12,.5,h);c=mix(c,cloudLight,wisps*.13*(1.-rain));c=mix(c,mix(vec3(.30,.36,.43),vec3(.018,.03,.05),night),rain*.68);
 float stars=step(.9987,shash(floor(plane*1100.)))*smoothstep(.12,.45,h);c+=vec3(stars*.7*night*(1.-rain)*(1.-cloud));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;

