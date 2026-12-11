import * as T from './three.module.js';
// One capped HDR scene target and two reusable quarter-resolution bloom targets.
export const finishVertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const finishFragment=`
#ifndef AO_SAMPLES
#define AO_SAMPLES 8
#endif
 varying vec2 vUv;uniform sampler2D sceneColor,sceneDepth,bloomTexture;uniform mat4 inverseProjection,projection;uniform vec2 resolution;uniform float aoStrength;
 vec3 viewPoint(vec2 uv,float depth){vec4 p=inverseProjection*vec4(uv*2.-1.,depth*2.-1.,1.);return p.xyz/p.w;}
 void main(){
  float depth=texture2D(sceneDepth,vUv).r;vec3 color=texture2D(sceneColor,vUv).rgb;
  if(depth<.999999){
   vec3 p=viewPoint(vUv,depth),normal=normalize(cross(dFdx(p),dFdy(p)));if(dot(normal,-p)<0.)normal=-normal;
   float radius=.55,occlusion=0.,angle=fract(dot(floor(vUv*resolution),vec2(.06711056,.00583715)))*6.2831853;
   float pixels=clamp(radius*projection[1][1]*resolution.y/max(-p.z,.1)*.5,2.,22.);
   for(int i=0;i<AO_SAMPLES;i++){
    float phase=angle+float(i)*2.3999632,reach=sqrt((float(i)+.5)/float(AO_SAMPLES));vec2 uv=vUv+vec2(cos(phase),sin(phase))*pixels*reach/resolution;
    if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)continue;
    float d=texture2D(sceneDepth,uv).r;if(d>=.999999)continue;vec3 delta=viewPoint(uv,d)-p;float distance=length(delta);
    occlusion+=max(0.,dot(normal,delta/max(distance,.001))-.10)*(1.-smoothstep(.06,radius,distance));
   }
   // Keep distant scenery and instruments clean; AO only supplies local contact.
   float fade=smoothstep(.20,.65,-p.z)*(1.-smoothstep(45.,85.,-p.z));color*=1.-clamp(occlusion/float(AO_SAMPLES)*aoStrength*fade,0.,.22);
  }
  color+=texture2D(bloomTexture,vUv).rgb*.11;
  color*=1.-.035*smoothstep(.35,.82,length(vUv-.5));gl_FragColor=vec4(color,texture2D(sceneColor,vUv).a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
export const bloomFragment=`varying vec2 vUv;uniform sampler2D source;uniform vec2 texel,direction;uniform float extract;
 vec3 tap(vec2 uv){vec3 c=texture2D(source,uv).rgb;float peak=max(max(c.r,c.g),c.b);return mix(c,c*max(0.,1.-1.05/max(peak,.001)),extract);}
 void main(){vec2 d=texel*direction;vec3 c=tap(vUv)*.227027;c+=(tap(vUv+d*1.384615)+tap(vUv-d*1.384615))*.316216;c+=(tap(vUv+d*3.230769)+tap(vUv-d*3.230769))*.070270;gl_FragColor=vec4(c,1.);}`;
export class PhotographicRenderer{
 constructor(renderer){
  this.renderer=renderer;this.available=renderer.extensions.has('EXT_color_buffer_float');this.size=new T.Vector2();this.enabled=false;
  if(!this.available)return;
  this.target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true,stencilBuffer:false});this.target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);this.target.samples=Math.min(2,renderer.capabilities.maxSamples||0);
  this.material=new T.ShaderMaterial({name:'HDR local contact and highlight finish',uniforms:{sceneColor:{value:this.target.texture},sceneDepth:{value:this.target.depthTexture},bloomTexture:{value:null},inverseProjection:{value:new T.Matrix4()},projection:{value:new T.Matrix4()},resolution:{value:new T.Vector2(1,1)},aoStrength:{value:.9}},vertexShader:finishVertex,fragmentShader:finishFragment,depthTest:false,depthWrite:false});
  this.scene=new T.Scene();const triangle=new T.BufferGeometry();triangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));triangle.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));this.scene.add(new T.Mesh(triangle,this.material));this.camera=new T.Camera();this.bloomA=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});this.bloomB=this.bloomA.clone();this.bloomMaterial=new T.ShaderMaterial({name:'HDR highlight extraction and separable bloom',uniforms:{source:{value:this.target.texture},texel:{value:new T.Vector2(1,1)},direction:{value:new T.Vector2(1,0)},extract:{value:1}},vertexShader:finishVertex,fragmentShader:bloomFragment,depthTest:false,depthWrite:false,toneMapped:false});this.bloomScene=new T.Scene();this.bloomScene.add(new T.Mesh(triangle,this.bloomMaterial));
 }
 setQuality(quality){this.quality=quality;this.enabled=this.available&&quality!=='performance'&&quality!=='low';if(this.available){if(!this.enabled){this.target.setSize(1,1);this.bloomA.setSize(1,1);this.bloomB.setSize(1,1);this.material.uniforms.resolution.value.set(1,1);}this.material.defines={AO_SAMPLES:quality==='cinema'?16:8};this.material.needsUpdate=true;const samples=Math.min(quality==='cinema'?4:2,this.renderer.capabilities.maxSamples||0);if(this.target.samples!==samples){this.target.samples=samples;this.target.dispose();}}}
 render(scene,camera){
  const renderer=this.renderer;if(!this.enabled){renderer.render(scene,camera);return;}
  renderer.getDrawingBufferSize(this.size);const cap=this.quality==='cinema'?3200:this.quality==='ultra'?2560:2048,scale=Math.min(1,cap/Math.max(this.size.x,this.size.y)),w=Math.max(1,Math.round(this.size.x*scale)),h=Math.max(1,Math.round(this.size.y*scale));
  if(this.target.width!==w||this.target.height!==h){this.target.setSize(w,h);this.material.uniforms.resolution.value.set(w,h);this.bloomA.setSize(Math.max(1,Math.round(w/4)),Math.max(1,Math.round(h/4)));this.bloomB.setSize(this.bloomA.width,this.bloomA.height);}
  this.material.uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);this.material.uniforms.projection.value.copy(camera.projectionMatrix);
  renderer.setRenderTarget(this.target);renderer.render(scene,camera);const b=this.bloomMaterial.uniforms;b.source.value=this.target.texture;b.texel.value.set(1/w,1/h);b.direction.value.set(1,1);b.extract.value=1;renderer.setRenderTarget(this.bloomA);renderer.render(this.bloomScene,this.camera);b.source.value=this.bloomA.texture;b.texel.value.set(1/this.bloomA.width,1/this.bloomA.height);b.direction.value.set(1,0);b.extract.value=0;renderer.setRenderTarget(this.bloomB);renderer.render(this.bloomScene,this.camera);b.source.value=this.bloomB.texture;b.direction.value.set(0,1);renderer.setRenderTarget(this.bloomA);renderer.render(this.bloomScene,this.camera);this.material.uniforms.bloomTexture.value=this.bloomA.texture;renderer.setRenderTarget(null);renderer.render(this.scene,this.camera);
 }
 dispose(){this.bloomA?.dispose();this.bloomB?.dispose();this.bloomMaterial?.dispose();this.target?.dispose();this.target?.depthTexture?.dispose();this.material?.dispose();this.scene?.children[0].geometry.dispose();}
}

