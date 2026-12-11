import * as T from './three.module.js';
// One nearby probe belongs to the player's paint. Never create one per AI.
export class PlayerReflections{
 constructor(world,model){this.world=world;this.model=model;const quality=world.settings.quality;this.enabled=quality!=='performance'&&quality!=='low'&&world.renderer.extensions.has('EXT_color_buffer_float');this.wait=.35;if(!this.enabled)return;
  const size=quality==='cinema'?256:quality==='ultra'?128:64;this.interval=quality==='cinema'?.5:quality==='ultra'?.75:1.8;this.target=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});this.camera=new T.CubeCamera(.15,400,this.target);this.paint=model.userData.paint;this.previousMap=this.paint.envMap;
 }
 update(dt){if(!this.enabled)return;this.wait-=dt;if(this.wait>0)return;this.wait=this.interval;
  const w=this.world,r=w.renderer,visible=this.model.visible,auto=r.shadowMap.autoUpdate,oldTarget=r.getRenderTarget(),sky=w.sky,position=sky?.position.clone(),scale=sky?.scale.clone();this.camera.position.copy(this.model.position);this.camera.position.y+=1.05;
  try{this.model.visible=false;r.shadowMap.autoUpdate=false;if(sky){sky.position.copy(this.camera.position);sky.scale.setScalar(.025);}this.camera.update(r,w.scene);if(this.paint.envMap!==this.target.texture){this.paint.envMap=this.target.texture;this.paint.needsUpdate=true;}}
  finally{this.model.visible=visible;r.shadowMap.autoUpdate=auto;r.setRenderTarget(oldTarget);if(sky){sky.position.copy(position);sky.scale.copy(scale);}}
 }
 dispose(){if(this.paint&&this.target&&this.paint.envMap===this.target.texture){this.paint.envMap=this.previousMap;this.paint.needsUpdate=true;}this.target?.dispose();this.enabled=false;}
}

